package app.forge.workout;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.attribute.BasicFileAttributes;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

final class RecoveryExport {
    interface Validator { JSONObject inspect(File json) throws Exception; }
    static final String DATABASE = "forge.sqlite";
    static final String[] SUFFIXES = {"", "-wal", "-journal", "-shm"};
    static final String[] ROW_FILES = {"current-workspace.json", "previous-workspace.json"};
    private static final int NO_LOCALE = SQLiteDatabase.NO_LOCALIZED_COLLATORS;

    private static JSONObject fileInfo(BasicFileAttributes attrs) throws Exception {
        JSONObject j = new JSONObject().put("present", attrs != null);
        if (attrs != null) j.put("bytes", attrs.size()).put("modifiedUtc", attrs.lastModifiedTime().toString());
        return j;
    }

    private static BasicFileAttributes stat(Path path) throws IOException {
        try {
            BasicFileAttributes a = Files.readAttributes(path, BasicFileAttributes.class, LinkOption.NOFOLLOW_LINKS);
            if (!a.isRegularFile()) throw new IOException("Unexpected file type: " + path.getFileName());
            return a;
        } catch (java.nio.file.NoSuchFileException e) { return null; }
    }

    private static boolean same(BasicFileAttributes a, BasicFileAttributes b) {
        if (a == null || b == null) return a == b;
        return a.size() == b.size() && a.lastModifiedTime().equals(b.lastModifiedTime())
            && Objects.equals(a.fileKey(), b.fileKey());
    }

    /** Production precondition: the old APK has been replaced and its process stopped by Android.
     *  This APK has no original DB opener and no other components/processes. Only byte reads touch
     *  the source, so even WAL-index creation, crash recovery and checkpoints occur on private copies. */
    static Path prepare(Path source, Path stage, Validator validator, int sdk) throws Exception {
        Path raw = Files.createDirectory(stage.resolve("raw"));
        Path work = Files.createDirectory(stage.resolve("work"));
        Path archive = stage.resolve("Forge-Recovery.zip");
        JSONObject report = new JSONObject().put("exportedUtc", Instant.now().toString()).put("androidApi", sdk)
            .put("databaseName", DATABASE).put("expectedDatabaseUserVersion", 1)
            .put("sourceCommit", "59e74abfce29a039de2af4368d8daacbd9914711")
            .put("captureMethod", "Quiesced file set; no SQLite connection to original. SHM is a transient WAL index and is rebuilt on the working copy.");
        JSONObject sourceFiles = new JSONObject();
        Map<String, BasicFileAttributes> before = new LinkedHashMap<>();
        for (String suffix : SUFFIXES) {
            String name = DATABASE + suffix;
            BasicFileAttributes attrs = stat(source.resolveSibling(name));
            before.put(name, attrs);
            sourceFiles.put(name, fileInfo(attrs));
        }
        report.put("originalFiles", sourceFiles);
        for (Map.Entry<String, BasicFileAttributes> entry : before.entrySet()) {
            if (entry.getValue() == null) continue;
            Path copy = Files.copy(source.resolveSibling(entry.getKey()), raw.resolve(entry.getKey()));
            if (Files.size(copy) != entry.getValue().size()) throw new IOException("File changed during capture: " + entry.getKey());
        }
        for (Map.Entry<String, BasicFileAttributes> entry : before.entrySet()) {
            if (!same(entry.getValue(), stat(source.resolveSibling(entry.getKey())))) {
                throw new IOException("Source changed during capture; no archive was written.");
            }
        }

        Map<String, Path> entries = new LinkedHashMap<>();
        for (String name : before.keySet()) if (before.get(name) != null) entries.put("raw/" + name, raw.resolve(name));
        JSONArray rows = new JSONArray();
        report.put("rows", rows);
        for (int i = 1; i <= 2; i++) rows.put(new JSONObject().put("id", i).put("role", i == 1 ? "current" : "previous").put("status", "not_read"));
        if (before.get(DATABASE) == null) {
            report.put("snapshotStatus", "source_database_missing");
            for (int i = 0; i < 2; i++) rows.getJSONObject(i).put("status", "source_database_missing");
        } else {
            Path normalized = work.resolve(DATABASE);
            Path snapshot = stage.resolve(DATABASE);
            try {
                // Do not use the captured SHM: SQLite must build the index from WAL checksums.
                for (String suffix : new String[]{"", "-wal", "-journal"}) {
                    Path file = raw.resolve(DATABASE + suffix);
                    if (Files.exists(file)) Files.copy(file, work.resolve(file.getFileName()));
                }
                normalize(normalized, report);
                Files.copy(normalized, snapshot);
                try (SQLiteDatabase sql = SQLiteDatabase.openDatabase(snapshot.toString(), null, SQLiteDatabase.OPEN_READONLY | NO_LOCALE, database -> {})) {
                    try { describe(sql, report); }
                    catch (Exception e) { report.put("metadataError", failure(e)); }
                    entries.put("snapshot/" + DATABASE, snapshot);
                    report.put("snapshotStatus", "ok".equals(report.optString("quick_check")) ? "ok" : "integrity_not_confirmed; keep raw/ for offline analysis");
                    for (int i = 0; i < 2; i++) extractRow(sql, rows.getJSONObject(i), i, stage, entries, validator);
                }
            } catch (Exception e) {
                report.put("snapshotStatus", "failed; use raw/ for offline analysis").put("snapshotError", failure(e));
            }
        }
        try (ZipOutputStream zip = new ZipOutputStream(Files.newOutputStream(archive))) {
            for (Map.Entry<String, Path> entry : entries.entrySet()) {
                zip.putNextEntry(new ZipEntry(entry.getKey()));
                Files.copy(entry.getValue(), zip);
                zip.closeEntry();
            }
            zip.putNextEntry(new ZipEntry("recovery-report.json"));
            zip.write(report.toString(2).getBytes(java.nio.charset.StandardCharsets.UTF_8));
            zip.closeEntry();
        }
        return archive;
    }

    private static void normalize(Path work, JSONObject report) throws Exception {
        try (SQLiteDatabase sql = SQLiteDatabase.openDatabase(work.toString(), null, SQLiteDatabase.OPEN_READWRITE | NO_LOCALE, database -> {})) {
            try (Cursor c = sql.rawQuery("PRAGMA wal_checkpoint(TRUNCATE)", null)) {
                if (!c.moveToFirst() || c.getInt(0) != 0 || c.getInt(1) != c.getInt(2)) {
                    throw new IOException("WAL checkpoint was not complete on the working copy");
                }
                report.put("checkpointFrames", c.getInt(1)).put("checkpointedFrames", c.getInt(2));
            }
        }
        for (String suffix : new String[]{"-wal", "-journal"}) {
            BasicFileAttributes a = stat(work.resolveSibling(DATABASE + suffix));
            if (a != null && a.size() != 0) throw new IOException("Working copy still requires " + suffix);
        }
    }

    private static void describe(SQLiteDatabase sql, JSONObject report) throws Exception {
        for (String key : new String[]{"user_version", "schema_version", "application_id", "page_size", "page_count", "encoding", "journal_mode", "quick_check"}) {
            try (Cursor c = sql.rawQuery("PRAGMA " + key, null)) {
                JSONArray values = new JSONArray();
                while (c.moveToNext()) values.put(c.getString(0));
                report.put(key, values.length() == 1 ? values.get(0) : values);
            }
        }
        try (Cursor c = sql.rawQuery("SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY name", null)) {
            JSONArray schema = new JSONArray();
            while (c.moveToNext()) schema.put(new JSONObject().put("type", c.getString(0)).put("name", c.getString(1))
                .put("table", c.getString(2)).put("sql", c.isNull(3) ? JSONObject.NULL : c.getString(3)));
            report.put("schema", schema);
        }
        try (Cursor c = sql.rawQuery("SELECT sqlite_version()", null)) {
            if (c.moveToFirst()) report.put("sqliteVersion", c.getString(0));
        }
    }

    private static void extractRow(SQLiteDatabase sql, JSONObject row, int index, Path stage,
                                   Map<String, Path> entries, Validator validator) throws Exception {
        String id = Integer.toString(index + 1);
        String name = ROW_FILES[index];
        Path target = stage.resolve(name);
        try {
            long length;
            try (Cursor c = sql.rawQuery("SELECT length(CAST(state AS BLOB)), modified, typeof(state) FROM workspace WHERE id=?", new String[]{id})) {
                if (!c.moveToFirst()) { row.put("status", "missing"); return; }
                if (c.isNull(0)) { row.put("status", "null_state"); return; }
                length = c.getLong(0);
                row.put("modifiedEpochMillis", c.isNull(1) ? JSONObject.NULL : c.getLong(1));
                row.put("sqliteStorageClass", c.getString(2)).put("bytes", length);
            }
            try (OutputStream out = Files.newOutputStream(target)) {
                // Bound CursorWindow usage; avoid converting malformed text through Java strings.
                for (long pos = 1; pos <= length;) {
                    try (Cursor c = sql.rawQuery("SELECT substr(CAST(state AS BLOB), ?, 65536) FROM workspace WHERE id=?", new String[]{Long.toString(pos), id})) {
                        if (!c.moveToFirst()) throw new IOException("Missing chunk");
                        byte[] bytes = c.getBlob(0);
                        if (bytes.length != Math.min(65536, length - pos + 1)) throw new IOException("Unexpected chunk size");
                        out.write(bytes);
                        pos += bytes.length;
                    }
                }
            }
            entries.put(name, target);
            row.put("status", "exported").put("file", name);
        } catch (Exception e) {
            row.put("status", "read_failed").put("error", failure(e));
            return;
        }
        try { row.put("validation", validator.inspect(target.toFile())); }
        catch (Exception e) { row.put("validation", new JSONObject().put("status", "not_checked").put("error", failure(e))); }
    }

    static String failure(Exception e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); }

    static void discard(File file) {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) discard(child);
        file.delete();
    }
}
