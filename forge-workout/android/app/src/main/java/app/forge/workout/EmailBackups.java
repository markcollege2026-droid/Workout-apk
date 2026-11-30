package app.forge.workout;

import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONObject;
import java.util.UUID;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ThreadLocalRandom;

/** Native-only settings and durable outbox. Payloads are removed only on a positive acknowledgement. */
final class EmailBackups {
    static final int MAX_BYTES=240000;
    static final String TABLE="email_backup_outbox";
    static final String EMAIL="[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,63}";
    static final String ENDPOINT="https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]{8,180}/exec";
    static final class Config {
        final boolean enabled;
        final String email,url,token;
        final SharedPreferences prefs;
        Config(Context c){
            prefs=EmailBackups.prefs(c);enabled=prefs.getBoolean("enabled",false);
            email=prefs.getString("email","");url=prefs.getString("url","");token=prefs.getString("token","");
        }
        boolean ready(){return email.length()<=254&&email.matches(EMAIL)&&url.matches(ENDPOINT)&&token.matches("[A-Za-z0-9_-]{32,160}");}
    }
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("forge_email_backup",Context.MODE_PRIVATE);}
    static void configure(Context c,String json) throws Exception {
        JSONObject draft=new JSONObject(json);
        boolean enabled=draft.getBoolean("enabled");
        String email=draft.getString("email").trim(),url=draft.getString("url").trim(),token=draft.getString("token").trim();
        // Blank means keep the previous secret; explicit clear requires disabling backups.
        if(draft.optBoolean("clearToken"))token="";else if(token.isEmpty()){
            Config prior=new Config(c);
            if(email.equals(prior.email)&&url.equals(prior.url))token=prior.token;
        }
        if((!email.isEmpty()&&(email.length()>254||!email.matches(EMAIL)))||(!url.isEmpty()&&!url.matches(ENDPOINT))
                ||(!token.isEmpty()&&!token.matches("[A-Za-z0-9_-]{32,160}")))throw new IllegalArgumentException("Check the recipient, Apps Script /exec URL, and token (32–160 letters, digits, dashes or underscores).");
        if(enabled&&(email.isEmpty()||url.isEmpty()||token.isEmpty()))throw new IllegalArgumentException("Provide recipient, Apps Script URL, and token before enabling backups.");
        if(!prefs(c).edit().putBoolean("enabled",enabled).putString("email",email).putString("url",url).putString("token",token).commit())
            throw new IllegalStateException("Could not save email backup settings.");
    }
    static String digest(String payload){
        try{
            byte[] bytes=MessageDigest.getInstance("SHA-256").digest(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex=new StringBuilder(64);
            for(byte b:bytes){hex.append(Character.forDigit((b&255)>>>4,16));hex.append(Character.forDigit(b&15,16));}
            return hex.toString();
        }catch(java.security.NoSuchAlgorithmException e){throw new IllegalStateException("Digest unavailable");}
    }
    private static synchronized String namespace(Config config){
        String current=config.prefs.getString("installationId", "");
        if(current.matches("[a-f0-9-]{36}"))return current;
        if(!current.isEmpty())throw new IllegalStateException("Invalid email installation identity");
        String id=UUID.randomUUID().toString();
        if(!config.prefs.edit().putString("installationId",id).commit())throw new IllegalStateException("Could not persist email installation identity");
        return id;
    }
    static final class Event {
        final String id, kind, payload, email,url,digest,legacyId;
        final int attempts;
        final boolean statusOnly;
        Event(String id,String kind,String payload,String email,String url,String digest,int attempts,boolean statusOnly,String legacyId){
            this.id=id;this.kind=kind;this.payload=payload;this.email=email;this.url=url;this.digest=digest;this.attempts=attempts;this.statusOnly=statusOnly;this.legacyId=legacyId;
        }
        static Event create(Config c,String kind,String sessionId,String payload){
            if(!c.ready())throw new IllegalArgumentException("Save the recipient, Apps Script URL and token first.");
            boolean session="session".equals(kind);
            if(session&&!sessionId.matches("[a-zA-Z0-9_-]{1,100}"))throw new IllegalArgumentException("Invalid workout ID.");
            if(payload==null||payload.getBytes(StandardCharsets.UTF_8).length>MAX_BYTES||("test".equals(kind)?!payload.isEmpty():payload.isEmpty()))
                throw new IllegalArgumentException("Invalid target snapshot size.");
            return new Event(kind+"-"+(session?namespace(c)+"-"+sessionId:UUID.randomUUID().toString()),kind,payload,c.email,c.url,digest(payload),0,false,session?"session-"+sessionId:null);
        }
    }
    static void createTable(SQLiteDatabase db){
        db.execSQL("CREATE TABLE IF NOT EXISTS "+TABLE+" (id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL, payload TEXT, email TEXT NOT NULL, url TEXT NOT NULL, queued_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, not_before INTEGER NOT NULL DEFAULT 0, error TEXT, delivered_at INTEGER, digest TEXT, needs_review INTEGER NOT NULL DEFAULT 0, check_requested INTEGER NOT NULL DEFAULT 0)");
        db.execSQL("CREATE INDEX IF NOT EXISTS email_backup_pending ON "+TABLE+"(not_before,queued_at) WHERE delivered_at IS NULL");
    }
    // SQLiteOpenHelper wraps this entire migration and the user_version change in one transaction.
    static void upgradeFrom1(SQLiteDatabase db){
        boolean old;
        try(Cursor c=db.rawQuery("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",new String[]{TABLE})){old=c.moveToFirst();}
        if(!old){createTable(db);return;}
        db.execSQL("ALTER TABLE "+TABLE+" ADD COLUMN digest TEXT");
        db.execSQL("ALTER TABLE "+TABLE+" ADD COLUMN needs_review INTEGER NOT NULL DEFAULT 0");
        db.execSQL("ALTER TABLE "+TABLE+" ADD COLUMN check_requested INTEGER NOT NULL DEFAULT 0");
        // Acknowledged A tombstones no longer have payloads, so their digest remains
        // unknown. Keep those IDs permanently and never infer equality on conflict.
        try(Cursor c=db.rawQuery("SELECT id,payload FROM "+TABLE+" WHERE delivered_at IS NULL ORDER BY id",null)){
            while(c.moveToNext()){
                String payload=c.getString(1);
                if(payload==null)throw new IllegalStateException("Pending email snapshot is unreadable");
                db.execSQL("UPDATE "+TABLE+" SET digest=? WHERE id=?",new Object[]{digest(payload),c.getString(0)});
            }
        }
        createTable(db);
    }
    private static boolean identicalOrMissing(SQLiteDatabase db,String id,Event e){
        try(Cursor c=db.rawQuery("SELECT kind,digest,email,url,payload,delivered_at FROM "+TABLE+" WHERE id=?",new String[]{id})){
            if(!c.moveToFirst())return false;
            if(!e.kind.equals(c.getString(0))||!e.digest.equals(c.getString(1))||!e.email.equals(c.getString(2))||!e.url.equals(c.getString(3))||
               (c.isNull(5)?!e.payload.equals(c.getString(4)):!c.isNull(4)))
                throw new IllegalStateException("Email event identity conflict. The original snapshot was retained.");
            return true;
        }
    }
    static void enqueue(SQLiteDatabase db,Event event){
        if(event.legacyId!=null&&identicalOrMissing(db,event.legacyId,event))return;
        db.execSQL("INSERT OR IGNORE INTO "+TABLE+" (id,kind,payload,email,url,queued_at,digest) VALUES (?,?,?,?,?,?,?)",
                new Object[]{event.id,event.kind,event.payload,event.email,event.url,System.currentTimeMillis(),event.digest});
        if(!identicalOrMissing(db,event.id,event))throw new IllegalStateException("Email snapshot insertion could not be verified.");
    }
    // Reuse the same policy for newly observed errors and pre-upgrade rows which
    // may already have a permanent error but still have needs_review=0.
    private static final String STATUS_ONLY="needs_review=1 OR error IN ('uncertain','reserved','legacy_receipt','event_conflict','not_found')";
    private static final String QUOTA="error IN ('quota','http_429')";
    private static final String TRANSIENT="error IS NULL OR error IN ('connection_or_response_error','busy','http_408','http_425') OR error GLOB 'http_5[0-9][0-9]'";
    private static final String POLICY="(CASE WHEN "+STATUS_ONLY+" THEN 1 WHEN needs_review=2 THEN 2 WHEN "+QUOTA+" THEN 3 WHEN "+TRANSIENT+" THEN 0 ELSE 2 END)";
    private static final int STATUS_CHECK=1, PAUSED=2, DAILY_QUOTA=3;
    private static final String RETRYABLE_PAUSE=" AND error IS NOT NULL AND error NOT IN ('invalid_snapshot','invalid_endpoint')";
    private static final String SAME_ROUTE=" WHERE delivered_at IS NULL AND email=? AND url=?";
    static Event next(SQLiteDatabase db,Config config,long now){
        try(Cursor r=db.rawQuery("SELECT id,kind,payload,email,url,digest,attempts,"+POLICY+" FROM "+TABLE+SAME_ROUTE+
                " AND not_before<=? AND (?='1' OR kind<>'session' OR ("+POLICY+"=1 AND check_requested=1)) AND ("+POLICY+" IN (0,3) OR check_requested=1) ORDER BY queued_at,id LIMIT 1",
                new String[]{config.email,config.url,Long.toString(now),config.enabled?"1":"0"})){
            if(!r.moveToFirst())return null;
            return new Event(r.getString(0),r.getString(1),r.getString(2),r.getString(3),r.getString(4),r.getString(5),r.getInt(6),r.getInt(7)==STATUS_CHECK,null);
        }
    }
    static void delivered(SQLiteDatabase db,Event event,long now){
        db.execSQL("UPDATE "+TABLE+" SET delivered_at=?,payload=NULL,error=NULL,needs_review=0,check_requested=0 WHERE id=? AND digest=? AND delivered_at IS NULL",new Object[]{now,event.id,event.digest});
    }
    static void retryLater(SQLiteDatabase db,Event event,String reason,long now){
        // Evaluate the same predicates used for already-persisted failures.
        int observed;
        try(Cursor r=db.rawQuery("SELECT "+POLICY+" FROM (SELECT ? AS error,0 AS needs_review)",new String[]{reason})){
            if(!r.moveToFirst())throw new IllegalStateException("Email retry policy unavailable");
            observed=r.getInt(0);
        }
        int policy=event.statusOnly?STATUS_CHECK:observed;
        long delay=0;
        if(policy==0){
            long ceiling=Math.min(6*60*60*1000L,60_000L*(1L<<Math.min(Math.max(event.attempts,0),10)));
            delay=ThreadLocalRandom.current().nextLong(ceiling/2,ceiling+1);
        }else if(policy==DAILY_QUOTA){
            // MailApp daily quota and HTTP rate limits need slower retries.
            delay="quota".equals(reason)?ThreadLocalRandom.current().nextLong(6*60*60*1000L,7*60*60*1000L):ThreadLocalRandom.current().nextLong(15*60*1000L,30*60*1000L);
        }
        String visibleReason=event.statusOnly&&observed!=STATUS_CHECK?null:reason;
        db.execSQL("UPDATE "+TABLE+" SET attempts=CASE WHEN attempts<1000000 THEN attempts+1 ELSE attempts END,not_before=?,error=COALESCE(?,error),needs_review=?,check_requested=0 WHERE id=? AND digest IS ? AND delivered_at IS NULL",
                new Object[]{now+delay,visibleReason,policy==STATUS_CHECK||policy==PAUSED?policy:0,event.id,event.digest});
    }
    static void retry(SQLiteDatabase db,Config c){
        db.execSQL("UPDATE "+TABLE+" SET not_before=0"+SAME_ROUTE+" AND "+POLICY+"=0",new Object[]{c.email,c.url});
    }
    static int retryPaused(SQLiteDatabase db,Config c){
        if(!c.ready())return 0;
        android.database.sqlite.SQLiteStatement update=db.compileStatement("UPDATE "+TABLE+" SET check_requested=1,not_before=0"+
                SAME_ROUTE+" AND "+POLICY+"=2"+RETRYABLE_PAUSE+" AND (?='1' OR kind<>'session') AND check_requested=0");
        try{
            update.bindString(1,c.email);update.bindString(2,c.url);update.bindString(3,c.enabled?"1":"0");
            return update.executeUpdateDelete();
        }finally{update.close();}
    }
    static void checkRelay(SQLiteDatabase db,Config c){
        db.execSQL("UPDATE "+TABLE+" SET check_requested=1,not_before=0"+SAME_ROUTE+" AND "+POLICY+"=1",new Object[]{c.email,c.url});
    }
    static JSONObject status(SQLiteDatabase db,Config c) throws Exception {
        JSONObject j=new JSONObject().put("enabled",c.enabled).put("email",c.email).put("url",c.url).put("hasToken",!c.token.isEmpty()).put("scheduleRefused",c.prefs.getBoolean("scheduleRefused",false));
        try(Cursor r=db.rawQuery("SELECT count(*),sum(error IS NOT NULL),sum(email<>? OR url<>?),sum(?='0' AND kind='session'),sum("+POLICY+"=1),sum("+POLICY+"=2) FROM "+TABLE+" WHERE delivered_at IS NULL",
                new String[]{c.email,c.url,c.enabled?"1":"0"})){
            if(r.moveToFirst())j.put("pending",r.getInt(0)).put("failed",r.getInt(1)).put("differentDestination",r.getInt(2)).put("disabledPending",r.getInt(3)).put("needsReview",r.getInt(4)).put("paused",r.getInt(5));
        }
        try(Cursor r=db.rawQuery("SELECT max(CASE WHEN kind<>'test' THEN delivered_at END),max(CASE WHEN kind='test' THEN delivered_at END) FROM "+TABLE,null)){
            if(r.moveToFirst())j.put("lastSuccess",r.getLong(0)).put("lastTest",r.getLong(1));
        }
        try(Cursor r=db.rawQuery("SELECT error FROM "+TABLE+" WHERE delivered_at IS NULL AND error IS NOT NULL ORDER BY not_before DESC LIMIT 1",null)){
            if(r.moveToFirst())j.put("lastError",r.getString(0));
        }
        org.json.JSONArray retained=new org.json.JSONArray();
        try(Cursor r=db.rawQuery("SELECT id,kind,queued_at,error,"+POLICY+" FROM "+TABLE+" WHERE delivered_at IS NULL AND "+POLICY+" IN (1,2) ORDER BY queued_at DESC LIMIT 10",null)){
            while(r.moveToNext())retained.put(new JSONObject().put("id",r.getString(0)).put("kind",r.getString(1)).put("queuedAt",r.getLong(2)).put("status",r.getString(3)).put("statusOnly",r.getInt(4)==STATUS_CHECK));
        }
        return j.put("reviewItems",retained);
    }
    private EmailBackups(){}
}
