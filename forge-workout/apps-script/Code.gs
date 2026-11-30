/* Deploy as owner, with BACKUP_TOKEN and BACKUP_RECIPIENT in Script Properties.
 * Never log requests, provider exception text, payloads or credentials. */
const RECEIPT_PREFIX_='FORGE_V2_RECEIPT_';
const MAX_RECEIPTS_=1000, MAX_TARGET_BYTES_=240000;
const TYPE_='forge-relay-v2';

function doPost(e) {
  const reply=x=>ContentService.createTextOutput(JSON.stringify({type:TYPE_,...x})).setMimeType(ContentService.MimeType.JSON);
  const error=code=>reply({error:code});
  const props=PropertiesService.getScriptProperties();
  let request;
  try{
    const raw=e && e.postData && e.postData.contents;
    // Inner snapshots are quoted JSON strings. Cap the outer envelope separately.
    if(typeof raw!=='string'||raw.length>2*MAX_TARGET_BYTES_+4096)return error('bad_request');
    request=parseUnique_(raw);
  }catch(_){return error('bad_request');}
  const token=props.getProperty('BACKUP_TOKEN')||'', recipient=props.getProperty('BACKUP_RECIPIENT')||'';
  if(!request||!/^[A-Za-z0-9_-]{32,160}$/.test(token)||!sameToken_(request.token,token))return error('unauthorized');
  if(!recipient||request.recipient!==recipient)return error('bad_recipient');
  const {id,kind,digest,action}=request;
  if(request.protocol!==2||!['deliver','status'].includes(action)||!['session','manual','test'].includes(kind)||
     typeof id!=='string'||!/^[A-Za-z0-9_-]{1,170}$/.test(id)||!id.startsWith(kind+'-')||
     typeof digest!=='string'||!/^[a-f0-9]{64}$/.test(digest))return error('bad_request');
  const state=value=>reply({id,digest,state:value});
  const key=RECEIPT_PREFIX_+hex_(id);
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(2000)){
    // Read-only status for a reservation held by a live invocation. Never initiate
    // a send outside the script lock.
    try{
      const r=JSON.parse(props.getProperty(key)||'null');
      if(r&&r.id===id&&r.digest===digest&&r.kind===kind&&r.recipient===recipient&&r.state==='reserved')return state('reserved');
    }catch(_){ }
    return error('busy');
  }
  const record={id,kind,digest,recipient,state:'reserved'};
  let reserved=false;
  try{
    const existing=props.getProperty(key);
    if(existing!==null&&existing!==undefined){
      const r=JSON.parse(existing);
      if(!r||r.id!==id||r.kind!==kind||r.digest!==digest||r.recipient!==recipient)return error('event_conflict');
      if(r.state==='accepted'||r.state==='uncertain')return state(r.state);
      if(r.state!=='reserved')return error('receipt_unavailable');
      // We hold the lock. An existing reservation is orphaned, not safe to resend.
      putVerified_(props,key,{...record,state:'uncertain'});
      return state('uncertain');
    }
    // A's old ledger knew only recipient + ID, not payload digest. Preserve it
    // untouched; refuse to resend, but never assert a matching accepted receipt.
    const legacy=JSON.parse(props.getProperty('FORGE_SENT_IDS')||'[]');
    if(!Array.isArray(legacy)||legacy.some(x=>typeof x!=='string'))return error('receipt_unavailable');
    const fingerprint=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,recipient+'\n'+id,Utilities.Charset.UTF_8));
    if(legacy.includes(fingerprint))return state('legacy_receipt');
    if(action==='status')return state('not_found');
    if(typeof request.snapshot!=='string'||utf8Bytes_(request.snapshot)>MAX_TARGET_BYTES_||hex_(request.snapshot)!==digest)return error('bad_request');
    let attachment=null;
    if(kind==='test'){
      if(request.snapshot!=='')return error('bad_request');
    }else{
      let projected;
      try{projected=projectBackup_(parseUnique_(request.snapshot));}catch(_){return error('bad_request');}
      const date=new Date(projected.createdAt).toISOString().replace(/[:.]/g,'-');
      const clean=JSON.stringify(projected);
      if(utf8Bytes_(clean)>MAX_TARGET_BYTES_)return error('bad_request');
      attachment=Utilities.newBlob(clean,'application/json','forge-targets-'+date+'.json');
    }
    if(Object.keys(props.getProperties()).filter(k=>k.startsWith(RECEIPT_PREFIX_)).length>=MAX_RECEIPTS_)return error('receipt_capacity');
    if(MailApp.getRemainingDailyQuota()<1)return error('quota');
    // Receipt storage is not atomic with MailApp. Never send unless we can prove
    // the reservation was persisted; never retry an orphaned reservation.
    putVerified_(props,key,record);reserved=true;
    if(attachment)MailApp.sendEmail({to:recipient,subject:'Forge target backup',body:'Target-only snapshot, saved when the workout was committed or a backup was requested. Restore it from Forge Settings.',attachments:[attachment]});
    else MailApp.sendEmail({to:recipient,subject:'Forge backup: test email',body:'Your Forge backup web app submitted this message to MailApp.'});
    putVerified_(props,key,{...record,state:'accepted'});
    return state('accepted');
  }catch(_){
    if(reserved){
      // If acceptance persisted but its readback failed, do not downgrade it.
      try{
        const r=JSON.parse(props.getProperty(key)||'null');
        if(r&&r.state==='accepted'&&r.digest===digest&&r.id===id&&r.kind===kind&&r.recipient===recipient)return state('accepted');
        if(r&&r.state==='reserved')putVerified_(props,key,{...record,state:'uncertain'});
      }catch(_){ /* On restart the reservation still prevents another send. */ }
      return state('uncertain');
    }
    return error('receipt_unavailable');
  }finally{lock.releaseLock();}
}
function putVerified_(props,key,value){
  const encoded=JSON.stringify(value);
  props.setProperty(key,encoded);
  if(props.getProperty(key)!==encoded)throw new Error('Receipt not verified');
}
function sameToken_(input,expected){
  if(typeof input!=='string'||input.length!==expected.length)return false;
  let difference=0;
  for(let i=0;i<expected.length;i++)difference|=input.charCodeAt(i)^expected.charCodeAt(i);
  return difference===0;
}
function hex_(input){
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,input,Utilities.Charset.UTF_8).map(n=>('0'+(n&255).toString(16)).slice(-2)).join('');
}
function utf8Bytes_(text){return Utilities.newBlob(text).getBytes().length;}
function parseUnique_(text){
  const doc=JSON.parse(text), stack=[];
  const tokens=/"(?:[^"\\]|\\[\s\S])*"|[{}\[\]:,]|[^\s{}\[\]:,"]+/g;
  let m;
  while((m=tokens.exec(text))){
    const token=m[0];
    if(token==='{'||token==='['){stack.push(token==='{'?new Set():null);if(stack.length>4)throw new Error('Invalid depth');}
    else if(token==='}'||token===']')stack.pop();
    else if(token[0]==='"'&&stack[stack.length-1]){
      let i=tokens.lastIndex;while(/[ \t\r\n]/.test(text[i]||''))i++;
      if(text[i]!==':')continue;
      const key=JSON.parse(token),seen=stack[stack.length-1];
      if(seen.has(key))throw new Error('Duplicate field');
      seen.add(key);
    }
  }
  return doc;
}
function projectBackup_(b){
  const bad=()=>{throw new Error('Invalid target backup');};
  const time=n=>Number.isFinite(n)&&n>=0&&n<=1e14;
  if(!b||b.format!=='forge-targets'||![1,2].includes(b.version)||!time(b.createdAt)||!Array.isArray(b.targets)||b.targets.length>1000)bad();
  const ids=new Set(), clean={format:b.format,version:b.version,createdAt:b.createdAt};
  if(b.workspaceVersion!==undefined){
    if(!Number.isInteger(b.workspaceVersion)||b.workspaceVersion<1||b.workspaceVersion>1e6)bad();
    clean.workspaceVersion=b.workspaceVersion;
  }
  clean.targets=b.targets.map(t=>{
    if(!t||typeof t.exerciseId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(t.exerciseId)||
       ['__proto__','constructor','prototype'].includes(t.exerciseId)||ids.has(t.exerciseId)||
       !Number.isInteger(t.reps)||t.reps<1||t.reps>3600||(t.overriddenAt!==undefined&&!time(t.overriddenAt)))bad();
    const mode=b.version===1?'manual':t.mode;
    if(!['manual','accepted','default','initial','incomplete-manual','legacy-manual','ambiguous'].includes(mode)||
       (b.version===1?t.manual!==true:!['seconds','reps'].includes(t.unit)))bad();
    if(t.weight===null){if(!['default','incomplete-manual','ambiguous'].includes(mode))bad();}
    else if(!Number.isFinite(t.weight)||t.weight<0||t.weight>1000||mode==='incomplete-manual')bad();
    ids.add(t.exerciseId);
    const r={exerciseId:t.exerciseId,weight:t.weight,reps:t.reps};
    if(b.version===1)r.manual=true;else{r.mode=mode;r.unit=t.unit;}
    if(mode!=='initial'&&t.overriddenAt!==undefined)r.overriddenAt=t.overriddenAt;
    return r;
  });
  return clean;
}
