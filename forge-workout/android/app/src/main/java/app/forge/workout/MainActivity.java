package app.forge.workout;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.content.Intent;
import android.content.pm.PackageManager;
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
    private ForgeDatabase db;
    private volatile boolean stateWriteLocked = false;
    private String pendingExport;
    private final ExecutorService files = Executors.newSingleThreadExecutor();
    private final ExecutorService network = Executors.newSingleThreadExecutor();
    private static final int EXPORT=40, IMPORT=41, NOTIFICATIONS=42, IMPORT_TARGET=43;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        current = new WeakReference<>(this);
        db = ForgeDatabase.get(this);
        EmailBackupJobService.reconcileOnBoot(getApplicationContext());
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
        if(db!=null && db.pendingEmailBackupCount()>0 && EmailBackupSender.isOnline(this)){
            EmailBackupJobService.schedulePending(getApplicationContext());
            triggerBackgroundEmailDrain(false);
        }
        if(web!=null) {web.onResume();web.post(()->{
            web.evaluateJavascript("window.onNativePermissions&&window.onNativePermissions();",null);
            callback("onNativeTimerState",new Bridge().timerState());
            callback("onNativeEmailBackupStatus",db.getEmailBackupStatusJson().toString());
            callback("onNativeResume","");
        });}
    }
    @Override protected void onPause() {super.onPause();if(web!=null)web.onPause();}
    @Override protected void onDestroy() {
        if(current.get()==this)current.clear();
        if(web!=null){web.removeJavascriptInterface("Native");web.destroy();web=null;}
        files.shutdown();network.shutdown();super.onDestroy();
    }
    private void triggerBackgroundEmailDrain(final boolean notifyResult){
        final android.content.Context appCtx=getApplicationContext();
        network.execute(()->{
            EmailBackupSender.DeliveryResult res=EmailBackupSender.drainQueue(appCtx);
            callback("onNativeEmailBackupStatus",ForgeDatabase.get(appCtx).getEmailBackupStatusJson().toString());
            if(notifyResult){
                message(res.ok?"Queued email backup(s) delivered.":"Email backup retry failed: "+res.message);
            }
        });
    }
    @Override public void onBackPressed() {
        if(web==null){moveTaskToBack(true);return;}
        web.evaluateJavascript("window.onNativeBack?window.onNativeBack():false",value->{if(!"true".equals(value))moveTaskToBack(true);});
    }
    private void message(String text) {callback("onNativeMessage",text);}

    /** Workspace schema versions this build can persist: 1 (legacy) and 2 (recommendation decisions). */
    private static final int MIN_STATE_VERSION=1, MAX_STATE_VERSION=2;
    private static boolean supportedState(JSONObject state){
        int version=state.optInt("version");
        return version>=MIN_STATE_VERSION&&version<=MAX_STATE_VERSION;
    }
    public final class Bridge {
        @JavascriptInterface public String loadState(){
            try{return db.loadCurrent();}
            catch(Exception e){
                stateWriteLocked=true;
                Log.e("Forge","SQLite load",e);
                try{return new JSONObject().put("storageError",true).put("nativeError",String.valueOf(e.getMessage())).toString();}
                catch(Exception ignored){return "{\"storageError\":true}";}
            }
        }
        @JavascriptInterface public void setWriteLock(boolean locked){stateWriteLocked=locked;}
        @JavascriptInterface public String saveState(String json){
            if(stateWriteLocked)return "Storage is write-locked until workspace recovery completes";
            // Legacy version 1 workspaces are still stored as-is; the WebView migrates them.
            try {JSONObject check=new JSONObject(json);if(!supportedState(check))return "Unsupported state";db.saveWorkspace(json,true);return "ok";}
            catch(Exception e){Log.e("Forge","SQLite save",e);return "SQLite error: "+e.getMessage();}
        }
        @JavascriptInterface public String quarantineCurrent(String reason){
            return db.quarantineCurrent(reason)?"ok":"Quarantine failed";
        }
        @JavascriptInterface public String quarantineState(){
            return db.latestQuarantineInfo().toString();
        }
        /** Atomically quarantines an unreadable row 1 (leaving row 2 untouched) and persists validated recovery state. */
        @JavascriptInterface public String replaceLockedState(String json,String reason){
            try{
                JSONObject check=new JSONObject(json);
                if(!supportedState(check))return "Unsupported state";
                if(!db.restorePrevious(json,true,reason))return "Could not persist recovered workspace.";
                stateWriteLocked=false;
                return "ok";
            }catch(Exception e){Log.e("Forge","Replace locked workspace",e);return "Recovery save failed: "+e.getMessage();}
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
        /** Inspect the previous workspace (SQLite row 2) without changing anything. */
        @JavascriptInterface public String previousState(){
            try{
                String[] row=db.loadPrevious();JSONObject j=new JSONObject();
                if(row==null){j.put("available",false);return j.toString();}
                j.put("available",true);j.put("modified",Long.parseLong(row[1]));j.put("state",row[0]);return j.toString();
            }catch(Exception e){Log.e("Forge","Previous workspace",e);try{return new JSONObject().put("available",false).put("error",String.valueOf(e.getMessage())).toString();}catch(Exception ignored){return "{\"available\":false}";}}
        }
        /** Restore it in one transaction, after the WebView validated the JSON. */
        @JavascriptInterface public String restorePrevious(String json){
            try{
                JSONObject check=new JSONObject(json);
                if(!supportedState(check))return "Unsupported state";
                if(!db.restorePrevious(json,stateWriteLocked,"before-restore-previous"))return "The previous workspace could not be restored.";
                stateWriteLocked=false;
                return "ok";
            }catch(Exception e){Log.e("Forge","Restore previous",e);return "Restore failed: "+e.getMessage();}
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
        @JavascriptInterface public void importTargetBackup(){runOnUiThread(()->{
            Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
            try{startActivityForResult(i,IMPORT_TARGET);}catch(Exception e){message("No Android document picker available.");}
        });}
        @JavascriptInterface public String getEmailBackupStatus(){
            try{return db.getEmailBackupStatusJson().toString();}catch(Exception e){return "{}";}
        }
        @JavascriptInterface public String saveEmailBackupConfig(String json){
            try{
                JSONObject cfg=new JSONObject(json);
                boolean enabled=cfg.optBoolean("enabled",false);
                String recipient=cfg.optString("recipient","").trim();
                String endpointUrl=cfg.optString("endpointUrl","").trim();
                String token=cfg.optString("sharedToken","");
                boolean keepExisting=cfg.optBoolean("keepExistingToken",true);
                boolean includeHistory=cfg.optBoolean("includeHistory",false);
                if(!endpointUrl.isEmpty()&&!EmailBackupSender.isValidHttpsUrl(endpointUrl)){
                    return "Apps Script Web App URL must start with https://";
                }
                db.saveEmailBackupConfig(enabled,recipient,endpointUrl,token,keepExisting,includeHistory);
                if(enabled&&db.pendingEmailBackupCount()>0){
                    EmailBackupJobService.schedulePending(getApplicationContext());
                    triggerBackgroundEmailDrain(false);
                }
                return "ok";
            }catch(Exception e){return "Could not save email settings: "+e.getMessage();}
        }
        @JavascriptInterface public String enqueueEmailBackup(String idempotencyKey,String filename,String payloadJson){
            try{
                boolean added=db.enqueueEmailBackup(idempotencyKey,filename,payloadJson);
                if(added){
                    EmailBackupJobService.schedulePending(getApplicationContext());
                    triggerBackgroundEmailDrain(false);
                }
                return added?"queued":"duplicate";
            }catch(Exception e){
                Log.w("ForgeBackup","Queue email backup failed: "+e.getMessage());
                return "error: "+e.getMessage();
            }
        }
        @JavascriptInterface public void retryEmailBackups(){
            EmailBackupJobService.schedulePending(getApplicationContext());
            triggerBackgroundEmailDrain(true);
        }
        @JavascriptInterface public void sendTestEmailBackup(final String filename,final String payloadJson){
            final android.content.Context appCtx=getApplicationContext();
            network.execute(()->{
                EmailBackupSender.DeliveryResult res=EmailBackupSender.sendImmediate(appCtx,"test",filename,payloadJson);
                callback("onNativeEmailBackupStatus",ForgeDatabase.get(appCtx).getEmailBackupStatusJson().toString());
                message(res.ok?"Test email sent. Check your Gmail inbox.":"Test email failed: "+res.message);
            });
        }
        @JavascriptInterface public void sendEmailBackupNow(final String filename,final String payloadJson){
            final android.content.Context appCtx=getApplicationContext();
            network.execute(()->{
                EmailBackupSender.DeliveryResult res=EmailBackupSender.sendImmediate(appCtx,"backup",filename,payloadJson);
                if(res.ok&&ForgeDatabase.get(appCtx).pendingEmailBackupCount()>0){
                    EmailBackupSender.drainQueue(appCtx);
                }
                callback("onNativeEmailBackupStatus",ForgeDatabase.get(appCtx).getEmailBackupStatusJson().toString());
                message(res.ok?"Target backup emailed to your inbox.":"Email backup failed: "+res.message);
            });
        }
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
        }else if(request==IMPORT||request==IMPORT_TARGET){
            final String cbName=request==IMPORT_TARGET?"onNativeTargetBackupImport":"onNativeImport";
            files.execute(()->{try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                if(in==null)throw new Exception("Cannot open file");byte[] buffer=new byte[8192];int read,total=0;
                while((read=in.read(buffer))!=-1){total+=read;if(total>64*1024*1024)throw new Exception("Backup exceeds the 64 MB safety limit");out.write(buffer,0,read);}
                callback(cbName,new String(out.toByteArray(),StandardCharsets.UTF_8));
            }catch(Exception e){message("Restore failed: "+e.getMessage());}});
        }
    }
}
