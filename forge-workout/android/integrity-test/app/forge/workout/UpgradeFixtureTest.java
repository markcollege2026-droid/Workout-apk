package app.forge.workout;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;

/** Test-only fixture writer: installed only by the emulator CI script. */
public final class UpgradeFixtureTest extends Instrumentation {
    private static final String NAME="forge.sqlite";
    private static final String PAYLOAD="{\"format\":\"forge-targets\",\"version\":1,\"createdAt\":123,\"targets\":[]}";
    private static final String URL="https://script.google.com/macros/s/fixture-only/exec";
    private String stage;
    @Override public void onCreate(Bundle args){super.onCreate(args);stage=args.getString("stage","");start();}
    @Override public void onStart(){
        Bundle out=new Bundle();
        try{
            Context c=getTargetContext();
            if("prepare-base".equals(stage)){
                if(c.getDatabasePath(NAME).exists())throw new AssertionError("only prepare a fresh emulator install");
                prepare(c,NAME,false);
            }else if("prepare-a".equals(stage)){
                try(SQLiteDatabase db=c.openOrCreateDatabase(NAME,0,null)){
                    verify(c,NAME,db,false);
                    addOutbox(db);
                }
            }else if("verify-a-to-current".equals(stage)){
                // Open the final APK's real helper without referencing it when running against old APKs.
                java.lang.reflect.Constructor<?> ctor=Class.forName("app.forge.workout.MainActivity$WorkspaceDatabase").getDeclaredConstructor(Context.class,String.class);
                ctor.setAccessible(true);
                try(android.database.sqlite.SQLiteOpenHelper helper=(android.database.sqlite.SQLiteOpenHelper)ctor.newInstance(c,NAME)){
                    SQLiteDatabase db=helper.getWritableDatabase();
                    if(db.getVersion()!=2)throw new AssertionError("signed upgrade did not run migration");
                    verify(c,NAME,db,true);
                }
            }else throw new AssertionError("unknown fixture stage");
            out.putString("stream","\nFORGE_UPGRADE_PASS: "+stage+"\n");finish(Activity.RESULT_OK,out);
        }catch(Throwable e){out.putString("stream","\nFORGE_UPGRADE_FAIL: "+android.util.Log.getStackTraceString(e));finish(Activity.RESULT_CANCELED,out);}
    }
    static void prepare(Context c,String name,boolean withOutbox){
        try(SQLiteDatabase db=c.openOrCreateDatabase(name,0,null)){
            db.execSQL("CREATE TABLE workspace (id INTEGER PRIMARY KEY,state TEXT NOT NULL,modified INTEGER NOT NULL)");
            db.execSQL("INSERT INTO workspace VALUES (1,'{\"version\":1,\"fixture\":true}',101),(2,'previous',202)");
            if(withOutbox)addOutbox(db);
            db.setVersion(1);
        }
    }
    private static void addOutbox(SQLiteDatabase db){
        db.execSQL("CREATE TABLE workspace_recovery (saved_at INTEGER NOT NULL,row_id INTEGER NOT NULL,state TEXT NOT NULL,modified INTEGER NOT NULL)");
        db.execSQL("INSERT INTO workspace_recovery VALUES (301,1,'original archive',100)");
        db.execSQL("CREATE TABLE email_backup_outbox (id TEXT PRIMARY KEY NOT NULL,kind TEXT NOT NULL,payload TEXT,email TEXT NOT NULL,url TEXT NOT NULL,queued_at INTEGER NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,not_before INTEGER NOT NULL DEFAULT 0,error TEXT,delivered_at INTEGER)");
        db.execSQL("INSERT INTO email_backup_outbox VALUES ('session-legacy','session',?,'fixture@example.com',?,401,2,999,'quota',NULL),('test-legacy','test',NULL,'fixture@example.com',?,400,0,0,NULL,450)",new Object[]{PAYLOAD,URL,URL});
    }
    static void verify(Context c,String name,SQLiteDatabase db,boolean withOutbox){
        try(Cursor row=db.rawQuery("SELECT state,modified FROM workspace ORDER BY id",null)){
            if(!row.moveToNext()||!"{\"version\":1,\"fixture\":true}".equals(row.getString(0))||row.getLong(1)!=101||
               !row.moveToNext()||!"previous".equals(row.getString(0))||row.getLong(1)!=202)throw new AssertionError("workspace bytes or timestamps changed");
        }
        if(!withOutbox)return;
        try(Cursor row=db.rawQuery("SELECT state,saved_at,modified FROM workspace_recovery",null)){
            if(!row.moveToFirst()||!"original archive".equals(row.getString(0))||row.getLong(1)!=301||row.getLong(2)!=100)throw new AssertionError("legacy archive changed");
        }
        try(Cursor row=db.rawQuery("SELECT id,payload,queued_at,attempts,not_before,error,delivered_at,digest,url,email FROM email_backup_outbox ORDER BY id",null)){
            String digest="";
            try{
                byte[] bytes=java.security.MessageDigest.getInstance("SHA-256").digest(PAYLOAD.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                StringBuilder hash=new StringBuilder();for(byte b:bytes)hash.append(String.format(java.util.Locale.ROOT,"%02x",b&255));digest=hash.toString();
            }catch(Exception e){throw new AssertionError(e);}
            if(!row.moveToNext()||!"session-legacy".equals(row.getString(0))||!PAYLOAD.equals(row.getString(1))||row.getLong(2)!=401||row.getInt(3)!=2||row.getLong(4)!=999||
               !"quota".equals(row.getString(5))||!row.isNull(6)||!digest.equals(row.getString(7))||!URL.equals(row.getString(8))||!"fixture@example.com".equals(row.getString(9)))throw new AssertionError("pending A snapshot changed");
            if(!row.moveToNext()||!"test-legacy".equals(row.getString(0))||!row.isNull(1)||row.getLong(6)!=450||!row.isNull(7))throw new AssertionError("old acknowledgement tombstone changed");
        }
    }
}
