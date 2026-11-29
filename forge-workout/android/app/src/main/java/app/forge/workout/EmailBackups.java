package app.forge.workout;

import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONObject;
import java.util.UUID;

/** Native-only settings and durable outbox. Payloads are removed only on a positive acknowledgement. */
final class EmailBackups {
    static final String TABLE="email_backup_outbox";
    static final String EMAIL="[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,63}";
    static final String ENDPOINT="https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]{8,180}/exec";
    static final class Config {
        final boolean enabled;
        final String email,url,token;
        Config(Context c){
            SharedPreferences p=prefs(c);enabled=p.getBoolean("enabled",false);
            email=p.getString("email","");url=p.getString("url","");token=p.getString("token","");
        }
        boolean ready(){return email.length()<=254&&email.matches(EMAIL)&&url.matches(ENDPOINT)&&token.matches("[A-Za-z0-9_-]{32,160}");}
    }
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("forge_email_backup",Context.MODE_PRIVATE);}
    static void configure(Context c,String json) throws Exception {
        JSONObject draft=new JSONObject(json);
        boolean enabled=draft.getBoolean("enabled");
        String email=draft.getString("email").trim(),url=draft.getString("url").trim(),token=draft.getString("token").trim();
        // Blank means keep the previous secret; explicit clear requires disabling backups.
        if(draft.optBoolean("clearToken"))token="";else if(token.isEmpty())token=new Config(c).token;
        if((!email.isEmpty()&&(email.length()>254||!email.matches(EMAIL)))||(!url.isEmpty()&&!url.matches(ENDPOINT))
                ||(!token.isEmpty()&&!token.matches("[A-Za-z0-9_-]{32,160}")))throw new IllegalArgumentException("Check the recipient, Apps Script /exec URL, and token (32–160 letters, digits, dashes or underscores).");
        if(enabled&&(email.isEmpty()||url.isEmpty()||token.isEmpty()))throw new IllegalArgumentException("Provide recipient, Apps Script URL, and token before enabling backups.");
        if(!prefs(c).edit().putBoolean("enabled",enabled).putString("email",email).putString("url",url).putString("token",token).commit())
            throw new IllegalStateException("Could not save email backup settings.");
    }
    static final class Event {
        final String id, kind, payload, email,url;
        final int attempts;
        Event(String id,String kind,String payload,String email,String url,int attempts){
            this.id=id;this.kind=kind;this.payload=payload;this.email=email;this.url=url;this.attempts=attempts;
        }
        static Event create(Config c,String kind,String sessionId,String payload){
            if(!c.ready())throw new IllegalArgumentException("Save the recipient, Apps Script URL and token first.");
            if(kind.equals("session")&&!sessionId.matches("[a-zA-Z0-9_-]{1,100}"))throw new IllegalArgumentException("Invalid workout ID.");
            if(payload.length()>240_000)throw new IllegalArgumentException("Target backup is larger than the delivery limit.");
            return new Event(kind+"-"+(kind.equals("session")?sessionId:UUID.randomUUID().toString()),kind,payload,c.email,c.url,0);
        }
    }
    static void ensure(SQLiteDatabase db){
        db.execSQL("CREATE TABLE IF NOT EXISTS "+TABLE+" (id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL, payload TEXT, email TEXT NOT NULL, url TEXT NOT NULL, queued_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, not_before INTEGER NOT NULL DEFAULT 0, error TEXT, delivered_at INTEGER)");
        db.execSQL("CREATE INDEX IF NOT EXISTS email_backup_pending ON "+TABLE+"(not_before,queued_at) WHERE delivered_at IS NULL");
    }
    static void enqueue(SQLiteDatabase db,Event event){
        ensure(db);
        db.execSQL("INSERT OR IGNORE INTO "+TABLE+" (id,kind,payload,email,url,queued_at) VALUES (?,?,?,?,?,?)",
                new Object[]{event.id,event.kind,event.payload,event.email,event.url,System.currentTimeMillis()});
    }
    static Event next(SQLiteDatabase db,Config config,long now){
        ensure(db);
        try(Cursor r=db.rawQuery("SELECT id,kind,payload,email,url,attempts FROM "+TABLE+" WHERE delivered_at IS NULL AND not_before<=? AND email=? AND url=? AND (?='1' OR kind<>'session') ORDER BY queued_at,id LIMIT 1",
                new String[]{Long.toString(now),config.email,config.url,config.enabled?"1":"0"})){
            if(!r.moveToFirst())return null;
            return new Event(r.getString(0),r.getString(1),r.getString(2),r.getString(3),r.getString(4),r.getInt(5));
        }
    }
    static void delivered(SQLiteDatabase db,Event event,long now){
        db.execSQL("UPDATE "+TABLE+" SET delivered_at=?,payload=NULL,error=NULL WHERE id=? AND delivered_at IS NULL",new Object[]{now,event.id});
    }
    static void retryLater(SQLiteDatabase db,Event event,String reason,long now){
        long delay=Math.min(6*60*60*1000L,30_000L*(1L<<Math.min(event.attempts,10)));
        db.execSQL("UPDATE "+TABLE+" SET attempts=attempts+1,not_before=?,error=? WHERE id=? AND delivered_at IS NULL",new Object[]{now+delay,reason,event.id});
    }
    static void retry(SQLiteDatabase db,Config c){
        ensure(db);
        db.execSQL("UPDATE "+TABLE+" SET not_before=0 WHERE delivered_at IS NULL AND email=? AND url=?",new Object[]{c.email,c.url});
    }
    static JSONObject status(SQLiteDatabase db,Config c) throws Exception {
        ensure(db);
        JSONObject j=new JSONObject().put("enabled",c.enabled).put("email",c.email).put("url",c.url).put("hasToken",!c.token.isEmpty());
        try(Cursor r=db.rawQuery("SELECT count(*),sum(error IS NOT NULL),sum(email<>? OR url<>?),sum(?='0' AND kind='session') FROM "+TABLE+" WHERE delivered_at IS NULL",
                new String[]{c.email,c.url,c.enabled?"1":"0"})){
            if(r.moveToFirst())j.put("pending",r.getInt(0)).put("failed",r.getInt(1)).put("differentDestination",r.getInt(2)).put("disabledPending",r.getInt(3));
        }
        try(Cursor r=db.rawQuery("SELECT max(CASE WHEN kind<>'test' THEN delivered_at END),max(CASE WHEN kind='test' THEN delivered_at END) FROM "+TABLE,null)){
            if(r.moveToFirst())j.put("lastSuccess",r.getLong(0)).put("lastTest",r.getLong(1));
        }
        try(Cursor r=db.rawQuery("SELECT error FROM "+TABLE+" WHERE delivered_at IS NULL AND error IS NOT NULL ORDER BY not_before DESC LIMIT 1",null)){
            if(r.moveToFirst())j.put("lastError",r.getString(0));
        }
        return j;
    }
    private EmailBackups(){}
}
