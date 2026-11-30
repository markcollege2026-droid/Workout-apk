package app.forge.workout;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.content.Intent;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ConsoleMessage;
import android.util.Log;
import android.widget.LinearLayout;
import org.json.JSONObject;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.lang.ref.WeakReference;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Offline assets + narrowly scoped native bridges. No remote page can be loaded. */
public class MainActivity extends Activity {
    private static WeakReference<MainActivity> current = new WeakReference<>(null);
    private WebView web;
    private WorkspaceDatabase db;
    private byte[] pendingExport;
    private final ExecutorService files = Executors.newSingleThreadExecutor();
    private static final int EXPORT=40, IMPORT=41, NOTIFICATIONS=42;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        current = new WeakReference<>(this);
        db = new WorkspaceDatabase(this,"forge.sqlite");
        EmailBackupJob.reconcile(this);
        TimerSignals.channels(this);
        getWindow().setStatusBarColor(0xff101114);
        getWindow().setNavigationBarColor(0xff15161b);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        LinearLayout container = new LinearLayout(this);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setBackgroundColor(0xff101114);
        container.setFitsSystemWindows(true);
        web = new WebView(this);
        web.setBackgroundColor(0xff101114);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(false);
        web.getSettings().setBlockNetworkLoads(true);
        web.getSettings().setSafeBrowsingEnabled(false);
        web.getSettings().setAllowFileAccess(true);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setCacheMode(android.webkit.WebSettings.LOAD_NO_CACHE);
        web.getSettings().setMediaPlaybackRequiresUserGesture(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !request.getUrl().toString().equals("file:///android_asset/www/index.html");
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !url.equals("file:///android_asset/www/index.html");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                Log.d("ForgeUI", message.message()+" @"+message.lineNumber()); return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Native");
        // WebView debugging exists only in a debuggable (development) build.
        boolean debuggable=(getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE)!=0;
        WebView.setWebContentsDebuggingEnabled(debuggable);
        container.addView(web,new LinearLayout.LayoutParams(-1,-1));
        setContentView(container);
        web.loadUrl("file:///android_asset/www/index.html");
    }
    static void callback(String name, String argument) {
        MainActivity a = current.get();
        if(a!=null && a.web!=null) a.runOnUiThread(()->a.web.evaluateJavascript("window."+name+"&&window."+name+"("+JSONObject.quote(argument)+");",null));
    }
    @Override protected void onResume() {
        super.onResume();
        if(web!=null) {web.onResume();web.post(()->{
            web.evaluateJavascript("window.onNativePermissions&&window.onNativePermissions();",null);
            callback("onNativeTimerState",new Bridge().timerState());
            callback("onNativeResume","");
        });}
    }
    @Override protected void onPause() {super.onPause();if(web!=null)web.onPause();}
    @Override protected void onDestroy() {
        if(current.get()==this)current.clear();
        if(web!=null){web.removeJavascriptInterface("Native");web.destroy();web=null;}
        files.shutdown();if(db!=null)db.close();super.onDestroy();
    }
    @Override public void onBackPressed() {
        if(web==null){moveTaskToBack(true);return;}
        web.evaluateJavascript("window.onNativeBack?window.onNativeBack():false",value->{if(!"true".equals(value))moveTaskToBack(true);});
    }
    private void message(String text) {callback("onNativeMessage",text);}

    static final class WorkspaceDatabase extends SQLiteOpenHelper {
        WorkspaceDatabase(Context context,String name){
            // Android's default corruption handler may delete the DB and its sidecars.
            // Report the error to the recovery UI instead; do not repair or delete here.
            super(context,name,null,2, damaged -> Log.w("Forge","Workspace storage integrity error; original files retained"));
            setWriteAheadLoggingEnabled(true);
        }
        @Override public void onCreate(SQLiteDatabase db){
            try(Cursor c=db.rawQuery("SELECT 1 FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' AND name<>'android_metadata' LIMIT 1",null)){
                if(c.moveToFirst())throw new IllegalStateException("Unexpected unversioned database");
            }
            db.execSQL("CREATE TABLE workspace (id INTEGER PRIMARY KEY, state TEXT NOT NULL, modified INTEGER NOT NULL)");
            EmailBackups.createTable(db);
        }
        @Override public void onUpgrade(SQLiteDatabase db,int oldV,int newV){
            if(oldV!=1||newV!=2||!table(db,"workspace"))throw new IllegalStateException("Unexpected workspace database schema");
            // A and the installed base both use user_version 1. Do not rewrite workspace
            // rows, timestamps, or archives. A creates its original outbox lazily.
            requireWorkspaceSchema(db);
            EmailBackups.upgradeFrom1(db);
        }
        private static void requireWorkspaceSchema(SQLiteDatabase sql){
            String[] names={"id","state","modified"}, types={"INTEGER","TEXT","INTEGER"};
            try(Cursor c=sql.rawQuery("PRAGMA table_info(workspace)",null)){
                for(int i=0;i<names.length;i++){
                    if(!c.moveToNext()||!names[i].equals(c.getString(1))||!types[i].equalsIgnoreCase(c.getString(2))||
                       c.getInt(3)!=(i==0?0:1)||c.getInt(5)!=(i==0?1:0))throw new IllegalStateException("Unexpected workspace schema");
                }
                if(c.moveToNext())throw new IllegalStateException("Unexpected workspace schema");
            }
        }
        private static void requireKnownRows(SQLiteDatabase sql){
            try(Cursor c=sql.rawQuery("SELECT 1 FROM workspace WHERE id NOT IN (1,2) LIMIT 1",null)){
                if(c.moveToFirst())throw new IllegalStateException("Unexpected workspace rows");
            }
        }
        private static boolean table(SQLiteDatabase db,String name){
            try(Cursor c=db.rawQuery("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",new String[]{name})){return c.moveToFirst();}
        }
        private static boolean hasRows(SQLiteDatabase db,String name){
            if(!table(db,name))return false;
            try(Cursor c=db.rawQuery("SELECT 1 FROM "+name+" LIMIT 1",null)){return c.moveToFirst();}
        }
        private static final class Raw {
            final byte[] bytes; final long modified;
            Raw(byte[] bytes,long modified){this.bytes=bytes;this.modified=modified;}
            String text() throws Exception {return StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(bytes)).toString();}
            String identity() throws Exception {
                return modified+":"+android.util.Base64.encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(bytes),android.util.Base64.NO_WRAP);
            }
        }
        // All callers hold a transaction. Never fetch a potentially large cell into CursorWindow.
        private Raw raw(SQLiteDatabase sql,String table,String key,long id){
            String[] args={Long.toString(id)};
            String where=" FROM "+table+" WHERE "+key+"=?";
            long size,modified;
            try(Cursor c=sql.rawQuery("SELECT length(CAST(state AS BLOB)),modified,typeof(modified)"+where,args)){
                if(!c.moveToFirst())return null;
                if(c.isNull(0)||!"integer".equals(c.getString(2)))throw new IllegalStateException("Unexpected workspace row");
                size=c.getLong(0);modified=c.getLong(1);
            }
            if(size<0||size>64L*1024*1024)throw new IllegalStateException("Workspace exceeds the read limit");
            ByteArrayOutputStream bytes=new ByteArrayOutputStream((int)size);
            for(long offset=1;offset<=size;){
                try(Cursor c=sql.rawQuery("SELECT substr(CAST(state AS BLOB),?,65536)"+where,new String[]{Long.toString(offset),args[0]})){
                    if(!c.moveToFirst())throw new IllegalStateException("Workspace row not found");
                    byte[] chunk=c.getBlob(0);
                    if(chunk==null||chunk.length!=Math.min(65536,size-offset+1))throw new IllegalStateException("Workspace read was incomplete");
                    bytes.write(chunk,0,chunk.length);offset+=chunk.length;
                }
            }
            return new Raw(bytes.toByteArray(),modified);
        }
        private JSONObject envelope(Raw row) throws Exception {
            JSONObject result=new JSONObject().put("available",row!=null);
            return row==null?result:result.put("state",row.text()).put("modified",row.modified);
        }
        private static String identity(Raw r) throws Exception{return r==null?"absent":r.identity();}
        private String revision(SQLiteDatabase sql,Raw current) throws Exception {
            return identity(current)+"/"+identity(raw(sql,"workspace","id",2));
        }
        private boolean evidence(SQLiteDatabase sql){
            return hasRows(sql,"workspace_recovery")||hasRows(sql,"workspace_archive");
        }
        synchronized JSONObject readWorkspace() throws Exception {return readWorkspace(getReadableDatabase());}
        JSONObject readWorkspace(SQLiteDatabase sql) throws Exception {
            if(sql.isReadOnly())throw new IllegalStateException("Workspace storage is read-only");
            sql.beginTransactionNonExclusive();
            try{
                requireWorkspaceSchema(sql);requireKnownRows(sql);
                Raw current=raw(sql,"workspace","id",1);
                String revision=revision(sql,current);
                boolean recovery=evidence(sql)||!rowEquals(sql,2,null);
                JSONObject result;
                try{result=envelope(current);}
                catch(java.nio.charset.CharacterCodingException e){
                    // SQLite bytes were read completely; only their UTF-8 decode failed.
                    // The fingerprint and archive use original bytes, never replacement text.
                    result=new JSONObject().put("available",true).put("invalidEncoding",true);
                }
                return result.put("revision",revision).put("recovery",recovery);
            }finally{sql.endTransaction();}
        }
        synchronized JSONObject row(int id) throws Exception {
            SQLiteDatabase sql=getReadableDatabase();sql.beginTransactionNonExclusive();
            try{return envelope(raw(sql,"workspace","id",id));}finally{sql.endTransaction();}
        }
        synchronized org.json.JSONArray archives() throws Exception {
            org.json.JSONArray result=new org.json.JSONArray();
            SQLiteDatabase sql=getReadableDatabase();sql.beginTransactionNonExclusive();
            try{
                for(String name:new String[]{"workspace_archive","workspace_recovery"}){
                    if(!table(sql,name))continue;
                    String operation=name.equals("workspace_archive")?"operation":"NULL";
                    try(Cursor c=sql.rawQuery("SELECT rowid,saved_at,row_id,modified,"+operation+" FROM "+name+" ORDER BY rowid DESC",null)){
                        while(c.moveToNext())result.put(new JSONObject().put("id",name+":"+c.getLong(0)).put("savedAt",c.getLong(1))
                            .put("row",c.getInt(2)).put("modified",c.getLong(3)).put("operation",c.isNull(4)?"legacy":c.getString(4)));
                    }
                }
                return result;
            }finally{sql.endTransaction();}
        }
        synchronized byte[] workspaceBytes(int id){
            SQLiteDatabase sql=getReadableDatabase();sql.beginTransactionNonExclusive();
            try{
                Raw r=raw(sql,"workspace","id",id);
                if(r==null)throw new IllegalStateException("Workspace row not found");
                return r.bytes;
            }finally{sql.endTransaction();}
        }
        synchronized byte[] archiveBytes(String id){
            if(id==null||!id.matches("workspace_(archive|recovery):[0-9]{1,19}"))throw new IllegalArgumentException("Invalid archive ID");
            String[] parts=id.split(":");SQLiteDatabase sql=getReadableDatabase();sql.beginTransactionNonExclusive();
            try{
                Raw r=raw(sql,parts[0],"rowid",Long.parseLong(parts[1]));
                if(r==null)throw new IllegalStateException("Archive not found");
                return r.bytes;
            }finally{sql.endTransaction();}
        }
        private void archive(SQLiteDatabase sql,long now){
            String operation=java.util.UUID.randomUUID().toString();
            sql.execSQL("CREATE TABLE IF NOT EXISTS workspace_archive (operation TEXT NOT NULL,saved_at INTEGER NOT NULL,row_id INTEGER NOT NULL,state BLOB NOT NULL,modified INTEGER NOT NULL,UNIQUE(operation,row_id))");
            sql.execSQL("INSERT INTO workspace_archive SELECT ?,?,id,CAST(state AS BLOB),modified FROM workspace WHERE id IN (1,2)",new Object[]{operation,now});
            try(Cursor c=sql.rawQuery("SELECT (SELECT count(*) FROM workspace_archive WHERE operation=? AND saved_at=?)=(SELECT count(*) FROM workspace WHERE id IN (1,2)) AND NOT EXISTS(SELECT 1 FROM workspace w WHERE w.id IN (1,2) AND NOT EXISTS(SELECT 1 FROM workspace_archive a WHERE a.operation=? AND a.saved_at=? AND a.row_id=w.id AND a.modified=w.modified AND typeof(a.state)='blob' AND a.state=CAST(w.state AS BLOB)))",new String[]{operation,Long.toString(now),operation,Long.toString(now)})){
                if(!c.moveToFirst()||c.getInt(0)!=1)throw new IllegalStateException("Safety archive verification failed. Nothing was replaced.");
            }
        }
        private boolean rowEquals(SQLiteDatabase sql,int id,String expected){
            String key=Integer.toString(id);
            try(Cursor c=expected==null?sql.rawQuery("SELECT NOT EXISTS(SELECT 1 FROM workspace WHERE id=?)",new String[]{key}):
                    sql.rawQuery("SELECT EXISTS(SELECT 1 FROM workspace WHERE id=? AND CAST(state AS BLOB)=CAST(? AS BLOB))",new String[]{key,expected})){
                return c.moveToFirst()&&c.getInt(0)==1;
            }
        }
        void persist(String json,String expectedCurrent,String expectedPrevious,boolean archive){
            persist(json,expectedCurrent,expectedPrevious,archive,null);
        }
        void persist(String json,String expectedCurrent,String expectedPrevious,boolean archive,EmailBackups.Event event){
            persist(json,expectedCurrent,expectedPrevious,archive,event,null);
        }
        synchronized void persist(String json,String expectedCurrent,String expectedPrevious,boolean archive,EmailBackups.Event event,String expectedRevision){
            SQLiteDatabase sql=getWritableDatabase();sql.beginTransaction();
            try{
                requireKnownRows(sql);
                if(((expectedRevision==null||expectedCurrent!=null)&&!rowEquals(sql,1,expectedCurrent))||
                   (expectedPrevious!=null&&!rowEquals(sql,2,expectedPrevious)))
                    throw new IllegalStateException("Saved data changed. Reopen Forge before trying again.");
                if(expectedRevision!=null){
                    try{
                        if(!expectedRevision.equals(revision(sql,raw(sql,"workspace","id",1))))throw new IllegalStateException();
                    }catch(Exception e){throw new IllegalStateException("Saved rows changed or could not be verified. Reopen the restore preview.");}
                }
                long now=System.currentTimeMillis();
                if(archive)archive(sql,now);
                else if(expectedCurrent==null&&(!rowEquals(sql,2,null)||evidence(sql)))
                    throw new IllegalStateException("Recovery material exists. Restore a workspace before saving.");
                if(!archive&&expectedCurrent!=null)
                    sql.execSQL("INSERT OR REPLACE INTO workspace(id,state,modified) SELECT 2,state,modified FROM workspace WHERE id=1");
                ContentValues v=new ContentValues();v.put("id",1);v.put("state",json);v.put("modified",now);
                if(sql.insertWithOnConflict("workspace",null,v,SQLiteDatabase.CONFLICT_REPLACE)!=1)
                    throw new IllegalStateException("The workspace was not written.");
                if(!rowEquals(sql,1,json))throw new IllegalStateException("The restored workspace could not be verified.");
                if(event!=null)EmailBackups.enqueue(sql,event);
                sql.setTransactionSuccessful();
            }finally{sql.endTransaction();}
        }
    }
    private boolean supportedState(JSONObject state){
        Object version=state.opt("version");return version instanceof Number&&((Number)version).doubleValue()==2;
    }
    public final class Bridge {
        // The bundled UI validates the workspace document before authorizing normal writes.
        // Merely returning raw bytes, including an empty row, does not authorize them.
        private boolean ordinaryWritesAllowed;
        private String inspectedRevision;
        private String workspace(int id){
            try{return db.row(id).toString();}
            catch(Exception e){return "{\"available\":false,\"error\":\"The saved workspace could not be read.\"}";}
        }
        @JavascriptInterface public String workspaceCurrent(){
            try{
                JSONObject result=db.readWorkspace();
                if(result.optBoolean("invalidEncoding")||(!result.getBoolean("available")&&result.getBoolean("recovery"))){
                    ordinaryWritesAllowed=false;inspectedRevision=null;
                }else inspectedRevision=result.getString("revision");
                return result.toString();
            }catch(Exception e){
                ordinaryWritesAllowed=false;inspectedRevision=null;
                return "{\"error\":\"The saved workspace could not be read safely.\"}";
            }
        }
        @JavascriptInterface public String authorizeWorkspace(String revision){
            if(revision==null||!revision.equals(inspectedRevision))return "Could not authorize workspace writes.";
            ordinaryWritesAllowed=true;inspectedRevision=null;
            return "ok";
        }
        @JavascriptInterface public String workspaceArchives(){
            try{return db.archives().toString();}catch(Exception e){return "null";}
        }
        @JavascriptInterface public void exportRawWorkspace(String which){
            if(!"current".equals(which)&&!"previous".equals(which))return;
            files.execute(()->{
                try{byte[] bytes=db.workspaceBytes("current".equals(which)?1:2);
                    runOnUiThread(()->beginExport(bytes,"forge-raw-"+which+".bin","application/octet-stream"));}
                catch(Exception e){runOnUiThread(()->message("The original row is absent or could not be exported safely."));}
            });
        }
        @JavascriptInterface public void exportWorkspaceArchive(String id){
            files.execute(()->{
                try{byte[] bytes=db.archiveBytes(id);runOnUiThread(()->beginExport(bytes,"forge-"+id.replace(':','-')+".bin","application/octet-stream"));}
                catch(Exception e){runOnUiThread(()->message("The archive could not be exported."));}
            });
        }
        @JavascriptInterface public String saveState(String json,String expectedCurrent){
            if(!ordinaryWritesAllowed)return "Workspace is locked for recovery.";
            return persistWorkspace(json,expectedCurrent,null,false,null);
        }
        private String persistWorkspace(String json,String expectedCurrent,String expectedPrevious,boolean archive,String revision){
            try{
                if(!supportedState(new JSONObject(json)))return "Unsupported workspace version.";
                if(archive&&revision==null)return "Reopen the restore preview.";
                db.persist(json,expectedCurrent,expectedPrevious,archive,null,revision);
                if(archive)ordinaryWritesAllowed=true;
                return "ok";
            }catch(IllegalStateException e){return e.getMessage();}
            catch(Exception e){return "Workspace write failed. No restore was confirmed.";}
        }
        @JavascriptInterface public boolean emailBackupEnabled(){return new EmailBackups.Config(MainActivity.this).enabled;}
        @JavascriptInterface public String commitWorkout(String json,String expectedCurrent,String sessionId,String snapshot){
            try{
                if(!ordinaryWritesAllowed)return "Workspace is locked for recovery.";
                if(!supportedState(new JSONObject(json)))return "Unsupported workspace version.";
                EmailBackups.Config c=new EmailBackups.Config(MainActivity.this);
                EmailBackups.Event event=c.enabled?EmailBackups.Event.create(c,"session",sessionId,snapshot):null;
                db.persist(json,expectedCurrent,null,false,event);
                if(event!=null)EmailBackupJob.schedule(MainActivity.this,true);
                return "ok";
            }catch(IllegalStateException e){
                if("Email event identity conflict. The original snapshot was retained.".equals(e.getMessage()))return "Email event identity conflict. Your workout was not committed and is still open.";
                return "The workout could not be saved. Your active workout is still open.";
            }catch(Exception e){return "The workout could not be saved. Your active workout is still open.";}
        }
        @JavascriptInterface public String emailBackupStatus(){
            try{return EmailBackups.status(db.getWritableDatabase(),new EmailBackups.Config(MainActivity.this)).toString();}
            catch(Exception e){return "{\"error\":\"Could not read the email backup queue.\"}";}
        }
        @JavascriptInterface public String configureEmailBackup(String json){
            try{
                EmailBackups.configure(MainActivity.this,json);
                if(new EmailBackups.Config(MainActivity.this).ready())EmailBackupJob.schedule(MainActivity.this,true);
                return "ok";
            }catch(IllegalArgumentException|IllegalStateException e){return e.getMessage();}
            catch(Exception e){return "Email backup settings were not saved.";}
        }
        @JavascriptInterface public String queueEmailBackup(String kind,String snapshot){
            if(!"test".equals(kind)&&!"manual".equals(kind))return "Unknown email action.";
            try{
                EmailBackups.Config config=new EmailBackups.Config(MainActivity.this);
                SQLiteDatabase sql=db.getWritableDatabase();sql.beginTransaction();
                try{EmailBackups.enqueue(sql,EmailBackups.Event.create(config,kind,"",snapshot));sql.setTransactionSuccessful();}finally{sql.endTransaction();}
                EmailBackupJob.schedule(MainActivity.this,true);return "ok";
            }catch(IllegalArgumentException e){return e.getMessage();}
            catch(Exception e){return "The email was not queued.";}
        }
        @JavascriptInterface public String retryEmailBackups(){
            try{
                EmailBackups.Config config=new EmailBackups.Config(MainActivity.this);
                if(!config.ready())return "Save the recipient, Apps Script URL and token first.";
                EmailBackups.retry(db.getWritableDatabase(),config);
                EmailBackupJob.schedule(MainActivity.this,true);return "ok";
            }catch(Exception e){return "Could not schedule a retry.";}
        }
        @JavascriptInterface public String retryPausedEmailBackups(){
            try{
                EmailBackups.Config config=new EmailBackups.Config(MainActivity.this);
                if(!config.ready())return "Save the recipient, Apps Script URL and token first.";
                if(EmailBackups.retryPaused(db.getWritableDatabase(),config)==0)return "No paused backups can be retried for this recipient and deployment.";
                EmailBackupJob.schedule(MainActivity.this,true);return "ok";
            }catch(Exception e){return "Could not schedule the paused backups.";}
        }
        @JavascriptInterface public String checkEmailBackups(){
            try{
                EmailBackups.Config config=new EmailBackups.Config(MainActivity.this);
                if(!config.ready())return "Save the recipient, Apps Script URL and token first.";
                EmailBackups.checkRelay(db.getWritableDatabase(),config);
                EmailBackupJob.schedule(MainActivity.this,true);return "ok";
            }catch(Exception e){return "Could not schedule the relay status check.";}
        }
        private boolean screenAwake;
        /** The WebView reports the desired state on every save; only changes touch the window. */
        @JavascriptInterface public void keepScreenAwake(boolean awake){runOnUiThread(()->{
            if(screenAwake==awake)return;
            screenAwake=awake;
            if(awake)getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });}
        /** type "rest" (default) or "work": the two countdowns keep separate native state. */
        @JavascriptInterface public void startTimer(long deadline,String kind,String next,boolean sound,boolean vibrate,String type){
            final String channel=RestTimerService.normalise(type);
            runOnUiThread(()->{
                Intent i=new Intent(MainActivity.this,RestTimerService.class).setAction(RestTimerService.START);
                i.putExtra("deadline",deadline).putExtra("kind",kind).putExtra("next",next).putExtra("sound",sound).putExtra("vibrate",vibrate).putExtra("type",channel);
                try {startForegroundService(i);}catch(Exception e){Log.e("Forge","Timer service",e);message("Could not start the background timer: "+e.getMessage());}
            });
        }
        @JavascriptInterface public String timerState(){
            try {
                android.content.SharedPreferences p=RestTimerService.prefs(MainActivity.this);JSONObject j=new JSONObject();
                j.put("deadline",p.getLong("timer_deadline",0));j.put("delivered",p.getLong("timer_delivered",0));j.put("cancelled",p.getLong("timer_cancelled",0));
                j.put("workDeadline",p.getLong("work_deadline",0));j.put("workDelivered",p.getLong("work_delivered",0));j.put("workCancelled",p.getLong("work_cancelled",0));
                j.put("activeType",RestTimerService.normalise(p.getString("timer_type",RestTimerService.TYPE_REST)));
                return j.toString();
            }catch(Exception e){return "{}";}
        }
        @JavascriptInterface public void cancelTimer(String type){final String channel=RestTimerService.normalise(type);runOnUiThread(()->RestTimerService.cancel(MainActivity.this,false,channel));}
        @JavascriptInterface public String previousState(){return workspace(2);}
        @JavascriptInterface public String restorePrevious(String expectedPrevious,String json,String expectedCurrent,String revision){
            if(expectedPrevious==null)return "No previous workspace was selected.";
            return persistWorkspace(json,expectedCurrent,expectedPrevious,true,revision);
        }
        @JavascriptInterface public String restoreBackup(String json,String expectedCurrent,String revision){
            return persistWorkspace(json,expectedCurrent,null,true,revision);
        }
        @JavascriptInterface public void testAlert(boolean sound,boolean vibrate){runOnUiThread(()->TimerSignals.cue(MainActivity.this,sound,vibrate));}
        @JavascriptInterface public String permissions(){
            try {
                JSONObject j=new JSONObject();j.put("native",true);
                j.put("notifications",Build.VERSION.SDK_INT<33||checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED);
                AlarmManager alarms=(AlarmManager)getSystemService(ALARM_SERVICE);
                j.put("exact",Build.VERSION.SDK_INT<31||alarms.canScheduleExactAlarms());return j.toString();
            }catch(Exception e){return "{}";}
        }
        @JavascriptInterface public void requestNotifications(){runOnUiThread(()->{
            if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
                if(getPreferences(MODE_PRIVATE).getBoolean("notificationAsked",false)&&!shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)){
                    Intent i=new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName());startActivity(i);
                }else{getPreferences(MODE_PRIVATE).edit().putBoolean("notificationAsked",true).apply();requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},NOTIFICATIONS);}
            }else startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()));
        });}
        @JavascriptInterface public void requestExactAlarms(){runOnUiThread(()->{
            if(Build.VERSION.SDK_INT>=31){try{startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).setData(Uri.parse("package:"+getPackageName())));}catch(Exception e){message("Open Android Settings → Apps → Forge → Alarms & reminders.");}}
            else message("Exact alarms are already available on this Android version.");
        });}
        @JavascriptInterface public void setReminders(String json){
            getSharedPreferences("forge_native",MODE_PRIVATE).edit().putString("reminders",json).apply();ReminderReceiver.schedule(MainActivity.this);
        }
        @JavascriptInterface public void exportBackup(String json,String filename){runOnUiThread(()->beginExport(json.getBytes(StandardCharsets.UTF_8),filename,"application/json"));}
        @JavascriptInterface public void importBackup(){runOnUiThread(()->{
            Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
            try{startActivityForResult(i,IMPORT);}catch(Exception e){message("No Android document picker available.");}
        });}
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] grantResults){
        super.onRequestPermissionsResult(request,permissions,grantResults);
        if(request==NOTIFICATIONS){if(grantResults.length==0||grantResults[0]!=PackageManager.PERMISSION_GRANTED)message("Notifications are off. Countdown sound and vibration still work; reminders need notification permission.");callback("onNativePermissions","");}
    }
    private void beginExport(byte[] bytes,String filename,String type){
        if(pendingExport!=null){message("Finish the current export first.");return;}
        pendingExport=bytes;
        Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE,filename);
        try{startActivityForResult(i,EXPORT);}catch(Exception e){pendingExport=null;message("No file picker is available.");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(result!=RESULT_OK||data==null||data.getData()==null){if(request==EXPORT)pendingExport=null;return;}
        final Uri uri=data.getData();
        if(request==EXPORT){
            final byte[] bytes=pendingExport;pendingExport=null;if(bytes==null){message("Please export again; the pending file was cleared.");return;}
            files.execute(()->{try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){if(out==null)throw new Exception("Cannot open file");out.write(bytes);out.flush();message("Backup saved.");}catch(Exception e){message("Backup failed: "+e.getMessage());}});
        }else if(request==IMPORT){
            files.execute(()->{try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                if(in==null)throw new Exception("Cannot open file");byte[] buffer=new byte[8192];int read,total=0;
                while((read=in.read(buffer))!=-1){total+=read;if(total>64*1024*1024)throw new Exception("Backup exceeds the 64 MB safety limit");out.write(buffer,0,read);}
                String text=StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(out.toByteArray())).toString();
                if(total>EmailBackups.MAX_BYTES&&targetDocument(text))throw new Exception("Target backup exceeds the 240,000 UTF-8 byte limit");
                callback("onNativeImport",text);
            }catch(Exception e){message("Restore failed: "+e.getMessage());}});
        }
    }
    private static boolean targetDocument(String text){
        try(android.util.JsonReader reader=new android.util.JsonReader(new java.io.StringReader(text))){
            reader.beginObject();
            while(reader.hasNext()){
                if("format".equals(reader.nextName())&&reader.peek()==android.util.JsonToken.STRING){
                    if("forge-targets".equals(reader.nextString()))return true;
                }else reader.skipValue();
            }
        }catch(Exception e){ /* The WebView will reject invalid JSON without replacing anything. */ }
        return false;
    }

}
