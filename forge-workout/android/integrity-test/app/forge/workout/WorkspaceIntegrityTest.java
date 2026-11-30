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
    private String stage;
    private static final String KILL_FIXTURE="forge-kill-fixture.sqlite";
    @Override public void onCreate(Bundle args) { super.onCreate(args); stage=args.getString("stage",""); start(); }
    @Override public void onStart() {
        Bundle report = new Bundle();
        try {
            if(stage.isEmpty())runChecks();else processDeath();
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
            check(sql.getVersion()==2,"restore must not change SQLite schema version");
            checkEmailQueue(activity,db,sql,fixture,large);
            checkInvalidBytes(db,db.getWritableDatabase());
            checkConcurrentAndReadOnly(activity,db,fixture);
            checkUpgrade(activity,false);
            checkUpgrade(activity,true);
            checkUnexpectedVersion(activity);
            checkCorruptFile(activity);
            java.util.List<Integer> jobs=new java.util.ArrayList<>();
            check(!EmailBackupJob.ensureJobs(true,id->{jobs.add(id);return id!=EmailBackupJob.PERIODIC;})&&
                jobs.equals(Arrays.asList(EmailBackupJob.PERIODIC,EmailBackupJob.NOW)),"scheduler refusal was not reported or prevented the other job");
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
            sql.execSQL("CREATE TRIGGER reject_event BEFORE INSERT ON email_backup_outbox BEGIN SELECT RAISE(ABORT,'fixture'); END");
            try{db.persist(committed,original,null,false,event);throw new AssertionError("queued write failure was ignored");}
            catch(SQLiteException expected){ }
            sql.execSQL("DROP TRIGGER reject_event");
            check(original.equals(db.row(1).getString("state"))&&EmailBackups.status(sql,c).getInt("pending")==0,"outbox failure did not roll back workout");
            db.persist(committed,original,null,false,event);
            EmailBackups.enqueue(sql,event);
            EmailBackups.Event conflict=EmailBackups.Event.create(c,"session","fixture", "different");
            try{db.persist(original,committed,null,false,conflict);throw new AssertionError("different duplicate event accepted");}
            catch(IllegalStateException expected){ }
            check(committed.equals(db.row(1).getString("state")),"identity conflict changed workspace");
            checkTransport(event,c.token);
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
                for(int i=0;i<31;i++)EmailBackups.enqueue(disk,EmailBackups.Event.create(c,"session","pending-"+i,event.payload));
                check(EmailBackups.status(disk,c).getInt("pending")==31,"a pending snapshot was evicted");
                EmailBackups.Event first=EmailBackups.next(disk,c,now+1);
                EmailBackups.retryLater(disk,first,"uncertain",now+1);
                check(EmailBackups.status(disk,c).getInt("needsReview")==1,"uncertain event not visible");
                check(!first.id.equals(EmailBackups.next(disk,c,now+1000).id),"uncertain event blocked the queue");
                EmailBackups.checkRelay(disk,c);
                try(Cursor r=disk.rawQuery("SELECT payload,check_requested FROM email_backup_outbox WHERE id=?",new String[]{first.id})){
                    check(r.moveToFirst()&&first.payload.equals(r.getString(0))&&r.getInt(1)==1,"explicit check lost payload or was not persisted");
                }
                EmailBackups.prefs(activity).edit().putString("token","z0123456789012345678901234567890z").commit();
                EmailBackups.Config rotated=new EmailBackups.Config(activity);
                check(EmailBackups.Event.create(rotated,"session","fixture",event.payload).id.equals(event.id),"token rotation changed event identity");
                EmailBackups.prefs(activity).edit().putString("email","other@example.com").commit();
                EmailBackups.Config different=new EmailBackups.Config(activity);
                check(EmailBackups.next(disk,different,now+1000)==null&&EmailBackups.status(disk,different).getInt("differentDestination")==31,"destination change rerouted existing data");
            }
        } finally { EmailBackups.prefs(activity).edit().clear().commit(); }
    }

    private void checkTransport(EmailBackups.Event event,String token) throws Exception {
        String allowed="https://script.googleusercontent.com/macros/echo?user_content_key=fixture&lib=fixture";
        String ack=new org.json.JSONObject().put("type","forge-relay-v2").put("id",event.id).put("digest",event.digest).put("state","accepted").toString();
        int[] calls={0};
        String result=EmailBackupJob.deliver(event,token,(url,method,body)->{
            if(calls[0]++==0){
                check("POST".equals(method)&&url.toString().equals(event.url),"wrong initial request");
                org.json.JSONObject request=new org.json.JSONObject(new String(body,java.nio.charset.StandardCharsets.UTF_8));
                check(token.equals(request.getString("token"))&&event.payload.equals(request.getString("snapshot")),"initial request changed snapshot");
                return new EmailBackupJob.Reply(302,allowed,null);
            }
            check("GET".equals(method)&&url.toString().equals(allowed)&&body==null,"credentials/body sent on redirect");
            return new EmailBackupJob.Reply(200,null,ack);
        });
        check(result==null&&calls[0]==2,"matching typed acknowledgement rejected");
        for(String redirect:new String[]{"https://elsewhere.invalid/macros/echo","http://script.googleusercontent.com/macros/echo",
                "https://user@script.googleusercontent.com/macros/echo","https://script.googleusercontent.com:443/macros/echo",
                "https://script.googleusercontent.com/macros/other","https://script.googleusercontent.com/macros/echo#fragment",
                "https://script.googleusercontent.com/macros/echo?secret="+token,"https://script.googleusercontent.com/macros/echo?bad=a b"}){
            calls[0]=0;
            check("unexpected_redirect".equals(EmailBackupJob.deliver(event,token,(url,method,body)->{calls[0]++;return new EmailBackupJob.Reply(303,redirect,null);}))&&calls[0]==1,"forbidden URL reached transport");
        }
        for(int code:new int[]{307,308}){
            calls[0]=0;
            check("unexpected_redirect".equals(EmailBackupJob.deliver(event,token,(url,method,body)->{calls[0]++;return new EmailBackupJob.Reply(code,allowed,null);}))&&calls[0]==1,"redirect replay was not blocked");
        }
        for(String bad:new String[]{"{\"ok\":true}",ack+"null",ack.replace(event.digest,"0"),ack.replace(event.id,"wrong"),ack.replace("}",",\"state\":\"accepted\"}"),new String(new char[9000])})
            check("invalid_response".equals(EmailBackupJob.acknowledgement(event,bad)),"malformed or mismatched acknowledgement accepted");
        calls[0]=0;
        check("unexpected_redirect".equals(EmailBackupJob.deliver(event,token,(url,method,body)->{calls[0]++;return new EmailBackupJob.Reply(302,allowed,null);}))&&calls[0]==2,"extra response hop was allowed");
    }
    private void checkInvalidBytes(MainActivity.WorkspaceDatabase db,SQLiteDatabase sql) throws Exception {
        sql.execSQL("UPDATE workspace SET state=CAST(x'610062' AS TEXT) WHERE id=1");
        check("a\0b".equals(db.row(1).getString("state")),"NUL byte was truncated");
        sql.execSQL("UPDATE workspace SET state=CAST(x'61ff62' AS TEXT) WHERE id=1");
        org.json.JSONObject read=db.readWorkspace();
        check(read.getBoolean("invalidEncoding")&&!read.has("state"),"invalid UTF-8 looked readable");
        byte[] original=new byte[]{97,(byte)255,98};
        check(Arrays.equals(db.workspaceBytes(1),original),"invalid UTF-8 could not be exported byte-for-byte");
        String previous=db.row(2).getString("state");
        db.persist(previous,null,previous,true,null,read.getString("revision"));
        check(previous.equals(db.row(1).getString("state"))&&previous.equals(db.row(2).getString("state")),"invalid UTF-8 recovery touched the previous row");
        long rowid;
        try(Cursor c=sql.rawQuery("SELECT max(rowid) FROM workspace_archive WHERE row_id=1",null)){c.moveToFirst();rowid=c.getLong(0);}
        check(Arrays.equals(db.archiveBytes("workspace_archive:"+rowid),original),"invalid UTF-8 was not archived byte-for-byte");
    }
    private void checkConcurrentAndReadOnly(MainActivity activity,MainActivity.WorkspaceDatabase helper,String name) throws Exception {
        org.json.JSONObject preview=helper.readWorkspace();
        String former=preview.getString("state"), newer="{\"version\":2,\"otherWriter\":true}";
        try(MainActivity.WorkspaceDatabase second=new MainActivity.WorkspaceDatabase(activity,name)){
            second.persist(newer,former,null,false);
            try{helper.persist(former,former,null,true,null,preview.getString("revision"));throw new AssertionError("stale restore from another connection accepted");}
            catch(IllegalStateException expected){ }
        }
        check(newer.equals(helper.row(1).getString("state")),"stale restore replaced the other connection's write");
        try(SQLiteDatabase readonly=SQLiteDatabase.openDatabase(activity.getDatabasePath(name).getPath(),null,SQLiteDatabase.OPEN_READONLY)){
            try{helper.readWorkspace(readonly);throw new AssertionError("read-only database was offered for ordinary writes");}catch(IllegalStateException expected){ }
        }
        check(newer.equals(helper.row(1).getString("state")),"read-only load changed saved data");
    }
    private void checkUpgrade(MainActivity activity,boolean withOutbox) throws Exception {
        String name="forge-upgrade-fixture-"+withOutbox+".sqlite";
        activity.deleteDatabase(name);
        try{
            UpgradeFixtureTest.prepare(activity,name,withOutbox);
            try(MainActivity.WorkspaceDatabase helper=new MainActivity.WorkspaceDatabase(activity,name)){
                SQLiteDatabase db=helper.getWritableDatabase();
                check(db.getVersion()==2,"supported v1 database was not upgraded");
                UpgradeFixtureTest.verify(activity,name,db,withOutbox);
                check(helper.row(2).getLong("modified")==202,"row 2 timestamp was not preserved");
            }
        }finally{activity.deleteDatabase(name);}
    }
    private void checkCorruptFile(MainActivity activity) throws Exception {
        String name="forge-corrupt-fixture.sqlite";
        activity.deleteDatabase(name);
        java.io.File file=activity.getDatabasePath(name);
        byte[] corrupt=new byte[4096];Arrays.fill(corrupt,(byte)0x55);
        try{
            try(java.io.FileOutputStream output=new java.io.FileOutputStream(file)){output.write(corrupt);}
            try(MainActivity.WorkspaceDatabase db=new MainActivity.WorkspaceDatabase(activity,name)){
                try{db.getWritableDatabase();throw new AssertionError("corrupt file was replaced or opened");}catch(SQLiteException expected){ }
            }
            check(file.isFile()&&Arrays.equals(java.nio.file.Files.readAllBytes(file.toPath()),corrupt),"corruption handler changed original bytes");
        }finally{activity.deleteDatabase(name);}
    }
    private void processDeath() throws Exception {
        android.content.Context c=getTargetContext();
        android.content.SharedPreferences marker=c.getSharedPreferences("forge_test_kill",0);
        final String before="{\"version\":2,\"workout\":\"open\"}",after="{\"version\":2,\"workout\":\"committed\"}";
        EmailBackups.Event event=new EmailBackups.Event("session-fixture-crash","session","{}","fixture@example.com","https://script.google.com/macros/s/fixture-only/exec",EmailBackups.digest("{}"),0,false,null);
        if(stage.startsWith("kill-")){
            c.deleteDatabase(KILL_FIXTURE);
            try(MainActivity.WorkspaceDatabase helper=new MainActivity.WorkspaceDatabase(c,KILL_FIXTURE)){
                helper.persist(before,null,null,false);
                SQLiteDatabase sql=helper.getWritableDatabase();
                sql.beginTransaction();
                helper.persist(after,before,null,false,event);
                if(stage.equals("kill-after")){sql.setTransactionSuccessful();sql.endTransaction();}
                check(marker.edit().putString("phase",stage).commit(),"could not mark reached crash point");
                android.os.Process.killProcess(android.os.Process.myPid());
                Thread.sleep(10_000);
                throw new AssertionError("fixture process was not killed");
            }
        }
        boolean committed="verify-after".equals(stage);
        if(!committed&&!"verify-before".equals(stage))throw new AssertionError("unknown process death stage");
        check((committed?"kill-after":"kill-before").equals(marker.getString("phase","")),"did not reach crash point");
        try(MainActivity.WorkspaceDatabase helper=new MainActivity.WorkspaceDatabase(c,KILL_FIXTURE)){
            check((committed?after:before).equals(helper.row(1).getString("state")),"workspace did not respect commit boundary across process death");
            try(Cursor r=helper.getWritableDatabase().rawQuery("SELECT payload FROM email_backup_outbox WHERE id=?",new String[]{event.id})){
                check(r.moveToFirst()==committed&&(!committed||event.payload.equals(r.getString(0))),"outbox was not atomic across process death");
            }
        }finally{c.deleteDatabase(KILL_FIXTURE);marker.edit().clear().commit();}
    }
    private void checkUnexpectedVersion(MainActivity activity){
        String name="forge-future-fixture.sqlite";
        activity.deleteDatabase(name);
        try{
            try(SQLiteDatabase original=activity.openOrCreateDatabase(name,0,null)){original.execSQL("CREATE TABLE sentinel (value TEXT)");original.execSQL("INSERT INTO sentinel VALUES ('original')");original.setVersion(99);}
            try(MainActivity.WorkspaceDatabase helper=new MainActivity.WorkspaceDatabase(activity,name)){
                try{helper.getWritableDatabase();throw new AssertionError("future schema opened for writes");}catch(SQLiteException expected){ }
            }
            try(SQLiteDatabase original=activity.openOrCreateDatabase(name,0,null);Cursor c=original.rawQuery("SELECT value FROM sentinel",null)){
                check(original.getVersion()==99&&c.moveToFirst()&&"original".equals(c.getString(0)),"future schema was changed");
            }
        }finally{activity.deleteDatabase(name);}
    }

}
