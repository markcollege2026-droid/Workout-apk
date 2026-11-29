/* Forge — versioned target backup format, atomic target restore, and HTTPS email backup queue. */
(function(root){
'use strict';

const E=root.ForgeEngine||(typeof require==='function'?require('./engine.js'):null);

const FORMAT='forge-target-backup';
const SCHEMA_VERSION=1;
const MAX_QUEUE_ITEMS=25;
const MAX_DELIVERED_KEYS=200;

const LS_CONFIG='forge.workout.v1.emailConfig';
const LS_QUEUE='forge.workout.v1.emailQueue';
const LS_DELIVERED='forge.workout.v1.emailDelivered';
const LS_META='forge.workout.v1.emailMeta';

const UNSAFE_KEYS=new Set(['__proto__','constructor','prototype']);
const finite=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;

function pad2(n){return String(n).padStart(2,'0');}

function buildBackupFilename(atMs=Date.now(),suffix=''){
  const d=new Date(atMs);
  const stamp=d.getUTCFullYear()+'-'+pad2(d.getUTCMonth()+1)+'-'+pad2(d.getUTCDate())+'_'+
    pad2(d.getUTCHours())+'-'+pad2(d.getUTCMinutes())+'-'+pad2(d.getUTCSeconds());
  const cleanSuffix=suffix?'-'+String(suffix).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24):'';
  return 'forge-targets-'+stamp+cleanSuffix+'.json';
}

function isValidEmail(email){
  return typeof email==='string'&&email.trim().length>=3&&email.trim().length<=254&&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidHttpsUrl(rawUrl){
  if(typeof rawUrl!=='string')return false;
  const trimmed=rawUrl.trim();
  if(!trimmed||trimmed.length>2048||/\s/.test(trimmed))return false;
  try{
    const parsed=new URL(trimmed);
    return parsed.protocol==='https:'&&!!parsed.hostname&&!parsed.username&&!parsed.password;
  }catch(e){
    return false;
  }
}

function validateConfig(cfg,{requireComplete=false}={}){
  if(!cfg||typeof cfg!=='object'||Array.isArray(cfg)){
    throw new Error('Invalid email backup configuration.');
  }
  const enabled=cfg.enabled===true;
  const recipient=typeof cfg.recipient==='string'?cfg.recipient.trim():'';
  const endpointUrl=typeof cfg.endpointUrl==='string'?cfg.endpointUrl.trim():'';
  const sharedToken=typeof cfg.sharedToken==='string'?cfg.sharedToken:'';
  const hasSavedToken=cfg.hasSavedToken===true;

  if(endpointUrl&&!isValidHttpsUrl(endpointUrl)){
    throw new Error('Apps Script Web App URL must be a valid https:// URL.');
  }
  if(recipient&&!isValidEmail(recipient)){
    throw new Error('Enter a valid recipient email address.');
  }
  if(sharedToken&&(sharedToken.length<8||sharedToken.length>512)){
    throw new Error('Shared secret token must be between 8 and 512 characters.');
  }
  if(enabled||requireComplete){
    if(!isValidEmail(recipient)){
      throw new Error('Enter a valid recipient Gmail address.');
    }
    if(!isValidHttpsUrl(endpointUrl)){
      throw new Error('Enter your https:// Google Apps Script Web App URL.');
    }
    if(!sharedToken&&!hasSavedToken){
      throw new Error('Enter your shared secret token (at least 8 characters).');
    }
  }
  return {
    enabled,
    recipient,
    endpointUrl,
    sharedToken,
    includeHistory:cfg.includeHistory===true
  };
}

/**
 * Classifies a stored raw workspace target without confusing E.target()'s conservative
 * display suggestion (e.suggested) or untouched seed defaults with manual overrides.
 */
function classifyTarget(state,exercise,rawTarget){
  if(!rawTarget||typeof rawTarget!=='object'){
    return {mode:'default',manual:false,weight:exercise.equipment==='bodyweight'?0:null,reps:exercise.min,overriddenAt:null};
  }
  if(rawTarget.manual===true){
    return {
      mode:'manual',
      manual:true,
      weight:rawTarget.weight,
      reps:rawTarget.reps,
      overriddenAt:finite(rawTarget.overriddenAt,0,1e14)?rawTarget.overriddenAt:null
    };
  }
  if(exercise.equipment!=='bodyweight'){
    if(rawTarget.weight!==null&&rawTarget.weight!==undefined){
      return {mode:'automatic',manual:false,weight:rawTarget.weight,reps:rawTarget.reps,overriddenAt:null};
    }
    return {mode:'default',manual:false,weight:null,reps:rawTarget.reps,overriddenAt:null};
  }
  // Bodyweight: seed default is {weight: 0, reps: exercise.min} without manual flag.
  const acceptedSug=state.suggestions&&state.suggestions[exercise.id]&&state.suggestions[exercise.id].decision==='accepted';
  if(rawTarget.weight!==0||rawTarget.reps!==exercise.min||acceptedSug){
    return {mode:'automatic',manual:false,weight:rawTarget.weight??0,reps:rawTarget.reps,overriddenAt:null};
  }
  return {mode:'default',manual:false,weight:0,reps:rawTarget.reps,overriddenAt:null};
}

/**
 * Builds a dedicated, versioned JSON target backup from a workspace state.
 */
function buildTargetBackup(state,options={}){
  if(!state||typeof state!=='object'||!Array.isArray(state.exercises)||!state.targets){
    throw new Error('Cannot build target backup from invalid workspace state.');
  }
  const nowMs=finite(options.now,0,1e14)?options.now:Date.now();
  const createdAt=new Date(nowMs).toISOString();
  const targets={};
  let manualTargets=0,configuredAutomaticTargets=0,unconfiguredDefaults=0;

  for(const ex of state.exercises){
    if(!ex||typeof ex.id!=='string'||UNSAFE_KEYS.has(ex.id))continue;
    const raw=state.targets[ex.id];
    const classified=classifyTarget(state,ex,raw);
    if(classified.mode==='manual')manualTargets++;
    else if(classified.mode==='automatic')configuredAutomaticTargets++;
    else unconfiguredDefaults++;

    targets[ex.id]={
      exerciseId:ex.id,
      name:ex.name,
      block:ex.block,
      type:ex.type,
      equipment:ex.equipment,
      mode:classified.mode,
      manual:classified.manual,
      weight:classified.weight,
      reps:classified.reps,
      overriddenAt:classified.overriddenAt
    };
  }

  const doc={
    format:FORMAT,
    schemaVersion:SCHEMA_VERSION,
    createdAt,
    createdAtMs:nowMs,
    reason:typeof options.reason==='string'?options.reason:'workout-commit',
    sourceWorkspaceVersion:state.version||2,
    summary:{
      totalExercises:Object.keys(targets).length,
      manualTargets,
      configuredAutomaticTargets,
      unconfiguredDefaults
    },
    targets
  };

  if(options.session&&typeof options.session==='object'){
    const sess=options.session;
    doc.sessionSummary={
      sessionId:sess.id,
      startedAt:sess.startedAt,
      endedAt:sess.endedAt||nowMs,
      blocks:Array.isArray(sess.blocks)?[...sess.blocks]:[],
      workingSets:Array.isArray(sess.records)?sess.records.filter(r=>r&&!r.warmup&&r.confirmed).length:0
    };
  }

  if(options.includeHistory===true&&Array.isArray(state.sessions)){
    doc.history=E.clone(state.sessions);
  }

  return doc;
}

function validateTargetBackup(doc){
  const fail=msg=>{throw new Error('Invalid target backup: '+msg);};
  if(!doc||typeof doc!=='object'||Array.isArray(doc))fail('backup must be a JSON object');
  if(doc.format!==FORMAT)fail('unrecognized backup format (expected "'+FORMAT+'")');
  if(!Number.isInteger(doc.schemaVersion)||doc.schemaVersion<1||doc.schemaVersion>SCHEMA_VERSION){
    if(Number.isInteger(doc.schemaVersion)&&doc.schemaVersion>SCHEMA_VERSION){
      fail('unsupported newer backup schemaVersion '+doc.schemaVersion+' (this app supports v1)');
    }
    fail('unsupported schemaVersion');
  }
  if(typeof doc.createdAt!=='string'||!Number.isFinite(Date.parse(doc.createdAt))){
    fail('missing or invalid createdAt timestamp');
  }
  if(!doc.targets||typeof doc.targets!=='object'||Array.isArray(doc.targets)){
    fail('missing targets object');
  }
  const entries=Object.entries(doc.targets);
  if(entries.length<1||entries.length>1000)fail('targets count must be between 1 and 1,000');

  for(const [id,entry] of entries){
    if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||UNSAFE_KEYS.has(id)){
      fail('invalid exercise ID "'+String(id).slice(0,40)+'"');
    }
    if(!entry||typeof entry!=='object'||Array.isArray(entry))fail('malformed target entry for '+id);
    if(entry.exerciseId!==id)fail('mismatched exerciseId for '+id);
    if(!['manual','automatic','default'].includes(entry.mode))fail('invalid target mode for '+id);
    if(typeof entry.manual!=='boolean'||entry.manual!==(entry.mode==='manual')){
      fail('inconsistent manual flag for '+id);
    }
    if(!Number.isInteger(entry.reps)||!finite(entry.reps,1,3600)){
      fail('invalid target reps for '+id);
    }
    if(entry.mode==='manual'||entry.mode==='automatic'){
      if(!finite(entry.weight,0,1000))fail('invalid target weight for '+id);
    }else{
      if(entry.weight!==null&&!finite(entry.weight,0,1000))fail('invalid default weight for '+id);
    }
    if(entry.overriddenAt!==null&&entry.overriddenAt!==undefined&&!finite(entry.overriddenAt,0,1e14)){
      fail('invalid overriddenAt timestamp for '+id);
    }
  }

  if(doc.history!==undefined){
    if(!Array.isArray(doc.history)||doc.history.length>10000)fail('invalid optional history array');
  }
  return true;
}

function parseTargetBackup(raw){
  if(typeof raw!=='string')throw new Error('Invalid target backup: file content must be text.');
  if(raw.length>16*1024*1024)throw new Error('Invalid target backup: file exceeds 16 MB limit.');
  let parsed;
  try{
    parsed=JSON.parse(raw);
  }catch(e){
    throw new Error('Invalid target backup: corrupt JSON ('+e.message+')');
  }
  validateTargetBackup(parsed);
  return parsed;
}

/**
 * Atomically applies a validated target backup onto an isolated clone of workspace state.
 * - Restores targets by exercise ID without touching settings, workout history, bodyweights, or pairings.
 * - Safely skips removed or unknown exercises and reports them.
 * - Validates the resulting workspace with ForgeEngine.validate() before returning.
 */
function applyTargetBackup(state,backupDocOrText){
  const doc=typeof backupDocOrText==='string'?parseTargetBackup(backupDocOrText):backupDocOrText;
  validateTargetBackup(doc);
  if(!state||typeof state!=='object')throw new Error('Current workspace state is invalid.');

  const next=E.clone(state);
  const exerciseMap=new Map();
  for(const ex of next.exercises){
    exerciseMap.set(ex.id,ex);
  }

  const skippedUnknownExercises=[];
  let restoredManual=0,restoredAutomatic=0,restoredDefaults=0;
  const now=Date.now();

  for(const [id,entry] of Object.entries(doc.targets)){
    const ex=exerciseMap.get(id);
    if(!ex){
      skippedUnknownExercises.push({exerciseId:id,name:typeof entry.name==='string'?entry.name:id});
      continue;
    }
    if(entry.mode==='manual'){
      const t={weight:entry.weight,reps:entry.reps,manual:true};
      if(finite(entry.overriddenAt,0,1e14))t.overriddenAt=entry.overriddenAt;
      else t.overriddenAt=now;
      next.targets[id]=t;
      // Settle any outstanding progression prompt on this exercise so it does not prompt to overwrite the restored manual target.
      const sug=next.suggestions&&next.suggestions[id];
      if(sug&&E.outstanding&&E.outstanding(sug)){
        sug.decision='rejected';
        sug.accepted=false;
        if(!sug.decidedAt)sug.decidedAt=now;
        if(!sug.rejectedAt)sug.rejectedAt=now;
        sug.manualOverrideAt=t.overriddenAt;
      }
      restoredManual++;
    }else if(entry.mode==='automatic'){
      next.targets[id]={weight:entry.weight,reps:entry.reps};
      restoredAutomatic++;
    }else{
      next.targets[id]={weight:ex.equipment==='bodyweight'?0:null,reps:ex.min};
      restoredDefaults++;
    }

    // If an active workout session has unlogged queued tasks for this exercise, keep entry metadata consistent without touching logged records.
    if(next.session&&Array.isArray(next.session.entries)){
      const effective=E.target(next,ex);
      for(const en of next.session.entries){
        if(en.exerciseId===id){
          en.targetWeight=effective.weight;
          en.targetReps=effective.reps;
          en.manualTarget=effective.manual===true;
        }
      }
    }
  }

  E.migrate(next);
  E.validate(next);

  return {
    state:next,
    backupCreatedAt:doc.createdAt,
    restoredManual,
    restoredAutomatic,
    restoredDefaults,
    skippedUnknownExercises
  };
}

/**
 * Persistent queue + HTTPS delivery controller supporting both Android Native Bridge
 * and Browser Preview / Node test environments.
 */
function createController(opts={}){
  const storage=opts.localStorage||(typeof root.localStorage!=='undefined'?root.localStorage:null);
  const getNative=()=>opts.native!==undefined?opts.native:(typeof root.Native!=='undefined'?root.Native:null);
  const getFetch=()=>opts.fetch||(typeof root.fetch==='function'?root.fetch.bind(root):null);
  const getOnline=()=>opts.isOnline?opts.isOnline():(typeof root.navigator!=='undefined'&&root.navigator.onLine===false?false:true);
  const onStatusChange=typeof opts.onStatusChange==='function'?opts.onStatusChange:()=>{};

  let drainPromise=null;
  let lastNativeStatus=null;

  function readJson(key,fallback){
    if(!storage)return fallback;
    try{
      const raw=storage.getItem(key);
      return raw?JSON.parse(raw):fallback;
    }catch(e){return fallback;}
  }
  function writeJson(key,val){
    if(!storage)return;
    storage.setItem(key,JSON.stringify(val));
  }

  function hasNativeEmailBridge(){
    const nat=getNative();
    return !!(nat&&typeof nat.getEmailBackupStatus==='function'&&typeof nat.enqueueEmailBackup==='function');
  }

  function getStatus(){
    if(hasNativeEmailBridge()){
      try{
        const s=JSON.parse(getNative().getEmailBackupStatus()||'{}');
        lastNativeStatus=s;
        return {
          enabled:!!s.enabled,
          recipient:s.recipient||'',
          endpointUrl:s.endpointUrl||'',
          hasToken:!!s.hasToken,
          includeHistory:!!s.includeHistory,
          pendingCount:Number(s.pendingCount)||0,
          lastSuccessAt:Number(s.lastSuccessAt)||0,
          lastTestAt:Number(s.lastTestAt)||0,
          lastAttemptAt:Number(s.lastAttemptAt)||0,
          lastError:s.lastError||'',
          lastFilename:s.lastFilename||''
        };
      }catch(e){
        if(lastNativeStatus)return lastNativeStatus;
      }
    }
    const cfg=readJson(LS_CONFIG,{enabled:false,recipient:'',endpointUrl:'',sharedToken:'',includeHistory:false});
    const queue=readJson(LS_QUEUE,[]);
    const meta=readJson(LS_META,{});
    return {
      enabled:!!cfg.enabled,
      recipient:cfg.recipient||'',
      endpointUrl:cfg.endpointUrl||'',
      hasToken:typeof cfg.sharedToken==='string'&&cfg.sharedToken.length>=8,
      includeHistory:!!cfg.includeHistory,
      pendingCount:Array.isArray(queue)?queue.length:0,
      lastSuccessAt:Number(meta.lastSuccessAt)||0,
      lastTestAt:Number(meta.lastTestAt)||0,
      lastAttemptAt:Number(meta.lastAttemptAt)||0,
      lastError:meta.lastError||'',
      lastFilename:meta.lastFilename||''
    };
  }

  function saveConfig(input){
    const current=getStatus();
    const typedToken=typeof input.sharedToken==='string'?input.sharedToken.trim():'';
    const validated=validateConfig({
      enabled:!!input.enabled,
      recipient:input.recipient,
      endpointUrl:input.endpointUrl,
      sharedToken:typedToken,
      hasSavedToken:current.hasToken&&input.keepExistingToken!==false,
      includeHistory:!!input.includeHistory
    });
    if(hasNativeEmailBridge()){
      const res=getNative().saveEmailBackupConfig(JSON.stringify({
        enabled:validated.enabled,
        recipient:validated.recipient,
        endpointUrl:validated.endpointUrl,
        sharedToken:typedToken,
        keepExistingToken:typedToken==='',
        includeHistory:validated.includeHistory
      }));
      if(res!=='ok')throw new Error(res||'Could not save email backup settings.');
      onStatusChange(getStatus());
      return getStatus();
    }
    const existingCfg=readJson(LS_CONFIG,{});
    const tokenToStore=typedToken!==''?typedToken:(existingCfg.sharedToken||'');
    writeJson(LS_CONFIG,{
      enabled:validated.enabled,
      recipient:validated.recipient,
      endpointUrl:validated.endpointUrl,
      sharedToken:tokenToStore,
      includeHistory:validated.includeHistory,
      updatedAt:Date.now()
    });
    const status=getStatus();
    onStatusChange(status);
    if(validated.enabled&&status.pendingCount>0){
      drainQueue().catch(()=>{});
    }
    return status;
  }

  async function postJsonHttps(endpointUrl,bodyObj){
    if(!isValidHttpsUrl(endpointUrl)){
      return {ok:false,error:'HTTPS endpoint URL is required.',retryable:false};
    }
    const fetchFn=getFetch();
    if(!fetchFn){
      return {ok:false,error:'Network fetch is unavailable in this environment.',retryable:true};
    }
    try{
      const resp=await fetchFn(endpointUrl,{
        method:'POST',
        redirect:'follow',
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify(bodyObj)
      });
      if(resp&&typeof resp.url==='string'&&resp.url&&!isValidHttpsUrl(resp.url)){
        return {ok:false,error:'Blocked insecure non-HTTPS redirect.',retryable:false};
      }
      if(!resp.ok){
        const retryable=resp.status===408||resp.status===429||resp.status>=500;
        return {ok:false,error:'HTTP '+resp.status+' from Apps Script endpoint.',retryable};
      }
      let data;
      try{
        const text=await resp.text();
        data=JSON.parse(text);
      }catch(parseErr){
        return {ok:false,error:'Apps Script did not return valid JSON. Check Web App access ("Anyone").',retryable:false};
      }
      if(data&&data.ok===true){
        return {ok:true,filename:data.filename||bodyObj.filename,sentAt:data.sentAt||new Date().toISOString()};
      }
      const code=(data&&data.code)||'';
      const err=(data&&data.error)||'Apps Script rejected the backup request.';
      return {
        ok:false,
        code,
        error:String(err).slice(0,220),
        retryable:code==='QUOTA_EXCEEDED'||code==='INTERNAL_ERROR'
      };
    }catch(netErr){
      return {
        ok:false,
        error:'Network error: '+String(netErr&&netErr.message?netErr.message:'offline').slice(0,180),
        retryable:true
      };
    }
  }

  function enqueueLocal(idempotencyKey,filename,backupDoc){
    const delivered=readJson(LS_DELIVERED,[]);
    if(Array.isArray(delivered)&&delivered.some(d=>d&&d.key===idempotencyKey)){
      return {queued:false,duplicate:true};
    }
    let queue=readJson(LS_QUEUE,[]);
    if(!Array.isArray(queue))queue=[];
    if(queue.some(item=>item&&item.idempotencyKey===idempotencyKey)){
      return {queued:false,duplicate:true};
    }
    queue.push({
      idempotencyKey,
      filename,
      backup:backupDoc,
      createdAt:Date.now(),
      attempts:0,
      lastAttemptAt:0,
      lastError:''
    });
    // Bounded queue: evict ONLY the oldest superseded item(s), NEVER the newest item just pushed.
    if(queue.length>MAX_QUEUE_ITEMS){
      queue=queue.slice(queue.length-MAX_QUEUE_ITEMS);
    }
    writeJson(LS_QUEUE,queue);
    onStatusChange(getStatus());
    return {queued:true,duplicate:false};
  }

  async function drainQueue(){
    if(hasNativeEmailBridge()){
      getNative().retryEmailBackups();
      return {ok:true,delegatedToNative:true};
    }
    if(drainPromise)return drainPromise;
    drainPromise=(async()=>{
      let queue=readJson(LS_QUEUE,[]);
      if(!Array.isArray(queue)||queue.length===0){
        return {ok:true,sent:0};
      }
      const cfg=readJson(LS_CONFIG,{});
      const meta=readJson(LS_META,{});
      try{
        validateConfig({...cfg,hasSavedToken:false},{requireComplete:true});
      }catch(cfgErr){
        meta.lastError=cfgErr.message;
        meta.lastAttemptAt=Date.now();
        writeJson(LS_META,meta);
        onStatusChange(getStatus());
        return {ok:false,sent:0,error:cfgErr.message};
      }
      if(!getOnline()){
        const msg='Offline — backup safely queued and will send automatically when online.';
        meta.lastError=msg;
        meta.lastAttemptAt=Date.now();
        writeJson(LS_META,meta);
        onStatusChange(getStatus());
        return {ok:false,sent:0,offline:true,error:msg};
      }

      let sent=0;
      while(queue.length>0){
        const item=queue[0];
        let delivered=readJson(LS_DELIVERED,[]);
        if(!Array.isArray(delivered))delivered=[];
        if(delivered.some(d=>d&&d.key===item.idempotencyKey)){
          queue.shift();
          writeJson(LS_QUEUE,queue);
          continue;
        }
        const res=await postJsonHttps(cfg.endpointUrl,{
          action:'backup',
          token:cfg.sharedToken,
          recipient:cfg.recipient,
          filename:item.filename,
          backup:item.backup
        });
        const now=Date.now();
        if(res.ok){
          delivered.unshift({key:item.idempotencyKey,deliveredAt:now});
          if(delivered.length>MAX_DELIVERED_KEYS)delivered=delivered.slice(0,MAX_DELIVERED_KEYS);
          writeJson(LS_DELIVERED,delivered);
          queue=readJson(LS_QUEUE,[]).filter(q=>q&&q.idempotencyKey!==item.idempotencyKey);
          writeJson(LS_QUEUE,queue);
          meta.lastSuccessAt=now;
          meta.lastFilename=item.filename;
          meta.lastAttemptAt=now;
          meta.lastError='';
          writeJson(LS_META,meta);
          sent++;
          onStatusChange(getStatus());
        }else{
          queue=readJson(LS_QUEUE,[]);
          if(queue[0]&&queue[0].idempotencyKey===item.idempotencyKey){
            queue[0].attempts=(Number(queue[0].attempts)||0)+1;
            queue[0].lastAttemptAt=now;
            queue[0].lastError=res.error;
            writeJson(LS_QUEUE,queue);
          }
          meta.lastAttemptAt=now;
          meta.lastError=res.error;
          writeJson(LS_META,meta);
          onStatusChange(getStatus());
          return {ok:false,sent,error:res.error,retryable:res.retryable};
        }
      }
      return {ok:true,sent};
    })().finally(()=>{
      drainPromise=null;
    });
    return drainPromise;
  }

  /**
   * Non-blocking post-commit hook. Never throws to caller so workout commit cannot fail.
   */
  function enqueueCommittedSession(state,committedSession){
    try{
      const status=getStatus();
      if(!status.enabled)return {skipped:true,reason:'disabled'};
      if(!committedSession||typeof committedSession.id!=='string'){
        return {skipped:true,reason:'missing-session'};
      }
      const idempotencyKey='session:'+committedSession.id;
      const nowMs=Date.now();
      const doc=buildTargetBackup(state,{
        now:nowMs,
        reason:'workout-commit',
        session:committedSession,
        includeHistory:status.includeHistory
      });
      const filename=buildBackupFilename(nowMs,committedSession.id.slice(0,8));
      if(hasNativeEmailBridge()){
        const nativeRes=getNative().enqueueEmailBackup(idempotencyKey,filename,JSON.stringify(doc));
        onStatusChange(getStatus());
        return {queued:nativeRes==='queued',duplicate:nativeRes==='duplicate',idempotencyKey,filename};
      }
      const localRes=enqueueLocal(idempotencyKey,filename,doc);
      if(localRes.queued){
        Promise.resolve().then(()=>drainQueue()).catch(()=>{});
      }
      return {...localRes,idempotencyKey,filename};
    }catch(e){
      return {queued:false,error:e.message};
    }
  }

  async function sendTestEmail(state){
    const status=getStatus();
    const nowMs=Date.now();
    const filename=buildBackupFilename(nowMs,'test');
    const sampleDoc=buildTargetBackup(state,{now:nowMs,reason:'test-email',includeHistory:false});
    if(hasNativeEmailBridge()){
      validateConfig({
        enabled:true,
        recipient:status.recipient,
        endpointUrl:status.endpointUrl,
        sharedToken:'',
        hasSavedToken:status.hasToken
      },{requireComplete:true});
      getNative().sendTestEmailBackup(filename,JSON.stringify(sampleDoc));
      return {ok:true,asyncNative:true};
    }
    const cfg=readJson(LS_CONFIG,{});
    validateConfig({...cfg,hasSavedToken:false},{requireComplete:true});
    const meta=readJson(LS_META,{});
    if(!getOnline()){
      const msg='Device is offline. Connect to the internet to send a test email.';
      meta.lastError=msg;meta.lastAttemptAt=nowMs;writeJson(LS_META,meta);onStatusChange(getStatus());
      return {ok:false,error:msg};
    }
    const res=await postJsonHttps(cfg.endpointUrl,{
      action:'test',
      token:cfg.sharedToken,
      recipient:cfg.recipient,
      filename,
      backup:sampleDoc
    });
    if(res.ok){
      meta.lastTestAt=Date.now();meta.lastAttemptAt=Date.now();meta.lastError='';
    }else{
      meta.lastAttemptAt=Date.now();meta.lastError=res.error;
    }
    writeJson(LS_META,meta);
    onStatusChange(getStatus());
    return res;
  }

  async function sendBackupNow(state){
    const status=getStatus();
    const nowMs=Date.now();
    const filename=buildBackupFilename(nowMs,'manual');
    const doc=buildTargetBackup(state,{now:nowMs,reason:'manual-send',includeHistory:status.includeHistory});
    if(hasNativeEmailBridge()){
      validateConfig({
        enabled:true,
        recipient:status.recipient,
        endpointUrl:status.endpointUrl,
        sharedToken:'',
        hasSavedToken:status.hasToken
      },{requireComplete:true});
      getNative().sendEmailBackupNow(filename,JSON.stringify(doc));
      return {ok:true,asyncNative:true};
    }
    const cfg=readJson(LS_CONFIG,{});
    validateConfig({...cfg,hasSavedToken:false},{requireComplete:true});
    if(!getOnline()){
      // Never lose a user-requested backup while offline: queue it so it sends on reconnect!
      enqueueLocal('manual:'+nowMs,filename,doc);
      const meta=readJson(LS_META,{});
      meta.lastError='Offline — manual backup queued and will send when connected.';
      meta.lastAttemptAt=nowMs;
      writeJson(LS_META,meta);
      onStatusChange(getStatus());
      return {ok:false,queuedOffline:true,error:meta.lastError};
    }
    const res=await postJsonHttps(cfg.endpointUrl,{
      action:'backup',
      token:cfg.sharedToken,
      recipient:cfg.recipient,
      filename,
      backup:doc
    });
    const meta=readJson(LS_META,{});
    if(res.ok){
      meta.lastSuccessAt=Date.now();
      meta.lastFilename=filename;
      meta.lastAttemptAt=Date.now();
      meta.lastError='';
      writeJson(LS_META,meta);
      if((readJson(LS_QUEUE,[])||[]).length>0){
        await drainQueue();
      }
    }else{
      meta.lastAttemptAt=Date.now();
      meta.lastError=res.error;
      writeJson(LS_META,meta);
    }
    onStatusChange(getStatus());
    return res;
  }

  return {
    getStatus,
    saveConfig,
    enqueueCommittedSession,
    drainQueue,
    retryPending:drainQueue,
    sendTestEmail,
    sendBackupNow
  };
}

const api={
  FORMAT,
  SCHEMA_VERSION,
  MAX_QUEUE_ITEMS,
  buildBackupFilename,
  isValidEmail,
  isValidHttpsUrl,
  validateConfig,
  classifyTarget,
  buildTargetBackup,
  validateTargetBackup,
  parseTargetBackup,
  applyTargetBackup,
  createController
};

if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.ForgeBackup=api;
})(typeof window!=='undefined'?window:globalThis);
