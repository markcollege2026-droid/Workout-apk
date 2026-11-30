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
        try (MainActivity.WorkspaceDatabase db = new MainActivity.WorkspaceDatabase(activity,fixture)) {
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
            try (Cursor c = sql.rawQuery("SELECT count(*) FROM sqlite_master WHERE name='workspace_archive'",null)) {
                check(c.moveToFirst() && c.getInt(0)==0, "failed restore did not roll back the archive step");
            }
            sql.execSQL("DROP TRIGGER reject_write");
            db.persist(migrated, broken, legacy, true);
            check(migrated.equals(db.row(1).getString("state")) && legacy.equals(db.row(2).getString("state")), "validated replacement was not persisted");
            try (Cursor c = sql.rawQuery("SELECT state,modified FROM workspace_archive ORDER BY row_id",null)) {
                check(c.moveToNext() && Arrays.equals(c.getBlob(0),broken.getBytes(java.nio.charset.StandardCharsets.UTF_8)) && c.getLong(1)==101, "raw current row was not archived");
                check(c.moveToNext() && Arrays.equals(c.getBlob(0),legacy.getBytes(java.nio.charset.StandardCharsets.UTF_8)) && c.getLong(1)==202, "raw previous row was not archived");
            }
            String revision=db.readWorkspace().getString("revision");
            sql.execSQL("UPDATE workspace SET modified=modified+1 WHERE id=2");
            try{db.persist(broken,migrated,null,true,null,revision);throw new AssertionError("stale row identity accepted");}
            catch(IllegalStateException expected){ }
            sql.execSQL("CREATE TRIGGER damage_archive AFTER INSERT ON workspace_archive BEGIN UPDATE workspace_archive SET state=x'00' WHERE rowid=NEW.rowid; END");
            try{db.persist(broken,migrated,null,true,null,db.readWorkspace().getString("revision"));throw new AssertionError("bad archive accepted");}
            catch(IllegalStateException expected){ }
            sql.execSQL("DROP TRIGGER damage_archive");
            check(migrated.equals(db.row(1).getString("state"))&&db.archives().length()==2,"bad archive was not rolled back");
            try(Cursor c=sql.rawQuery("SELECT rowid FROM workspace_archive WHERE row_id=1",null)){
                check(c.moveToFirst()&&Arrays.equals(db.archiveBytes("workspace_archive:"+c.getLong(0)),broken.getBytes(java.nio.charset.StandardCharsets.UTF_8)),"archive export differs from original");
            }
            sql.execSQL("DELETE FROM workspace");
            check(!db.readWorkspace().getBoolean("available")&&db.readWorkspace().getBoolean("recovery"),"archive-only state looked fresh");
            try{db.persist(migrated,null,null,false);throw new AssertionError("seed replaced archive-only state");}catch(IllegalStateException expected){ }
            db.persist(migrated,null,null,true,null,db.readWorkspace().getString("revision"));
            char[] payload = new char[2_200_000];Arrays.fill(payload,'x');payload[65_535]='\u00e9';
            String large = "{\"version\":2,\"unknown\":\""+new String(payload)+"\"}";
            db.persist(large, migrated, null, false);
            check(large.equals(db.row(1).getString("state")), "a valid large workspace did not survive CursorWindow chunking");
            check(sql.getVersion()==1,"restore must not change SQLite schema version");
            checkEmailQueue(activity,db,sql,fixture,large);
        } finally {
            activity.deleteDatabase(fixture);
            runOnMainSync(activity::finish);
        }
    }
    private void checkEmailQueue(MainActivity activity, MainActivity.WorkspaceDatabase db, SQLiteDatabase sql, String fixture,String original) throws Exception {
        // No Google deployment is contacted. Use the actual Android outbox and simulate
        // failures/acknowledgements at the same seam used by the background job.
        try {
            EmailBackups.configure(activity,"{\"enabled\":true,\"email\":\"fixture@example.com\",\"url\":\"https://script.google.com/macros/s/fixture-only/exec\",\"token\":\"01234567890123456789012345678901\"}");
            EmailBackups.Config c=new EmailBackups.Config(activity);
            check(c.ready(),"backup configuration did not persist");
            String committed="{\"version\":2,\"committed\":true}";
            EmailBackups.Event event=EmailBackups.Event.create(c,"session","fixture", "{\"format\":\"forge-targets\",\"version\":1,\"createdAt\":123,\"targets\":[]}");
            try {
                db.persist(committed,"stale",null,false,event);
                throw new AssertionError("stale workout commit was accepted");
            } catch(IllegalStateException expected) { }
            check(EmailBackups.status(sql,c).getInt("pending")==0,"failed workout created an email event");
            db.persist(committed,original,null,false,event);
            EmailBackups.enqueue(sql,event);
            check(EmailBackups.status(sql,c).getInt("pending")==1,"one session did not produce exactly one pending event");
            db.close();
            try (MainActivity.WorkspaceDatabase reopened=new MainActivity.WorkspaceDatabase(activity,fixture)) {
                SQLiteDatabase disk=reopened.getWritableDatabase();
                long now=System.currentTimeMillis();
                EmailBackups.Event pending=EmailBackups.next(disk,c,now);
                check(pending!=null&&pending.id.equals(event.id)&&pending.payload.equals(event.payload),"offline queue did not survive DB reopen");
                check(committed.equals(reopened.row(1).getString("state")),"workout history did not persist with the event");
                EmailBackups.retryLater(disk,pending,"connection_or_response_error",now);
                check(EmailBackups.next(disk,c,now)==null,"failure did not back off");
                check(EmailBackups.status(disk,c).getInt("failed")==1,"failed event was not retained");
                check(committed.equals(reopened.row(1).getString("state")),"an email failure changed committed workout data");
                EmailBackups.retry(disk,c);
                pending=EmailBackups.next(disk,c,now);
                check(pending!=null&&pending.attempts==1,"manual retry did not release the backoff");
                EmailBackups.delivered(disk,pending,now);
                EmailBackups.enqueue(disk,event);
                check(EmailBackups.status(disk,c).getInt("pending")==0,"acknowledged or duplicate event remained pending");
                check(EmailBackups.status(disk,c).getLong("lastSuccess")==now,"acknowledgement timestamp was not persisted");
                try(Cursor r=disk.rawQuery("SELECT payload FROM "+EmailBackups.TABLE+" WHERE id=?",new String[]{event.id})){
                    check(r.moveToFirst()&&r.isNull(0),"confirmed snapshot was not removed from the queue");
                }
            }
        } finally { EmailBackups.prefs(activity).edit().clear().commit(); }
    }

}
