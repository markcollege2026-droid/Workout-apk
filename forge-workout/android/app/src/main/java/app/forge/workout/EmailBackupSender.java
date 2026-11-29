package app.forge.workout;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/**
 * HTTPS-only Google Apps Script client and single-flight persistent queue drainer.
 * Never logs shared tokens or backup JSON payloads.
 */
public final class EmailBackupSender {
    private static final Object DRAIN_LOCK = new Object();
    private static final int CONNECT_TIMEOUT_MS = 15000;
    private static final int READ_TIMEOUT_MS = 25000;
    private static final int MAX_REDIRECTS = 5;
    private static final int MAX_RESPONSE_BYTES = 65536;

    private EmailBackupSender() {}

    public static final class DeliveryResult {
        public final boolean ok;
        public final String message;
        public final boolean retryable;

        public DeliveryResult(boolean ok, String message, boolean retryable) {
            this.ok = ok;
            this.message = message;
            this.retryable = retryable;
        }
    }

    public static boolean isValidHttpsUrl(String rawUrl) {
        if (rawUrl == null) return false;
        String trimmed = rawUrl.trim();
        if (trimmed.isEmpty() || trimmed.length() > 2048) return false;
        try {
            URL url = new URL(trimmed);
            return "https".equalsIgnoreCase(url.getProtocol())
                && url.getHost() != null
                && !url.getHost().trim().isEmpty()
                && url.getUserInfo() == null;
        } catch (Exception e) {
            return false;
        }
    }

    public static boolean isOnline(Context context) {
        try {
            ConnectivityManager cm = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            Network active = cm.getActiveNetwork();
            if (active == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(active);
            return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (Exception e) {
            return true;
        }
    }

    /**
     * Drains all pending backups in SQLite FIFO order. Safe to invoke from JobScheduler or executor.
     */
    public static DeliveryResult drainQueue(Context context) {
        synchronized (DRAIN_LOCK) {
            ForgeDatabase db = ForgeDatabase.get(context);
            List<ForgeDatabase.QueuedBackupItem> pending = db.listPendingEmailBackups();
            if (pending.isEmpty()) {
                return new DeliveryResult(true, "Queue empty", false);
            }
            ForgeDatabase.EmailBackupConfig cfg = db.loadEmailBackupConfig();
            String configProblem = validateConfigForSend(cfg);
            if (configProblem != null) {
                db.recordEmailBackupFailure(pending.get(0).id, configProblem);
                return new DeliveryResult(false, configProblem, false);
            }
            if (!isOnline(context)) {
                db.recordEmailBackupFailure(pending.get(0).id, "Waiting for internet connection.");
                return new DeliveryResult(false, "Waiting for internet connection.", true);
            }

            int sentCount = 0;
            for (ForgeDatabase.QueuedBackupItem item : pending) {
                if (db.isEmailBackupDelivered(item.idempotencyKey)) {
                    db.markEmailBackupDelivered(item.id, item.idempotencyKey, item.filename, System.currentTimeMillis());
                    continue;
                }
                try {
                    JSONObject body = new JSONObject();
                    body.put("action", "backup");
                    body.put("token", cfg.sharedToken);
                    body.put("recipient", cfg.recipient);
                    body.put("filename", item.filename);
                    body.put("backup", new JSONObject(item.payloadJson));

                    DeliveryResult res = postHttpsAppsScript(cfg.endpointUrl, body.toString());
                    if (res.ok) {
                        db.markEmailBackupDelivered(item.id, item.idempotencyKey, item.filename, System.currentTimeMillis());
                        sentCount++;
                    } else {
                        db.recordEmailBackupFailure(item.id, res.message);
                        return res;
                    }
                } catch (Exception e) {
                    String msg = sanitizeErrorMessage(e.getMessage());
                    db.recordEmailBackupFailure(item.id, msg);
                    return new DeliveryResult(false, msg, true);
                }
            }
            return new DeliveryResult(true, "Sent " + sentCount + " backup(s).", false);
        }
    }

    /** Sends an immediate Test Email or manual Send Backup Now over HTTPS. */
    public static DeliveryResult sendImmediate(Context context, String action, String filename, String backupJsonOrNull) {
        ForgeDatabase db = ForgeDatabase.get(context);
        ForgeDatabase.EmailBackupConfig cfg = db.loadEmailBackupConfig();
        String configProblem = validateConfigForSend(cfg);
        if (configProblem != null) {
            db.recordEmailBackupFailure(0L, configProblem);
            return new DeliveryResult(false, configProblem, false);
        }
        if (!isOnline(context)) {
            String offlineMsg = "Device is offline. Connect to the internet and try again.";
            db.recordEmailBackupFailure(0L, offlineMsg);
            return new DeliveryResult(false, offlineMsg, true);
        }
        try {
            JSONObject body = new JSONObject();
            body.put("action", action);
            body.put("token", cfg.sharedToken);
            body.put("recipient", cfg.recipient);
            body.put("filename", filename);
            if (backupJsonOrNull != null && !backupJsonOrNull.isEmpty()) {
                body.put("backup", new JSONObject(backupJsonOrNull));
            }
            DeliveryResult res = postHttpsAppsScript(cfg.endpointUrl, body.toString());
            if (res.ok) {
                db.recordDirectEmailSuccess(filename, System.currentTimeMillis(), "test".equals(action));
            } else {
                db.recordEmailBackupFailure(0L, res.message);
            }
            return res;
        } catch (Exception e) {
            String msg = sanitizeErrorMessage(e.getMessage());
            db.recordEmailBackupFailure(0L, msg);
            return new DeliveryResult(false, msg, true);
        }
    }

    private static String validateConfigForSend(ForgeDatabase.EmailBackupConfig cfg) {
        if (cfg == null) return "Email backup is not configured.";
        if (cfg.recipient.isEmpty() || !cfg.recipient.contains("@")) {
            return "Configure a valid recipient Gmail address in Settings.";
        }
        if (!isValidHttpsUrl(cfg.endpointUrl)) {
            return "Configure a valid https:// Apps Script Web App URL in Settings.";
        }
        if (cfg.sharedToken.length() < 8) {
            return "Configure your shared secret token (at least 8 characters) in Settings.";
        }
        return null;
    }

    static DeliveryResult postHttpsAppsScript(String initialUrl, String jsonPayload) {
        if (!isValidHttpsUrl(initialUrl)) {
            return new DeliveryResult(false, "HTTPS endpoint URL is required.", false);
        }
        String currentUrl = initialUrl.trim();
        String method = "POST";
        byte[] payloadBytes = jsonPayload.getBytes(StandardCharsets.UTF_8);

        for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
            HttpsURLConnection conn = null;
            try {
                URL url = new URL(currentUrl);
                if (!"https".equalsIgnoreCase(url.getProtocol())) {
                    return new DeliveryResult(false, "Blocked insecure non-HTTPS redirect.", false);
                }
                HttpURLConnection rawConn = (HttpURLConnection) url.openConnection();
                if (!(rawConn instanceof HttpsURLConnection)) {
                    rawConn.disconnect();
                    return new DeliveryResult(false, "HTTPS connection required.", false);
                }
                conn = (HttpsURLConnection) rawConn;
                conn.setInstanceFollowRedirects(false);
                conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
                conn.setReadTimeout(READ_TIMEOUT_MS);
                conn.setUseCaches(false);
                conn.setRequestMethod(method);
                conn.setRequestProperty("Accept", "application/json");

                if ("POST".equals(method)) {
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    conn.setFixedLengthStreamingMode(payloadBytes.length);
                    try (OutputStream out = conn.getOutputStream()) {
                        out.write(payloadBytes);
                        out.flush();
                    }
                }

                int status = conn.getResponseCode();
                if (status == 301 || status == 302 || status == 303 || status == 307 || status == 308) {
                    String location = conn.getHeaderField("Location");
                    if (location == null || location.trim().isEmpty()) {
                        return new DeliveryResult(false, "Redirect missing Location header (HTTP " + status + ").", false);
                    }
                    URL resolved = new URL(url, location.trim());
                    if (!"https".equalsIgnoreCase(resolved.getProtocol())) {
                        return new DeliveryResult(false, "Blocked redirect to non-HTTPS URL.", false);
                    }
                    currentUrl = resolved.toString();
                    // Google Apps Script responds to POST /exec with 302 -> GET script.googleusercontent.com
                    if (status == 301 || status == 302 || status == 303) {
                        method = "GET";
                    }
                    continue;
                }

                InputStream stream = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
                String responseText = readBoundedUtf8(stream);
                if (status < 200 || status >= 300) {
                    boolean retryable = status == 408 || status == 429 || status >= 500;
                    return new DeliveryResult(false, "HTTP " + status + " from Apps Script endpoint.", retryable);
                }

                JSONObject resp;
                try {
                    resp = new JSONObject(responseText);
                } catch (Exception parseErr) {
                    return new DeliveryResult(
                        false,
                        "Endpoint did not return valid JSON. Check Web App deployment ('Anyone' access).",
                        false
                    );
                }
                if (resp.optBoolean("ok", false)) {
                    return new DeliveryResult(true, "Delivered (" + resp.optString("filename", "backup") + ")", false);
                }
                String code = resp.optString("code", "");
                String err = resp.optString("error", "Apps Script rejected backup request.");
                boolean retryable = "QUOTA_EXCEEDED".equals(code) || "INTERNAL_ERROR".equals(code);
                return new DeliveryResult(false, sanitizeErrorMessage(err), retryable);
            } catch (Exception e) {
                Log.w("ForgeBackup", "HTTPS backup transport failure: " + e.getClass().getSimpleName());
                return new DeliveryResult(false, "Network error: " + sanitizeErrorMessage(e.getMessage()), true);
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
        }
        return new DeliveryResult(false, "Too many HTTP redirects from endpoint.", false);
    }

    private static String readBoundedUtf8(InputStream in) throws Exception {
        if (in == null) return "";
        try (InputStream input = in; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[4096];
            int total = 0;
            int read;
            while ((read = input.read(buf)) != -1) {
                int toWrite = Math.min(read, MAX_RESPONSE_BYTES - total);
                if (toWrite > 0) {
                    out.write(buf, 0, toWrite);
                    total += toWrite;
                }
                if (total >= MAX_RESPONSE_BYTES) break;
            }
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private static String sanitizeErrorMessage(String msg) {
        if (msg == null || msg.trim().isEmpty()) return "Email delivery failed.";
        String clean = msg.replaceAll("[\\r\\n]+", " ").trim();
        return clean.length() > 200 ? clean.substring(0, 200) : clean;
    }
}
