package app.forge.workout;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;

public final class EmailBackupJob extends JobService {
    private static final int NOW=51290, PERIODIC=51291;
    private static final ExecutorService WORKER=Executors.newSingleThreadExecutor();
    private volatile AtomicBoolean active;
    static void schedule(Context c,boolean kick){
        try{
            JobScheduler sched=c.getSystemService(JobScheduler.class);
            ComponentName job=new ComponentName(c,EmailBackupJob.class);
            if(sched.getPendingJob(PERIODIC)==null)sched.schedule(new JobInfo.Builder(PERIODIC,job).setPersisted(true)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(15*60*1000L).build());
            if(kick&&sched.getPendingJob(NOW)==null)sched.schedule(new JobInfo.Builder(NOW,job).setPersisted(true)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setBackoffCriteria(30_000,JobInfo.BACKOFF_POLICY_EXPONENTIAL).build());
        }catch(RuntimeException ignored){/* The outbox stays on disk. Opening Settings or retrying can reschedule it. */}
    }
    @Override public boolean onStartJob(JobParameters params){
        AtomicBoolean stopped=new AtomicBoolean(false);
        // Android may start the one-off and periodic job together. The single executor ensures
        // they never read/send the same pending row concurrently.
        if(params.getJobId()==NOW)active=stopped;
        WORKER.execute(()->{
            boolean retry=false;
            try(MainActivity.WorkspaceDatabase helper=new MainActivity.WorkspaceDatabase(this,"forge.sqlite")){
                EmailBackups.Config config=new EmailBackups.Config(this);
                if(config.ready()&&!stopped.get()){
                    SQLiteDatabase db=helper.getWritableDatabase();
                    for(int i=0;i<5&&!stopped.get();i++){
                        config=new EmailBackups.Config(this);
                        if(!config.ready())break;
                        EmailBackups.Event event=EmailBackups.next(db,config,System.currentTimeMillis());
                        if(event==null)break;
                        String error=deliver(event,config.token);
                        long now=System.currentTimeMillis();
                        if(error==null)EmailBackups.delivered(db,event,now);
                        else{EmailBackups.retryLater(db,event,error,now);retry=true;break;}
                        if(i==4)retry=true;
                    }
                }
            }catch(Exception e){retry=true;}
            if(!stopped.get())jobFinished(params,retry&&params.getJobId()==NOW);
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        AtomicBoolean token=active;
        if(params.getJobId()==NOW&&token!=null)token.set(true);
        return params.getJobId()==NOW;
    }
    private static HttpsURLConnection open(URL url) throws Exception {
        HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(15_000);c.setReadTimeout(15_000);c.setUseCaches(false);
        return c;
    }
    static boolean allowedResponse(URL url){
        return "https".equals(url.getProtocol())&&"script.googleusercontent.com".equals(url.getHost())
                &&url.getUserInfo()==null&&url.getPort()==-1&&"/macros/echo".equals(url.getPath());
    }
    /** Returns an allowlisted status code (never logs a URL, credential, or response body). */
    private static String deliver(EmailBackups.Event event,String token){
        HttpsURLConnection request=null, response=null;
        try{
            if(!event.url.matches(EmailBackups.ENDPOINT))return "invalid_endpoint";
            JSONObject body=new JSONObject().put("id",event.id).put("kind",event.kind).put("recipient",event.email).put("token",token);
            if(!"test".equals(event.kind))body.put("backup",new JSONObject(event.payload));
            byte[] data=body.toString().getBytes(StandardCharsets.UTF_8);
            request=open(new URL(event.url));request.setRequestMethod("POST");request.setDoOutput(true);
            request.setRequestProperty("Content-Type","application/json; charset=utf-8");request.setFixedLengthStreamingMode(data.length);
            try(OutputStream out=request.getOutputStream()){out.write(data);}
            int code=request.getResponseCode();response=request;
            if(code==302||code==303){
                URL redirect=new URL(request.getURL(),request.getHeaderField("Location"));
                if(!allowedResponse(redirect))return "unexpected_redirect";
                // Apps Script ContentService returns its result from Google's separate origin.
                // Only GET the response; never forward the token or backup to a redirect.
                response=open(redirect);code=response.getResponseCode();
            }
            if(code!=200)return "http_"+code;
            try(InputStream in=response.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
                byte[] buf=new byte[1024];
                for(int n;(n=in.read(buf))!=-1;){if(bytes.size()+n>8192)return "invalid_response";bytes.write(buf,0,n);}
                JSONObject answer=new JSONObject(new String(bytes.toByteArray(),StandardCharsets.UTF_8));
                if(answer.optBoolean("ok",false)&&event.id.equals(answer.optString("id")))return null;
                String error=answer.optString("error");
                switch(error){case "unauthorized":case "bad_request":case "bad_recipient":case "quota":case "busy":case "mail_failed":return error;default:return "invalid_response";}
            }
        }catch(Exception e){return "connection_or_response_error";}
        finally{if(response!=null&&response!=request)response.disconnect();if(request!=null)request.disconnect();}
    }
}
