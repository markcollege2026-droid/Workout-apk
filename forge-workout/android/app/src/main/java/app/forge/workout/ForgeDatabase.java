package app.forge.workout;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.SQLException;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.util.Log;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

/**
 * Single shared SQLite repository for Forge's workspace, recovery slot, quarantine archive,
 * and persistent background delivery tables. Using a process-wide singleton avoids concurrent
 * SQLiteOpenHelper lock contention between MainActivity and background services.
 */
public final class ForgeDatabase extends SQLiteOpenHelper {
    private static final String DB_NAME = "forge.sqlite";
    private static final int DB_VERSION = 3;
    /** Chunk size well below Android CursorWindow's ~2 MB ceiling. */
    private static final int CHUNK_CHARS = 262144;
    private static final int MAX_QUARANTINE_ROWS = 10;
    private static final int MAX_EMAIL_QUEUE_ROWS = 25;
    private static final int MAX_DELIVERED_KEYS = 200;

    private static ForgeDatabase instance;

    public static synchronized ForgeDatabase get(Context context) {
        if (instance == null) {
            instance = new ForgeDatabase(context.getApplicationContext());
        }
        return instance;
    }

    private ForgeDatabase(Context context) {
        super(context, DB_NAME, null, DB_VERSION);
        setWriteAheadLoggingEnabled(true);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, state TEXT NOT NULL, modified INTEGER NOT NULL)");
        ensureAuxiliaryTables(db);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        if (oldVersion < 1) {
            db.execSQL("CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, state TEXT NOT NULL, modified INTEGER NOT NULL)");
        }
        // Existing workspace rows (id=1 current, id=2 previous) are preserved untouched.
        ensureAuxiliaryTables(db);
    }

    @Override
    public void onOpen(SQLiteDatabase db) {
        super.onOpen(db);
        if (!db.isReadOnly()) {
            ensureAuxiliaryTables(db);
        }
    }

    private static void ensureAuxiliaryTables(SQLiteDatabase db) {
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS workspace_quarantine (" +
            "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
            "source_row INTEGER NOT NULL, " +
            "state TEXT NOT NULL, " +
            "reason TEXT NOT NULL, " +
            "quarantined_at INTEGER NOT NULL)"
        );
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS email_backup_config (" +
            "id INTEGER PRIMARY KEY CHECK(id=1), " +
            "enabled INTEGER NOT NULL DEFAULT 0, " +
            "recipient TEXT NOT NULL DEFAULT '', " +
            "endpoint_url TEXT NOT NULL DEFAULT '', " +
            "shared_token TEXT NOT NULL DEFAULT '', " +
            "include_history INTEGER NOT NULL DEFAULT 0, " +
            "updated_at INTEGER NOT NULL)"
        );
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS email_backup_queue (" +
            "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
            "idempotency_key TEXT NOT NULL UNIQUE, " +
            "filename TEXT NOT NULL, " +
            "payload_json TEXT NOT NULL, " +
            "created_at INTEGER NOT NULL, " +
            "attempts INTEGER NOT NULL DEFAULT 0, " +
            "last_attempt_at INTEGER NOT NULL DEFAULT 0, " +
            "last_error TEXT NOT NULL DEFAULT '')"
        );
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS email_backup_delivered (" +
            "idempotency_key TEXT PRIMARY KEY, " +
            "delivered_at INTEGER NOT NULL)"
        );
        db.execSQL(
            "CREATE TABLE IF NOT EXISTS email_backup_meta (" +
            "meta_key TEXT PRIMARY KEY, " +
            "meta_value TEXT NOT NULL)"
        );
    }

    /**
     * Reads a potentially multi-megabyte TEXT column without hitting Android's 2 MB CursorWindow limit.
     */
    static String readTextColumn(SQLiteDatabase db, String table, String column, String whereClause, String[] whereArgs) {
        int totalChars;
        try (Cursor lenCursor = db.rawQuery("SELECT LENGTH(" + column + ") FROM " + table + " WHERE " + whereClause, whereArgs)) {
            if (!lenCursor.moveToFirst() || lenCursor.isNull(0)) {
                return null;
            }
            totalChars = lenCursor.getInt(0);
        }
        if (totalChars == 0) {
            return "";
        }
        if (totalChars <= CHUNK_CHARS) {
            try (Cursor c = db.rawQuery("SELECT " + column + " FROM " + table + " WHERE " + whereClause, whereArgs)) {
                return c.moveToFirst() ? c.getString(0) : null;
            }
        }
        StringBuilder sb = new StringBuilder(totalChars);
        int offset = 1; // SQLite SUBSTR is 1-indexed.
        while (offset <= totalChars) {
            String sql = "SELECT SUBSTR(" + column + ", " + offset + ", " + CHUNK_CHARS + ") FROM " + table + " WHERE " + whereClause;
            try (Cursor c = db.rawQuery(sql, whereArgs)) {
                if (!c.moveToFirst() || c.isNull(0)) {
                    throw new SQLException("Incomplete chunked read from " + table + " at offset " + offset);
                }
                String part = c.getString(0);
                if (part.isEmpty()) {
                    break;
                }
                sb.append(part);
                offset += part.length();
            }
        }
        return sb.toString();
    }

    static String readStateColumn(SQLiteDatabase db, String table, String whereClause, String[] whereArgs) {
        return readTextColumn(db, table, "state", whereClause, whereArgs);
    }

    private static String stripUpdatedAt(String json) {
        return json == null ? "" : json.replaceAll("\"updatedAt\"\\s*:\\s*\\d+", "\"updatedAt\":0");
    }

    public synchronized String loadCurrent() {
        String state = readStateColumn(getReadableDatabase(), "workspace", "id=1", null);
        return state == null ? "" : state;
    }

    /**
     * Saves a validated workspace into row 1 inside an immediate transaction, rotating the prior
     * valid row 1 into row 2 (only if content actually changed) and verifying read-back persistence.
     */
    public synchronized void saveWorkspace(String json, boolean preserveCurrentInPrevious) {
        if (json == null || json.isEmpty()) {
            throw new SQLException("Refusing to persist empty workspace JSON");
        }
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            if (preserveCurrentInPrevious) {
                String existing = readStateColumn(sql, "workspace", "id=1", null);
                if (existing != null && !existing.isEmpty() && !stripUpdatedAt(existing).equals(stripUpdatedAt(json))) {
                    sql.execSQL("INSERT OR REPLACE INTO workspace(id,state,modified) SELECT 2,state,modified FROM workspace WHERE id=1");
                }
            }
            long now = System.currentTimeMillis();
            ContentValues v = new ContentValues();
            v.put("id", 1);
            v.put("state", json);
            v.put("modified", now);
            long rowId = sql.insertWithOnConflict("workspace", null, v, SQLiteDatabase.CONFLICT_REPLACE);
            if (rowId != 1L) {
                throw new SQLException("Failed to write workspace row 1");
            }
            String persisted = readStateColumn(sql, "workspace", "id=1", null);
            if (!json.equals(persisted)) {
                throw new SQLException("Workspace read-back verification failed");
            }
            sql.setTransactionSuccessful();
        } finally {
            sql.endTransaction();
        }
    }

    /** Row 2: the workspace as it was before the most recent normal save. */
    public synchronized String[] loadPrevious() {
        SQLiteDatabase sql = getReadableDatabase();
        long modified;
        try (Cursor c = sql.rawQuery("SELECT modified FROM workspace WHERE id=2", null)) {
            if (!c.moveToFirst()) {
                return null;
            }
            modified = c.getLong(0);
        }
        String state = readStateColumn(sql, "workspace", "id=2", null);
        if (state == null) {
            return null;
        }
        return new String[]{state, Long.toString(modified)};
    }

    /**
     * Archives the current row 1 into workspace_quarantine inside a transaction and verifies
     * that the archived copy matches row 1 before returning.
     */
    public synchronized boolean quarantineCurrent(String reason) {
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            String current = readStateColumn(sql, "workspace", "id=1", null);
            if (current == null || current.isEmpty()) {
                sql.setTransactionSuccessful();
                return true;
            }
            insertQuarantineLocked(sql, 1, current, reason == null ? "unspecified" : reason);
            sql.setTransactionSuccessful();
            return true;
        } catch (Exception e) {
            Log.e("Forge", "Quarantine workspace failed", e);
            return false;
        } finally {
            sql.endTransaction();
        }
    }

    private static void insertQuarantineLocked(SQLiteDatabase sql, int sourceRow, String rawState, String reason) {
        ContentValues q = new ContentValues();
        q.put("source_row", sourceRow);
        q.put("state", rawState);
        q.put("reason", reason);
        q.put("quarantined_at", System.currentTimeMillis());
        long qId = sql.insertOrThrow("workspace_quarantine", null, q);
        String check = readStateColumn(sql, "workspace_quarantine", "id=" + qId, null);
        if (!rawState.equals(check)) {
            throw new SQLException("Quarantine read-back verification failed");
        }
        sql.execSQL(
            "DELETE FROM workspace_quarantine WHERE id NOT IN (" +
            "SELECT id FROM workspace_quarantine ORDER BY id DESC LIMIT " + MAX_QUARANTINE_ROWS + ")"
        );
    }

    /**
     * Restores validated JSON into row 1 in one atomic transaction.
     * - If currentLocked is true (row 1 failed to load), row 1 is archived into workspace_quarantine
     *   rather than overwriting row 2 with unreadable data.
     * - Otherwise row 1 is copied into row 2 so the user can switch back to it.
     * - Row 1 is read-back verified inside the transaction before reporting success.
     */
    public synchronized boolean restorePrevious(String validatedJson, boolean currentLocked, String quarantineReason) {
        if (validatedJson == null || validatedJson.isEmpty()) {
            return false;
        }
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            String existingCurrent = readStateColumn(sql, "workspace", "id=1", null);
            if (existingCurrent != null && !existingCurrent.isEmpty()) {
                if (currentLocked) {
                    insertQuarantineLocked(sql, 1, existingCurrent,
                        quarantineReason != null ? quarantineReason : "before-restore-previous");
                } else {
                    sql.execSQL("INSERT OR REPLACE INTO workspace(id,state,modified) SELECT 2,state,modified FROM workspace WHERE id=1");
                }
            }
            ContentValues v = new ContentValues();
            v.put("id", 1);
            v.put("state", validatedJson);
            v.put("modified", System.currentTimeMillis());
            long rowId = sql.insertWithOnConflict("workspace", null, v, SQLiteDatabase.CONFLICT_REPLACE);
            if (rowId != 1L) {
                throw new SQLException("Failed to write restored workspace to row 1");
            }
            String persisted = readStateColumn(sql, "workspace", "id=1", null);
            if (!validatedJson.equals(persisted)) {
                throw new SQLException("Restored workspace read-back verification failed");
            }
            sql.setTransactionSuccessful();
            return true;
        } catch (Exception e) {
            Log.e("Forge", "Restore previous workspace", e);
            return false;
        } finally {
            sql.endTransaction();
        }
    }

    public synchronized JSONObject latestQuarantineInfo() {
        JSONObject j = new JSONObject();
        try {
            SQLiteDatabase sql = getReadableDatabase();
            long id;
            long at;
            String reason;
            try (Cursor c = sql.rawQuery("SELECT id, reason, quarantined_at FROM workspace_quarantine ORDER BY id DESC LIMIT 1", null)) {
                if (!c.moveToFirst()) {
                    j.put("available", false);
                    return j;
                }
                id = c.getLong(0);
                reason = c.getString(1);
                at = c.getLong(2);
            }
            String state = readStateColumn(sql, "workspace_quarantine", "id=" + id, null);
            j.put("available", state != null);
            j.put("quarantinedAt", at);
            j.put("reason", reason);
            j.put("state", state == null ? "" : state);
        } catch (Exception e) {
            try { j.put("available", false); } catch (Exception ignored) {}
        }
        return j;
    }

    public static final class EmailBackupConfig {
        public final boolean enabled;
        public final String recipient;
        public final String endpointUrl;
        public final String sharedToken;
        public final boolean includeHistory;
        public final long updatedAt;

        public EmailBackupConfig(boolean enabled, String recipient, String endpointUrl, String sharedToken, boolean includeHistory, long updatedAt) {
            this.enabled = enabled;
            this.recipient = recipient == null ? "" : recipient.trim();
            this.endpointUrl = endpointUrl == null ? "" : endpointUrl.trim();
            this.sharedToken = sharedToken == null ? "" : sharedToken;
            this.includeHistory = includeHistory;
            this.updatedAt = updatedAt;
        }
    }

    public static final class QueuedBackupItem {
        public final long id;
        public final String idempotencyKey;
        public final String filename;
        public final String payloadJson;
        public final long createdAt;
        public final int attempts;

        public QueuedBackupItem(long id, String idempotencyKey, String filename, String payloadJson, long createdAt, int attempts) {
            this.id = id;
            this.idempotencyKey = idempotencyKey;
            this.filename = filename;
            this.payloadJson = payloadJson;
            this.createdAt = createdAt;
            this.attempts = attempts;
        }
    }

    public synchronized EmailBackupConfig loadEmailBackupConfig() {
        try (Cursor c = getReadableDatabase().rawQuery(
                "SELECT enabled, recipient, endpoint_url, shared_token, include_history, updated_at FROM email_backup_config WHERE id=1", null)) {
            if (!c.moveToFirst()) {
                return new EmailBackupConfig(false, "", "", "", false, 0L);
            }
            return new EmailBackupConfig(
                c.getInt(0) != 0,
                c.getString(1),
                c.getString(2),
                c.getString(3),
                c.getInt(4) != 0,
                c.getLong(5)
            );
        }
    }

    public synchronized void saveEmailBackupConfig(boolean enabled, String recipient, String endpointUrl, String newToken, boolean keepExistingToken, boolean includeHistory) {
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            EmailBackupConfig existing = loadEmailBackupConfig();
            String tokenToSave = (keepExistingToken && (newToken == null || newToken.isEmpty()))
                ? existing.sharedToken
                : (newToken == null ? "" : newToken);
            ContentValues v = new ContentValues();
            v.put("id", 1);
            v.put("enabled", enabled ? 1 : 0);
            v.put("recipient", recipient == null ? "" : recipient.trim());
            v.put("endpoint_url", endpointUrl == null ? "" : endpointUrl.trim());
            v.put("shared_token", tokenToSave);
            v.put("include_history", includeHistory ? 1 : 0);
            v.put("updated_at", System.currentTimeMillis());
            sql.insertWithOnConflict("email_backup_config", null, v, SQLiteDatabase.CONFLICT_REPLACE);
            sql.setTransactionSuccessful();
        } finally {
            sql.endTransaction();
        }
    }

    /**
     * Enqueues a committed workout backup idempotently.
     * - Duplicate idempotencyKey (already queued or already delivered) returns false cleanly.
     * - Bounded queue evicts ONLY oldest items if full, NEVER discarding the newly added backup.
     */
    public synchronized boolean enqueueEmailBackup(String idempotencyKey, String filename, String payloadJson) {
        if (idempotencyKey == null || idempotencyKey.isEmpty() || payloadJson == null || payloadJson.isEmpty()) {
            return false;
        }
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            try (Cursor d = sql.rawQuery("SELECT 1 FROM email_backup_delivered WHERE idempotency_key=?", new String[]{idempotencyKey})) {
                if (d.moveToFirst()) {
                    sql.setTransactionSuccessful();
                    return false;
                }
            }
            try (Cursor q = sql.rawQuery("SELECT 1 FROM email_backup_queue WHERE idempotency_key=?", new String[]{idempotencyKey})) {
                if (q.moveToFirst()) {
                    sql.setTransactionSuccessful();
                    return false;
                }
            }
            ContentValues v = new ContentValues();
            v.put("idempotency_key", idempotencyKey);
            v.put("filename", filename == null || filename.isEmpty() ? "forge-targets.json" : filename);
            v.put("payload_json", payloadJson);
            v.put("created_at", System.currentTimeMillis());
            v.put("attempts", 0);
            v.put("last_attempt_at", 0L);
            v.put("last_error", "");
            long insertedId = sql.insertOrThrow("email_backup_queue", null, v);
            // Evict only oldest superseded entries if capacity is exceeded; newest entry (insertedId) is always kept.
            sql.execSQL(
                "DELETE FROM email_backup_queue WHERE id != " + insertedId + " AND id NOT IN (" +
                "SELECT id FROM email_backup_queue ORDER BY id DESC LIMIT " + MAX_EMAIL_QUEUE_ROWS + ")"
            );
            sql.setTransactionSuccessful();
            return true;
        } finally {
            sql.endTransaction();
        }
    }

    public synchronized int pendingEmailBackupCount() {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT COUNT(*) FROM email_backup_queue", null)) {
            return c.moveToFirst() ? c.getInt(0) : 0;
        }
    }

    public synchronized boolean isEmailBackupDelivered(String idempotencyKey) {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT 1 FROM email_backup_delivered WHERE idempotency_key=?", new String[]{idempotencyKey})) {
            return c.moveToFirst();
        }
    }

    public synchronized List<QueuedBackupItem> listPendingEmailBackups() {
        SQLiteDatabase sql = getReadableDatabase();
        List<long[]> metaRows = new ArrayList<>();
        List<String[]> keyNames = new ArrayList<>();
        try (Cursor c = sql.rawQuery("SELECT id, idempotency_key, filename, created_at, attempts FROM email_backup_queue ORDER BY id ASC", null)) {
            while (c.moveToNext()) {
                metaRows.add(new long[]{c.getLong(0), c.getLong(3), c.getInt(4)});
                keyNames.add(new String[]{c.getString(1), c.getString(2)});
            }
        }
        List<QueuedBackupItem> items = new ArrayList<>(metaRows.size());
        for (int i = 0; i < metaRows.size(); i++) {
            long rowId = metaRows.get(i)[0];
            String payload = readTextColumn(sql, "email_backup_queue", "payload_json", "id=" + rowId, null);
            if (payload != null) {
                items.add(new QueuedBackupItem(
                    rowId,
                    keyNames.get(i)[0],
                    keyNames.get(i)[1],
                    payload,
                    metaRows.get(i)[1],
                    (int) metaRows.get(i)[2]
                ));
            }
        }
        return items;
    }

    public synchronized void markEmailBackupDelivered(long queueRowId, String idempotencyKey, String filename, long sentAtMillis) {
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            ContentValues d = new ContentValues();
            d.put("idempotency_key", idempotencyKey);
            d.put("delivered_at", sentAtMillis);
            sql.insertWithOnConflict("email_backup_delivered", null, d, SQLiteDatabase.CONFLICT_REPLACE);
            sql.execSQL(
                "DELETE FROM email_backup_delivered WHERE idempotency_key NOT IN (" +
                "SELECT idempotency_key FROM email_backup_delivered ORDER BY delivered_at DESC LIMIT " + MAX_DELIVERED_KEYS + ")"
            );
            sql.delete("email_backup_queue", "id=?", new String[]{Long.toString(queueRowId)});
            putMetaLocked(sql, "last_success_at", Long.toString(sentAtMillis));
            putMetaLocked(sql, "last_success_filename", filename == null ? "" : filename);
            putMetaLocked(sql, "last_error", "");
            putMetaLocked(sql, "last_attempt_at", Long.toString(sentAtMillis));
            sql.setTransactionSuccessful();
        } finally {
            sql.endTransaction();
        }
    }

    public synchronized void recordEmailBackupFailure(long queueRowId, String errorMessage) {
        String safeError = errorMessage == null ? "Delivery failed" : errorMessage.substring(0, Math.min(240, errorMessage.length()));
        long now = System.currentTimeMillis();
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            if (queueRowId > 0) {
                sql.execSQL(
                    "UPDATE email_backup_queue SET attempts = attempts + 1, last_attempt_at = ?, last_error = ? WHERE id = ?",
                    new Object[]{now, safeError, queueRowId}
                );
            }
            putMetaLocked(sql, "last_error", safeError);
            putMetaLocked(sql, "last_attempt_at", Long.toString(now));
            sql.setTransactionSuccessful();
        } finally {
            sql.endTransaction();
        }
    }

    public synchronized void recordDirectEmailSuccess(String filename, long sentAtMillis, boolean isTest) {
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            if (!isTest) {
                putMetaLocked(sql, "last_success_at", Long.toString(sentAtMillis));
                putMetaLocked(sql, "last_success_filename", filename == null ? "" : filename);
            } else {
                putMetaLocked(sql, "last_test_at", Long.toString(sentAtMillis));
            }
            putMetaLocked(sql, "last_error", "");
            putMetaLocked(sql, "last_attempt_at", Long.toString(sentAtMillis));
            sql.setTransactionSuccessful();
        } finally {
            sql.endTransaction();
        }
    }

    private static void putMetaLocked(SQLiteDatabase sql, String key, String value) {
        ContentValues v = new ContentValues();
        v.put("meta_key", key);
        v.put("meta_value", value == null ? "" : value);
        sql.insertWithOnConflict("email_backup_meta", null, v, SQLiteDatabase.CONFLICT_REPLACE);
    }

    private String getMeta(SQLiteDatabase sql, String key) {
        try (Cursor c = sql.rawQuery("SELECT meta_value FROM email_backup_meta WHERE meta_key=?", new String[]{key})) {
            return c.moveToFirst() ? c.getString(0) : "";
        }
    }

    /** Returns safe status JSON for UI rendering; NEVER exposes shared_token. */
    public synchronized JSONObject getEmailBackupStatusJson() {
        JSONObject j = new JSONObject();
        try {
            SQLiteDatabase sql = getReadableDatabase();
            EmailBackupConfig cfg = loadEmailBackupConfig();
            int pendingCount = pendingEmailBackupCount();
            long lastSuccessAt = parseLongSafe(getMeta(sql, "last_success_at"));
            long lastTestAt = parseLongSafe(getMeta(sql, "last_test_at"));
            long lastAttemptAt = parseLongSafe(getMeta(sql, "last_attempt_at"));
            String lastError = getMeta(sql, "last_error");
            String lastFilename = getMeta(sql, "last_success_filename");

            j.put("enabled", cfg.enabled);
            j.put("recipient", cfg.recipient);
            j.put("endpointUrl", cfg.endpointUrl);
            j.put("hasToken", !cfg.sharedToken.isEmpty());
            j.put("includeHistory", cfg.includeHistory);
            j.put("pendingCount", pendingCount);
            j.put("lastSuccessAt", lastSuccessAt);
            j.put("lastTestAt", lastTestAt);
            j.put("lastAttemptAt", lastAttemptAt);
            j.put("lastError", lastError == null ? "" : lastError);
            j.put("lastFilename", lastFilename == null ? "" : lastFilename);
        } catch (Exception e) {
            Log.e("Forge", "Email backup status read failed", e);
        }
        return j;
    }

    private static long parseLongSafe(String value) {
        if (value == null || value.isEmpty()) return 0L;
        try { return Long.parseLong(value); } catch (NumberFormatException e) { return 0L; }
    }
}
