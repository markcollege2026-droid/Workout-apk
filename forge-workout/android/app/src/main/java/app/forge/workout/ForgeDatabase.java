package app.forge.workout;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.SQLException;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.util.Log;
import org.json.JSONObject;

/**
 * Single shared SQLite repository for Forge's workspace, recovery slot, quarantine archive,
 * and persistent background delivery tables. Using a process-wide singleton avoids concurrent
 * SQLiteOpenHelper lock contention between MainActivity and background services.
 */
public final class ForgeDatabase extends SQLiteOpenHelper {
    private static final String DB_NAME = "forge.sqlite";
    private static final int DB_VERSION = 2;
    /** Chunk size well below Android CursorWindow's ~2 MB ceiling. */
    private static final int CHUNK_CHARS = 262144;
    private static final int MAX_QUARANTINE_ROWS = 10;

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
    }

    /**
     * Reads a potentially multi-megabyte TEXT column without hitting Android's 2 MB CursorWindow limit.
     */
    static String readStateColumn(SQLiteDatabase db, String table, String whereClause, String[] whereArgs) {
        int totalChars;
        try (Cursor lenCursor = db.rawQuery("SELECT LENGTH(state) FROM " + table + " WHERE " + whereClause, whereArgs)) {
            if (!lenCursor.moveToFirst() || lenCursor.isNull(0)) {
                return null;
            }
            totalChars = lenCursor.getInt(0);
        }
        if (totalChars == 0) {
            return "";
        }
        if (totalChars <= CHUNK_CHARS) {
            try (Cursor c = db.rawQuery("SELECT state FROM " + table + " WHERE " + whereClause, whereArgs)) {
                return c.moveToFirst() ? c.getString(0) : null;
            }
        }
        StringBuilder sb = new StringBuilder(totalChars);
        int offset = 1; // SQLite SUBSTR is 1-indexed.
        while (offset <= totalChars) {
            String sql = "SELECT SUBSTR(state, " + offset + ", " + CHUNK_CHARS + ") FROM " + table + " WHERE " + whereClause;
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

    public synchronized String loadCurrent() {
        String state = readStateColumn(getReadableDatabase(), "workspace", "id=1", null);
        return state == null ? "" : state;
    }

    /**
     * Saves a validated workspace into row 1 inside an immediate transaction, rotating the prior
     * valid row 1 into row 2 and verifying read-back persistence before committing.
     */
    public synchronized void saveWorkspace(String json, boolean preserveCurrentInPrevious) {
        if (json == null || json.isEmpty()) {
            throw new SQLException("Refusing to persist empty workspace JSON");
        }
        SQLiteDatabase sql = getWritableDatabase();
        sql.beginTransactionNonExclusive();
        try {
            if (preserveCurrentInPrevious) {
                sql.execSQL("INSERT OR REPLACE INTO workspace(id,state,modified) SELECT 2,state,modified FROM workspace WHERE id=1");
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
}
