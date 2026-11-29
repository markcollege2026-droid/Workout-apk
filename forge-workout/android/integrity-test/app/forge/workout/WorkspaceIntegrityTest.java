package app.forge.workout;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteException;
import android.os.Bundle;
import java.util.Arrays;

/** Uses the production SQLite helper against a separate fixture database on an emulator. */
public final class WorkspaceIntegrityTest extends Instrumentation {
    private int assertions;
    @Override public void onCreate(Bundle args) { super.onCreate(args); start(); }
    @Override public void onStart() {
        Bundle report = new Bundle();
        try {
            runChecks();
            report.putString("stream", "\nFORGE_INTEGRITY_PASS: " + assertions + " assertions\n");
            finish(Activity.RESULT_OK, report);
        } catch (Throwable e) {
            report.putString("stream", "\nFORGE_INTEGRITY_FAIL: " + android.util.Log.getStackTraceString(e));
            finish(Activity.RESULT_CANCELED, report);
        }
    }
    private void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
        assertions++;
    }
    private void runChecks() throws Exception {
        MainActivity activity = (MainActivity) startActivitySync(new Intent(getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        final String fixture = "workspace-integrity-fixture.sqlite";
        activity.deleteDatabase(fixture);
        try (MainActivity.WorkspaceDatabase db = activity.new WorkspaceDatabase(fixture)) {
            SQLiteDatabase sql = db.getWritableDatabase();
            check(!db.row(1).getBoolean("available"), "a missing row was reported present");
            String broken = "{broken json";
            String legacy = "{\"version\":1}";
            String migrated = "{\"version\":2}";
            sql.execSQL("INSERT INTO workspace VALUES (1,?,101),(2,?,202)", new Object[]{broken,legacy});
            try {
                db.persist(migrated, broken, "stale", true);
                throw new AssertionError("stale previous row was accepted");
            } catch (IllegalStateException expected) { /* must not modify either row */ }
            check(broken.equals(db.row(1).getString("state")) && legacy.equals(db.row(2).getString("state")), "stale restore changed the rows");
            sql.execSQL("CREATE TRIGGER reject_write BEFORE INSERT ON workspace WHEN NEW.id=1 BEGIN SELECT RAISE(ABORT, 'fixture rejects current write'); END");
            try {
                db.persist(migrated, broken, legacy, true);
                throw new AssertionError("the database rejection was ignored");
            } catch (SQLiteException expected) { /* simulated write failure rolls back */ }
            check(broken.equals(db.row(1).getString("state")) && legacy.equals(db.row(2).getString("state")), "failed restore changed the rows");
            try (Cursor c = sql.rawQuery("SELECT count(*) FROM sqlite_master WHERE name='workspace_recovery'",null)) {
                check(c.moveToFirst() && c.getInt(0)==0, "failed restore did not roll back the archive step");
            }
            sql.execSQL("DROP TRIGGER reject_write");
            db.persist(migrated, broken, legacy, true);
            check(migrated.equals(db.row(1).getString("state")) && broken.equals(db.row(2).getString("state")), "validated replacement was not persisted");
            try (Cursor c = sql.rawQuery("SELECT state,modified FROM workspace_recovery ORDER BY row_id",null)) {
                check(c.moveToNext() && broken.equals(c.getString(0)) && c.getLong(1)==101, "raw current row was not archived");
                check(c.moveToNext() && legacy.equals(c.getString(0)) && c.getLong(1)==202, "raw previous row was not archived");
            }
            char[] payload = new char[2_200_000];Arrays.fill(payload,'x');payload[65_535]='\u00e9';
            String large = "{\"version\":2,\"unknown\":\""+new String(payload)+"\"}";
            db.persist(large, migrated, null, false);
            check(large.equals(db.row(1).getString("state")), "a valid large workspace did not survive CursorWindow chunking");
            check(sql.getVersion()==1,"restore must not change SQLite schema version");
        } finally {
            activity.deleteDatabase(fixture);
            runOnMainSync(activity::finish);
        }
    }
}
