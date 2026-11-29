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
    private String pendingExport;
    private final ExecutorService files = Executors.newSingleThreadExecutor();
    private static final int EXPORT=40, IMPORT=41, NOTIFICATIONS=42;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        current = new WeakReference<>(this);
        db = new WorkspaceDatabase(this,"forge.sqlite");
        EmailBackups.Config emailConfig=new EmailBackups.Config(this);
        if(emailConfig.ready())EmailBackupJob.schedule(this,true);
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
            super(context,name,null,1, damaged -> Log.w("Forge","Workspace storage integrity error; original files retained"));
            setWriteAheadLoggingEnabled(true);
        }
        @Override public void onCreate(SQLiteDatabase db){
            db.execSQL("CREATE TABLE workspace (id INTEGER PRIMARY KEY, state TEXT NOT NULL, modified INTEGER NOT NULL)");
        }
        @Override public void onUpgrade(SQLiteDatabase db,int oldV,int newV){
            throw new IllegalStateException("Unexpected workspace database schema");
        }
        synchronized JSONObject row(int id) throws Exception {
            SQLiteDatabase sql=getReadableDatabase();
            String[] args={Integer.toString(id)};
            // Read in chunks on one connection/transaction; a single large TEXT cell can
            // exceed Android's CursorWindow although the saved workspace is valid JSON.
            // On a read-only database Android cannot start this transaction; report a read
            // failure without risking replacement, rather than treating it as an empty DB.
            sql.beginTransactionNonExclusive();
            try {
                long size, modified;
                try(Cursor c=sql.rawQuery("SELECT length(CAST(state AS BLOB)),modified FROM workspace WHERE id=?",args)){
                    if(!c.moveToFirst())return new JSONObject().put("available",false);
                    size=c.getLong(0);modified=c.getLong(1);
                }
                if(size>64L*1024*1024)throw new IllegalStateException("Workspace exceeds the read limit");
                ByteArrayOutputStream bytes=new ByteArrayOutputStream((int)size);
                for(long offset=1;offset<=size;){
                    try(Cursor c=sql.rawQuery("SELECT substr(CAST(state AS BLOB),?,65536) FROM workspace WHERE id=?",new String[]{Long.toString(offset),args[0]})){
                        if(!c.moveToFirst())throw new IllegalStateException("Workspace row not found");
                        byte[] chunk=c.getBlob(0);
                        if(chunk.length!=Math.min(65536,size-offset+1))throw new IllegalStateException("Workspace read was incomplete");
                        bytes.write(chunk);offset+=chunk.length;
                    }
                }
                String raw=StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(bytes.toByteArray())).toString();
                return new JSONObject().put("available",true).put("state",raw).put("modified",modified);
            }finally{sql.endTransaction();}
        }
        private boolean rowEquals(SQLiteDatabase sql,int id,String expected){
            String key=Integer.toString(id);
            try(Cursor c=expected==null?sql.rawQuery("SELECT NOT EXISTS(SELECT 1 FROM workspace WHERE id=?)",new String[]{key}):
                    sql.rawQuery("SELECT EXISTS(SELECT 1 FROM workspace WHERE id=? AND state=?)",new String[]{key,expected})){
                return c.moveToFirst()&&c.getInt(0)==1;
            }
        }
        void persist(String json,String expectedCurrent,String expectedPrevious,boolean archive){
            persist(json,expectedCurrent,expectedPrevious,archive,null);
        }
        synchronized void persist(String json,String expectedCurrent,String expectedPrevious,boolean archive,EmailBackups.Event event){
            SQLiteDatabase sql=getWritableDatabase();sql.beginTransaction();
            try{
                if(!rowEquals(sql,1,expectedCurrent)||(expectedPrevious!=null&&!rowEquals(sql,2,expectedPrevious)))
                    throw new IllegalStateException("Saved data changed. Reopen Forge before trying again.");
                // Explicit restores preserve both original raw rows and timestamps before
                // any replacement. Any archive or write failure rolls back the entire swap.
                long now=System.currentTimeMillis();
                if(archive){
                    sql.execSQL("CREATE TABLE IF NOT EXISTS workspace_recovery (saved_at INTEGER NOT NULL, row_id INTEGER NOT NULL, state TEXT NOT NULL, modified INTEGER NOT NULL)");
                    sql.execSQL("INSERT INTO workspace_recovery SELECT ?,id,state,modified FROM workspace WHERE id IN (1,2)",new Object[]{now});
                }else if(expectedCurrent==null&&!rowEquals(sql,2,null)){
                    throw new IllegalStateException("A previous workspace is available. Restore it before saving.");
                }
                if(expectedCurrent!=null)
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
        private String workspace(int id){
            try{return db.row(id).toString();}
            catch(Exception e){return "{\"available\":false,\"error\":\"The saved workspace could not be read.\"}";}
        }
        @JavascriptInterface public String workspaceCurrent(){return workspace(1);}
        @JavascriptInterface public String saveState(String json,String expectedCurrent){
            return persistWorkspace(json,expectedCurrent,null,false);
        }
        private String persistWorkspace(String json,String expectedCurrent,String expectedPrevious,boolean archive){
            try{
                if(!supportedState(new JSONObject(json)))return "Unsupported workspace version.";
                db.persist(json,expectedCurrent,expectedPrevious,archive);return "ok";
            }catch(IllegalStateException e){return e.getMessage();}
            catch(Exception e){return "Workspace write failed. No restore was confirmed.";}
        }
        @JavascriptInterface public String commitWorkout(String json,String expectedCurrent,String sessionId,String snapshot){
            try{
                if(!supportedState(new JSONObject(json)))return "Unsupported workspace version.";
                EmailBackups.Config c=new EmailBackups.Config(MainActivity.this);
                EmailBackups.Event event=c.enabled?EmailBackups.Event.create(c,"session",sessionId,snapshot):null;
                db.persist(json,expectedCurrent,null,false,event);
                if(event!=null)EmailBackupJob.schedule(MainActivity.this,true);
                return "ok";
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
                EmailBackups.enqueue(db.getWritableDatabase(),EmailBackups.Event.create(config,kind,"",snapshot));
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
        @JavascriptInterface public String restorePrevious(String expectedPrevious,String json,String expectedCurrent){
            if(expectedPrevious==null)return "No previous workspace was selected.";
            return persistWorkspace(json,expectedCurrent,expectedPrevious,true);
        }
        @JavascriptInterface public String restoreBackup(String json,String expectedCurrent){
            return persistWorkspace(json,expectedCurrent,null,true);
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
        @JavascriptInterface public void exportBackup(String json,String filename){runOnUiThread(()->{
            pendingExport=json;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,filename);
            try{startActivityForResult(i,EXPORT);}catch(Exception e){message("No Android document picker available.");}
        });}
        @JavascriptInterface public void importBackup(){runOnUiThread(()->{
            Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
            try{startActivityForResult(i,IMPORT);}catch(Exception e){message("No Android document picker available.");}
        });}
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] grantResults){
        super.onRequestPermissionsResult(request,permissions,grantResults);
        if(request==NOTIFICATIONS){if(grantResults.length==0||grantResults[0]!=PackageManager.PERMISSION_GRANTED)message("Notifications are off. Countdown sound and vibration still work; reminders need notification permission.");callback("onNativePermissions","");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(result!=RESULT_OK||data==null||data.getData()==null){if(request==EXPORT)pendingExport=null;return;}
        final Uri uri=data.getData();
        if(request==EXPORT){
            final String json=pendingExport;pendingExport=null;if(json==null){message("Please export again; the pending file was cleared.");return;}
            files.execute(()->{try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){if(out==null)throw new Exception("Cannot open file");out.write(json.getBytes(StandardCharsets.UTF_8));out.flush();message("JSON backup saved.");}catch(Exception e){message("Backup failed: "+e.getMessage());}});
        }else if(request==IMPORT){
            files.execute(()->{try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                if(in==null)throw new Exception("Cannot open file");byte[] buffer=new byte[8192];int read,total=0;
                while((read=in.read(buffer))!=-1){total+=read;if(total>64*1024*1024)throw new Exception("Backup exceeds the 64 MB safety limit");out.write(buffer,0,read);}
                callback("onNativeImport",new String(out.toByteArray(),StandardCharsets.UTF_8));
            }catch(Exception e){message("Restore failed: "+e.getMessage());}});
        }
    }
}
