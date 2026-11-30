package app.forge.workout;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.util.JsonReader;
import android.util.JsonToken;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.StringReader;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;

public final class EmailBackupJob extends JobService {
    static final int NOW=51290, PERIODIC=51291;
    private static final ExecutorService WORKER=Executors.newSingleThreadExecutor();
    private final Map<JobParameters,AtomicBoolean> active=new ConcurrentHashMap<>();
    interface Submitter { boolean ensure(int jobId); }
    static boolean ensureJobs(boolean kick,Submitter submitter){
        boolean periodic=submitter.ensure(PERIODIC);
        boolean immediate=!kick||submitter.ensure(NOW);
        return periodic&&immediate;
    }
    static boolean schedule(Context c,boolean kick){
        boolean ok=false;
        try{
            JobScheduler sched=c.getSystemService(JobScheduler.class);
            ComponentName job=new ComponentName(c,EmailBackupJob.class);
            ok=ensureJobs(kick,id->{
                if(sched.getPendingJob(id)!=null)return true;
                JobInfo.Builder info=new JobInfo.Builder(id,job).setPersisted(true).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY);
                if(id==PERIODIC)info.setPeriodic(15*60*1000L);
                else info.setBackoffCriteria(30_000,JobInfo.BACKOFF_POLICY_EXPONENTIAL);
                return sched.schedule(info.build())==JobScheduler.RESULT_SUCCESS;
            });
        }catch(RuntimeException ignored){/* An already committed workout stays committed. */}
        try{EmailBackups.prefs(c).edit().putBoolean("scheduleRefused",!ok).apply();}catch(RuntimeException ignored){ }
        return ok;
    }
    static void reconcile(Context c){
        if(new EmailBackups.Config(c).ready())schedule(c,true);
    }
    @Override public boolean onStartJob(JobParameters params){
        AtomicBoolean stopped=new AtomicBoolean(false);
        // The periodic and immediate job may overlap. Each has its own stop signal,
        // but only one worker can select or deliver events at a time.
        active.put(params,stopped);
        WORKER.execute(()->{
            boolean retry=false;
            try(MainActivity.WorkspaceDatabase helper=new MainActivity.WorkspaceDatabase(this,"forge.sqlite")){
                if(!stopped.get()&&new EmailBackups.Config(this).ready()){
                    SQLiteDatabase db=helper.getWritableDatabase();
                    for(int i=0;i<8&&!stopped.get();i++){
                        EmailBackups.Config config=new EmailBackups.Config(this);
                        if(!config.ready())break;
                        EmailBackups.Event event=EmailBackups.next(db,config,System.currentTimeMillis());
                        if(event==null)break;
                        if(stopped.get())break;
                        String error=deliver(event,config.token,EmailBackupJob::exchange);
                        long now=System.currentTimeMillis();
                        if(error==null)EmailBackups.delivered(db,event,now);
                        else EmailBackups.retryLater(db,event,error,now);
                        if(i==7)retry=true;
                    }
                }
            }catch(Exception e){retry=true;}
            final boolean runAgain=retry&&params.getJobId()==NOW;
            new android.os.Handler(getMainLooper()).post(()->{
                if(active.remove(params,stopped)&&!stopped.get())jobFinished(params,runAgain);
            });
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        AtomicBoolean token=active.remove(params);
        if(token!=null)token.set(true);
        // Android may deliver a fresh JobParameters object for the stop callback.
        // Only one active run per job ID can exist.
        for(Map.Entry<JobParameters,AtomicBoolean> run:active.entrySet())if(run.getKey().getJobId()==params.getJobId()){
            run.getValue().set(true);active.remove(run.getKey(),run.getValue());
        }
        return params.getJobId()==NOW;
    }
    static boolean allowedResponse(URL url){
        return "https".equals(url.getProtocol())&&"script.googleusercontent.com".equals(url.getHost())
                &&url.getUserInfo()==null&&url.getPort()==-1&&url.getRef()==null&&"/macros/echo".equals(url.getPath());
    }
    interface Transport { Reply call(URL url,String method,byte[] body) throws Exception; }
    static final class Reply {
        final int code;final String location,text;
        Reply(int code,String location,String text){this.code=code;this.location=location;this.text=text;}
    }
    private static Reply exchange(URL url,String method,byte[] body) throws Exception {
        HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
        try{
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(15_000);c.setReadTimeout(15_000);c.setUseCaches(false);
            c.setRequestMethod(method);
            if(body!=null){
                c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json; charset=utf-8");c.setFixedLengthStreamingMode(body.length);
                try(OutputStream out=c.getOutputStream()){out.write(body);}
            }
            int code=c.getResponseCode();
            if(code!=200||!"GET".equals(method))return new Reply(code,c.getHeaderField("Location"),null);
            try(InputStream in=c.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
                byte[] buf=new byte[1024];
                for(int n;(n=in.read(buf))!=-1;){if(bytes.size()+n>8192)return new Reply(code,null,null);bytes.write(buf,0,n);}
                try{return new Reply(code,null,StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes.toByteArray())).toString());}
                catch(java.nio.charset.CharacterCodingException e){return new Reply(code,null,null);}
            }
        }finally{c.disconnect();}
    }
    /** Return bounded public status codes. Never log URLs, credential, payload or reply. */
    static String deliver(EmailBackups.Event event,String token,Transport transport){
        try{
            if(!event.url.matches(EmailBackups.ENDPOINT))return "invalid_endpoint";
            if(event.digest==null||(!event.statusOnly&&(event.payload==null||!event.digest.equals(EmailBackups.digest(event.payload)))))return "invalid_snapshot";
            JSONObject body=new JSONObject().put("protocol",2).put("action",event.statusOnly?"status":"deliver")
                .put("id",event.id).put("kind",event.kind).put("recipient",event.email).put("digest",event.digest).put("token",token);
            if(!event.statusOnly)body.put("snapshot",event.payload);
            Reply first=transport.call(new URL(event.url),"POST",body.toString().getBytes(StandardCharsets.UTF_8));
            if(first.code!=302&&first.code!=303)return first.code>=300&&first.code<400?"unexpected_redirect":"http_"+first.code;
            if(first.location==null||first.location.length()>8192)return "unexpected_redirect";
            URL redirect;
            try{redirect=new java.net.URI(first.location).toURL();}catch(Exception e){return "unexpected_redirect";}
            // Reject even an allowed origin if the relay tried to include the token in Location.
            String query=new java.net.URI(first.location).getQuery();
            if(!allowedResponse(redirect)||(query!=null&&query.contains(token)))return "unexpected_redirect";
            Reply response=transport.call(redirect,"GET",null);
            if(response.code!=200)return response.code>=300&&response.code<400?"unexpected_redirect":"http_"+response.code;
            return response.text==null?"invalid_response":acknowledgement(event,response.text);
        }catch(Exception e){return "connection_or_response_error";}
    }
    static String acknowledgement(EmailBackups.Event event,String text){
        if(text.getBytes(StandardCharsets.UTF_8).length>8192)return "invalid_response";
        Map<String,String> fields=new HashMap<>();
        try(JsonReader reader=new JsonReader(new StringReader(text))){
            reader.setLenient(false);reader.beginObject();
            while(reader.hasNext()){
                String key=reader.nextName();
                if(fields.containsKey(key)||fields.size()>=7||reader.peek()!=JsonToken.STRING)return "invalid_response";
                fields.put(key,reader.nextString());
            }
            reader.endObject();if(reader.peek()!=JsonToken.END_DOCUMENT)return "invalid_response";
        }catch(Exception e){return "invalid_response";}
        if(!"forge-relay-v2".equals(fields.get("type")))return "invalid_response";
        if(fields.size()==4&&event.id.equals(fields.get("id"))&&event.digest.equals(fields.get("digest"))){
            String state=fields.get("state");
            if("accepted".equals(state))return null;
            if("uncertain".equals(state)||"reserved".equals(state)||"legacy_receipt".equals(state)||"not_found".equals(state))return state;
        }
        if(fields.size()!=2||fields.get("error")==null)return "invalid_response";
        switch(fields.get("error")){
            case "unauthorized":case "bad_request":case "bad_recipient":case "quota":case "busy":case "receipt_capacity":case "event_conflict":case "receipt_unavailable":return fields.get("error");
            default:return "invalid_response";
        }
    }
}
