package app.forge.workout;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import org.json.JSONObject;
import java.io.InputStream;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.zip.ZipFile;

public final class RecoveryTest extends Instrumentation {
    private int checks;
    @Override public void onCreate(Bundle args) { super.onCreate(args); start(); }
    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            runChecks();
            result.putString("stream", "\nFORGE_RECOVERY_PASS: " + checks + " assertions\n");
            finish(Activity.RESULT_OK, result);
        } catch (Throwable e) {
            result.putString("stream", "\nFORGE_RECOVERY_FAIL: " + android.util.Log.getStackTraceString(e));
            finish(Activity.RESULT_CANCELED, result);
        }
    }
    private void check(boolean ok, String message) {
        if (!ok) throw new AssertionError(message);
        checks++;
    }
    private static String text(ZipFile zip, String name) throws Exception {
        try (InputStream in = zip.getInputStream(zip.getEntry(name))) {
            java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            for (int n; (n = in.read(buffer)) >= 0;) bytes.write(buffer, 0, n);
            return new String(bytes.toByteArray(), StandardCharsets.UTF_8);
        }
    }
    private static long pragma(SQLiteDatabase db, String sql) {
        try (Cursor c = db.rawQuery(sql, null)) { c.moveToFirst(); return c.getLong(0); }
    }
    private Path capture(Path live, Path root, String name) throws Exception {
        Path frozen = Files.createDirectory(root.resolve(name));
        for (String suffix : RecoveryExport.SUFFIXES) {
            String file = RecoveryExport.DATABASE + suffix;
            if (Files.exists(live.resolve(file))) Files.copy(live.resolve(file), frozen.resolve(file));
        }
        return frozen;
    }
    private void row(SQLiteDatabase db, int id, String json) {
        db.execSQL("INSERT OR REPLACE INTO workspace VALUES (?, ?, ?)", new Object[] {id, json, 5900L + id});
    }
    private static Map<String, byte[]> bytes(Path dir) throws Exception {
        Map<String, byte[]> result = new LinkedHashMap<>();
        try (java.nio.file.DirectoryStream<Path> files = Files.newDirectoryStream(dir)) {
            for (Path path : files) result.put(path.getFileName().toString(), Files.readAllBytes(path));
        }
        return result;
    }
    private void unchanged(Path dir, Map<String, byte[]> before) throws Exception {
        Map<String, byte[]> after = bytes(dir);
        check(before.keySet().equals(after.keySet()), "export must not create or remove source files");
        for (String path : before.keySet()) check(Arrays.equals(before.get(path), after.get(path)), "source changed: " + path);
    }
    private void runChecks() throws Exception {
        RecoveryActivity activity = (RecoveryActivity) startActivitySync(new Intent(getTargetContext(), RecoveryActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        Path appDb = new File(new File(activity.getApplicationInfo().dataDir, "databases"), RecoveryExport.DATABASE).toPath();
        check(!Files.exists(appDb), "recovery startup opened or created the original DB");
        check(activity.findViewById(android.R.id.content) != null, "native recovery screen failed to start");
        Path root = Files.createTempDirectory(activity.getCacheDir().toPath(), "recovery-checks-");
        try {
            String valid;
            try (InputStream in = getContext().getAssets().open("valid.json"); java.util.Scanner scanner = new java.util.Scanner(in, "UTF-8").useDelimiter("\\A")) {
                valid = scanner.next();
            }
            Path live = Files.createDirectory(root.resolve("live"));
            Path dbPath = live.resolve(RecoveryExport.DATABASE);
            Path first, second, missing;
            try (SQLiteDatabase db = SQLiteDatabase.openDatabase(dbPath.toString(), null,
                    SQLiteDatabase.CREATE_IF_NECESSARY | SQLiteDatabase.ENABLE_WRITE_AHEAD_LOGGING | SQLiteDatabase.NO_LOCALIZED_COLLATORS)) {
                db.execSQL("CREATE TABLE workspace (id INTEGER PRIMARY KEY, state TEXT NOT NULL, modified INTEGER NOT NULL)");
                db.execSQL("CREATE TABLE extra (value TEXT)");
                db.execSQL("PRAGMA user_version=1");
                row(db, 1, "checkpointed value, not latest");
                check(pragma(db, "PRAGMA wal_checkpoint(TRUNCATE)") == 0, "fixture baseline checkpoint failed");
                row(db, 1, "{broken\\");
                row(db, 2, valid);
                db.execSQL("INSERT INTO extra VALUES ('from committed WAL')");
                db.beginTransaction();
                try {
                    row(db, 1, "not committed");
                    first = capture(live, root, "invalid-current");
                } finally { db.endTransaction(); }
                row(db, 1, valid);
                row(db, 2, "[broken");
                second = capture(live, root, "invalid-previous");
                db.execSQL("DELETE FROM workspace");
                missing = capture(live, root, "missing-rows");
            }
            Path wal = first.resolve(RecoveryExport.DATABASE + "-wal");
            check(Files.size(wal) > 32, "fixture must contain committed WAL frames");
            Path baseOnly = Files.copy(first.resolve(RecoveryExport.DATABASE), root.resolve("before-wal.sqlite"));
            try (SQLiteDatabase db = SQLiteDatabase.openDatabase(baseOnly.toString(), null, SQLiteDatabase.OPEN_READONLY)) {
                check(pragma(db, "SELECT count(*) FROM extra") == 0, "fixture WAL state was already checkpointed");
            }
            RecoveryValidator validator = new RecoveryValidator(activity);
            Map<String, byte[]> original = bytes(first);
            for (int i = 0; i < 2; i++) {
                Path stage = Files.createTempDirectory(root, "export-");
                Path zip = RecoveryExport.prepare(first.resolve(RecoveryExport.DATABASE), stage, validator, 35);
                try (ZipFile z = new ZipFile(zip.toFile())) {
                    check("{broken\\".equals(text(z, RecoveryExport.ROW_FILES[0])), "invalid current bytes lost or stale");
                    check(valid.equals(text(z, RecoveryExport.ROW_FILES[1])), "previous bytes differ");
                    check(z.getEntry("raw/forge.sqlite-wal") != null, "raw WAL missing");
                    check(z.getEntry("snapshot/forge.sqlite") != null, "standalone checkpoint missing");
                    JSONObject report = new JSONObject(text(z, "recovery-report.json"));
                    check("ok".equals(report.getString("quick_check")), "snapshot is not sound");
                    check("1".equals(report.getString("user_version")), "missing database version");
                    JSONObject current = report.getJSONArray("rows").getJSONObject(0);
                    check(current.getLong("modifiedEpochMillis") == 5901, "missing row timestamp");
                    check("invalid_json".equals(current.getJSONObject("validation").getString("status")), "invalid current not diagnosed: " + current);
                    JSONObject previous = report.getJSONArray("rows").getJSONObject(1);
                    check("valid".equals(previous.getJSONObject("validation").getString("status")), "valid previous was not recognized: " + previous);
                }
                try (SQLiteDatabase db = SQLiteDatabase.openDatabase(stage.resolve("forge.sqlite").toString(), null, SQLiteDatabase.OPEN_READONLY)) {
                    check(pragma(db, "SELECT count(*) FROM extra WHERE value='from committed WAL'") == 1, "committed WAL changes outside workspace lost");
                }
                unchanged(first, original);
            }
            try (ZipFile z = new ZipFile(RecoveryExport.prepare(second.resolve(RecoveryExport.DATABASE), Files.createTempDirectory(root, "export-"), validator, 35).toFile())) {
                check(valid.equals(text(z, RecoveryExport.ROW_FILES[0])), "valid current missing");
                check("[broken".equals(text(z, RecoveryExport.ROW_FILES[1])), "invalid previous bytes lost");
                JSONObject report = new JSONObject(text(z, "recovery-report.json"));
                check("invalid_json".equals(report.getJSONArray("rows").getJSONObject(1).getJSONObject("validation").getString("status")), "invalid previous not diagnosed");
            }
            try (ZipFile z = new ZipFile(RecoveryExport.prepare(missing.resolve(RecoveryExport.DATABASE), Files.createTempDirectory(root, "export-"), validator, 35).toFile())) {
                JSONObject report = new JSONObject(text(z, "recovery-report.json"));
                for (int i = 0; i < 2; i++) {
                    check(z.getEntry(RecoveryExport.ROW_FILES[i]) == null, "missing row was fabricated");
                    check("missing".equals(report.getJSONArray("rows").getJSONObject(i).getString("status")), "missing row not reported");
                }
            }
            try (ZipFile z = new ZipFile(RecoveryExport.prepare(appDb, Files.createTempDirectory(root, "export-"), validator, 35).toFile())) {
                check("source_database_missing".equals(new JSONObject(text(z, "recovery-report.json")).getString("snapshotStatus")), "absent database not reported");
                check(!Files.exists(appDb), "export created a new workspace");
            }
            try (ZipFile z = new ZipFile(RecoveryExport.prepare(first.resolve(RecoveryExport.DATABASE), Files.createTempDirectory(root, "export-"),
                    file -> { throw new IllegalStateException("fixture: validator unavailable"); }, 35).toFile())) {
                check(valid.equals(text(z, RecoveryExport.ROW_FILES[1])), "diagnostic failure stopped export");
            }
        } finally { RecoveryExport.discard(root.toFile()); runOnMainSync(activity::finish); }
    }
}
