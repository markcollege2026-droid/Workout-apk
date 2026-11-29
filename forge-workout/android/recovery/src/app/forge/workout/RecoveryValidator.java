package app.forge.workout;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import java.io.File;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

/** Optional diagnostics only. The isolated page loads the pure engine, not the app or storage.js. */
final class RecoveryValidator implements RecoveryExport.Validator {
    private static final String PAGE = "file:///android_asset/recovery/validate.html";
    private static final int LIMIT = 8 * 1024 * 1024;
    private final Activity activity;
    RecoveryValidator(Activity activity) { this.activity = activity; }

    @Override public JSONObject inspect(File json) throws Exception {
        if (json.length() > LIMIT) return new JSONObject().put("status", "not_checked").put("error", "JSON exceeds the 8 MiB diagnostic limit; raw export is complete");
        String raw;
        try {
            raw = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(Files.readAllBytes(json.toPath()))).toString();
        } catch (java.nio.charset.CharacterCodingException e) {
            return new JSONObject().put("status", "invalid_encoding").put("error", "Not valid UTF-8. Exported bytes are unchanged; see SQLite encoding in the report.");
        }
        CompletableFuture<JSONObject> result = new CompletableFuture<>();
        // The holder is read and written only on the UI thread.
        WebView[] viewer = new WebView[1];
        activity.runOnUiThread(() -> {
            if (activity.isDestroyed()) { result.completeExceptionally(new IllegalStateException("Recovery screen closed")); return; }
            try {
                WebView web = viewer[0] = new WebView(activity);
                web.getSettings().setJavaScriptEnabled(true);
                web.getSettings().setBlockNetworkLoads(true);
                web.getSettings().setAllowFileAccess(false); // android_asset still available
                web.getSettings().setAllowContentAccess(false);
                web.getSettings().setDomStorageEnabled(false);
                web.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) { return true; }
                    @Override public boolean shouldOverrideUrlLoading(WebView view, String url) { return true; }
                    @Override public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
                        result.completeExceptionally(new IllegalStateException("Diagnostic WebView stopped"));
                        viewer[0] = null;
                        view.destroy();
                        return true;
                    }
                });
                web.addJavascriptInterface(new Input(raw, result), "RecoveryInput");
                web.loadUrl(PAGE);
            } catch (Exception e) { result.completeExceptionally(e); }
        });
        try { return result.get(15, TimeUnit.SECONDS); }
        finally { activity.runOnUiThread(() -> { if (viewer[0] != null) { viewer[0].destroy(); viewer[0] = null; } }); }
    }

    public static final class Input {
        private final String raw;
        private final CompletableFuture<JSONObject> result;
        Input(String raw, CompletableFuture<JSONObject> result) { this.raw = raw; this.result = result; }
        @JavascriptInterface public String chunk(int offset) {
            if (offset < 0 || offset >= raw.length()) return "";
            int end = Math.min(raw.length(), offset + 16384);
            if (end < raw.length() && Character.isHighSurrogate(raw.charAt(end - 1))) end--;
            return raw.substring(offset, end);
        }
        @JavascriptInterface public void done(String report) {
            try { result.complete(new JSONObject(report)); }
            catch (Exception e) { result.completeExceptionally(e); }
        }
    }
}
