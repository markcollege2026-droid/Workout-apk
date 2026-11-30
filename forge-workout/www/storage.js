(function(root){
'use strict';
const native=typeof root.Native!=='undefined', E=root.ForgeEngine;
const store={native,error:null,errorCode:null,state:null};
const CURRENT='forge.workout.v1',PREVIOUS=CURRENT+'.previous';
let baseline=null, original=null;
const fail=(code,message)=>{throw Object.assign(new Error(message),{code});};
const PREFIX=CURRENT+'.safety.';
const browserKeys=()=>Object.keys(localStorage).filter(k=>k.startsWith(PREFIX));
const current=()=>{
  if(!native){
    const text=localStorage.getItem(CURRENT),previous=localStorage.getItem(PREVIOUS),modified=localStorage.getItem(PREVIOUS+'.modified');
    return {text,recovery:previous!==null||modified!==null||browserKeys().length>0,revision:JSON.stringify([text,previous,modified])};
  }
  const row=JSON.parse(root.Native.workspaceCurrent());
  if(!row||row.error||typeof row.available!=='boolean'||typeof row.recovery!=='boolean'||typeof row.revision!=='string'||!row.revision||
     (row.invalidEncoding===true?(!row.available||row.state!=null):(row.available?typeof row.state!=='string':row.state!=null)))fail('storage_read','The database could not be read safely.');
  return {text:row.available&&row.invalidEncoding!==true?row.state:null,recovery:row.recovery,revision:row.revision,invalidEncoding:row.invalidEncoding===true};
};
store.captureRestore=()=>{
  const info=current();
  if(info.text!==original)fail('workspace_changed','Saved data changed. Reload Forge before restoring.');
  return {rows:info.revision,live:JSON.stringify(store.state)};
};
store.archives=()=>{
  if(native){
    const entries=JSON.parse(root.Native.workspaceArchives());
    if(!Array.isArray(entries))fail('storage_read','Safety archives could not be read.');
    return entries;
  }
  return browserKeys().reverse().map(id=>({id,operation:'Browser safety copy',row:null}));
};
store.browserArchive=id=>{
  if(native||typeof id!=='string'||!id.startsWith(PREFIX))fail('storage_read','Unknown safety archive.');
  const text=localStorage.getItem(id);
  if(text===null)fail('storage_read','Safety archive not found.');
  return text;
};
store.decode=text=>{
  if(text==='')fail('empty_workspace','The saved workspace is present but empty.');
  let parsed;
  try{parsed=JSON.parse(text);}catch(e){fail('invalid_json','The stored text is not valid JSON (it may be damaged or truncated).');}
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))fail('invalid_workspace','The JSON is not a workspace object.');
  if(parsed.version!==1&&parsed.version!==2)fail('unsupported_version','Unsupported version. Use a Forge build that supports this workspace format.');
  // Decode into a separate object. Only absence is normalized; explicit invalid values
  // still fail validation. Do not infer a manual override or alter any target values.
  if(!Object.prototype.hasOwnProperty.call(parsed,'session'))parsed.session=null;
  if(parsed.version===2&&parsed.suggestions&&typeof parsed.suggestions==='object'&&!Array.isArray(parsed.suggestions)){
    // Earlier v2 builds could copy a decision without updating its legacy mirror.
    // The decision is authoritative. Leave an invalid decision/flag type for validation.
    for(const q of Object.values(parsed.suggestions)){
      if(q&&E.DECISIONS.includes(q.decision)&&typeof q.accepted==='boolean')q.accepted=q.decision==='accepted';
    }
  }
  try{E.validate(parsed);}catch(e){fail('invalid_records',e.message.startsWith('Invalid backup:')?e.message:'Invalid workspace record.');}
  if(parsed.version===1){
    try{E.migrate(parsed);E.validate(parsed);}
    catch(e){fail('migration_failed','The version 1 workspace could not be upgraded safely.');}
  }
  return parsed;
};
store.previous=()=>{
  try{
    if(native){
      const info=JSON.parse(root.Native.previousState());
      if(!info||info.error||typeof info.available!=='boolean'||(info.available?typeof info.state!=='string':info.state!=null))
        fail('storage_read','The previous workspace could not be read.');
      return {available:info.available,modified:Number(info.modified)||null,text:info.state,error:null};
    }
    const text=localStorage.getItem(PREVIOUS);
    return {available:text!==null,modified:Number(localStorage.getItem(PREVIOUS+'.modified'))||null,text,error:null};
  }catch(e){return {available:false,text:null,modified:null,error:'The previous workspace could not be read.'};}
};
store.readRaw=which=>{
  if(which==='current')return current().text;
  const info=store.previous();
  if(info.error)fail('storage_read',info.error);
  return info.available?info.text:null;
};
try{
  const info=current();original=info.text;
  if(info.invalidEncoding)fail('invalid_encoding','The current row contains invalid UTF-8. Export the original bytes before restoring.');
  if(original!==null){
    store.state=store.decode(original);
    baseline=JSON.stringify(store.state);
  }else{
    if(info.recovery)fail('missing_current','The current workspace is missing, but a previous copy or safety archive exists.');
    store.state=root.ForgeSeed.createState();store.isNew=true;
  }
  if(native&&root.Native.authorizeWorkspace(info.revision)!=='ok')fail('storage_read','The database did not authorize workspace writes.');
}catch(e){store.state=null;store.error=e.code?e.message:'Saved data could not be read.';store.errorCode=e.code||'storage_read';}

const rotateBrowser=(old,next)=>{
  const previous=localStorage.getItem(PREVIOUS),modified=localStorage.getItem(PREVIOUS+'.modified');
  try{
    if(old!==null){localStorage.setItem(PREVIOUS,old);localStorage.setItem(PREVIOUS+'.modified',String(Date.now()));}
    localStorage.setItem(CURRENT,next);
  }
  catch(e){
    if(previous===null)localStorage.removeItem(PREVIOUS);else localStorage.setItem(PREVIOUS,previous);
    if(modified===null)localStorage.removeItem(PREVIOUS+'.modified');else localStorage.setItem(PREVIOUS+'.modified',modified);
    throw e;
  }
};
const checked=result=>{if(result!=='ok')throw new Error(result||'The workspace was not persisted.');};
const persist=function(candidate,sessionId){
  if(store.error||!store.state)fail('workspace_locked','Saved data is locked for recovery.');
  if(JSON.stringify(candidate)===baseline)return false;
  E.validate(candidate);
  const next={...candidate,updatedAt:Date.now()},raw=JSON.stringify(next);
  if(native){
    if(sessionId){
      if(typeof root.Native.commitWorkout!=='function')fail('storage_write','The native workout commit bridge is missing.');
      const snapshot=root.Native.emailBackupEnabled()?JSON.stringify(root.ForgeTargetBackup.create(next)):'';
      checked(root.Native.commitWorkout(raw,original,sessionId,snapshot));
    }else checked(root.Native.saveState(raw,original));
  }
  else{
    const info=current();
    if(info.text!==original||(original===null&&info.recovery))fail('workspace_changed','The saved workspace changed or recovery material exists. Reload Forge before editing.');
    rotateBrowser(original,raw);
  }
  store.isNew=false;original=raw;Object.assign(store.state,next);baseline=raw;
  return true;
};
store.save=function(candidate=store.state,sessionId=null){
  try{return persist(candidate,sessionId);}
  catch(e){
    if(candidate===store.state&&baseline!==null)store.state=JSON.parse(baseline);
    else if(store.isNew){store.state=null;store.errorCode='storage_read';store.error='Forge could not confirm the first workspace write. Reload before trying again.';}
    throw e;
  }
};
store.restore=function(text,which,preview=store.captureRestore()){
  if(which==='targets'&&(store.error||!store.state||store.state.session))fail('workspace_locked','Target restore requires an unlocked workspace without an active workout.');
  const next=which==='targets'?JSON.parse(text):store.decode(text);
  if(which==='targets'){
    E.validate(next);
    const {targets:oldTargets,...oldState}=store.state,{targets:newTargets,...newState}=next;
    if(JSON.stringify(oldState)!==JSON.stringify(newState))fail('invalid_workspace','Target restore cannot change other workspace data.');
  }else next.updatedAt=Date.now();
  const raw=JSON.stringify(next);
  if(store.errorCode==='storage_read')fail('storage_read','Storage must be readable before it can be replaced safely.');
  const info=current();
  if(info.text!==original||info.revision!==preview.rows||JSON.stringify(store.state)!==preview.live)
    fail('workspace_changed','Saved data changed. Reopen the restore preview.');
  if(native){
    checked(which==='previous'?root.Native.restorePrevious(text,raw,original,preview.rows):root.Native.restoreBackup(raw,original,preview.rows));
  }else{
    if(which==='previous'&&store.readRaw('previous')!==text)fail('workspace_changed','Saved data changed. Reopen the recovery dialog.');
    // localStorage is not a multi-record transaction. Never overwrite row 2 on restore.
    // Write and verify a separate, exportable safety record before the single-key swap.
    const safety=JSON.stringify({savedAt:Date.now(),current:original,previous:localStorage.getItem(PREVIOUS),previousModified:localStorage.getItem(PREVIOUS+'.modified')});
    const key=PREFIX+E.uid();
    if(localStorage.getItem(key)!==null)fail('storage_write','Safety archive ID collision.');
    localStorage.setItem(key,safety);
    if(localStorage.getItem(key)!==safety||current().revision!==preview.rows)fail('storage_write','Safety copy or workspace verification failed. Nothing was replaced.');
    localStorage.setItem(CURRENT,raw);
    if(localStorage.getItem(CURRENT)!==raw)fail('workspace_changed','The workspace changed during restore. Reload Forge and check the safety archive.');
  }
  // Switching the visible workspace is contingent on the storage operation succeeding.
  store.isNew=false;store.state=next;store.error=null;store.errorCode=null;original=raw;baseline=raw;
  return next;
};
store.permissions=function(){
  if(!native)return {notifications:false,exact:false,native:false};
  try{return JSON.parse(root.Native.permissions());}catch(e){return {native:true,notifications:false,exact:false};}
};
root.ForgeStore=store;
})(window);
