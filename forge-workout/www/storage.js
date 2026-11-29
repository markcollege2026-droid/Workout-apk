(function(root){
'use strict';
const native=typeof root.Native!=='undefined', E=root.ForgeEngine;
const store={native,error:null,errorCode:null,state:null};
const CURRENT='forge.workout.v1',PREVIOUS=CURRENT+'.previous';
let baseline=null, original=null;
const fail=(code,message)=>{throw Object.assign(new Error(message),{code});};
const current=()=>{
  if(!native)return localStorage.getItem(CURRENT);
  const row=JSON.parse(root.Native.workspaceCurrent());
  if(row.error)fail('storage_read','The database could not be read.');
  return row.available?row.state:null;
};
store.decode=text=>{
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
      return {available:!!info.available,modified:Number(info.modified)||null,text:info.state,error:info.error||null};
    }
    const text=localStorage.getItem(PREVIOUS);
    return {available:text!==null,modified:Number(localStorage.getItem(PREVIOUS+'.modified'))||null,text,error:null};
  }catch(e){return {available:false,text:null,modified:null,error:'The previous workspace could not be read.'};}
};
store.readRaw=which=>{
  if(which==='current')return current();
  const info=store.previous();
  if(info.error)fail('storage_read',info.error);
  return info.available?info.text:null;
};
try{
  original=current();
  if(original!==null){
    store.state=store.decode(original);
    baseline=JSON.stringify(store.state);
  }else{
    const previous=store.previous();
    if(previous.error)fail('storage_read','Forge could not check for a previous workspace.');
    if(previous.available)fail('missing_current','The current workspace is missing, but a previous copy exists.');
    store.state=root.ForgeSeed.createState();store.isNew=true;
  }
}catch(e){store.state=null;store.error=e.code?e.message:'Saved data could not be read.';store.errorCode=e.code||'storage_read';}

const rotateBrowser=(old,next,archive)=>{
  const previous=localStorage.getItem(PREVIOUS),modified=localStorage.getItem(PREVIOUS+'.modified');
  if(archive){
    // Keep the originals under a unique key before attempting any replacement.
    const safety=JSON.stringify({current:old,previous,previousModified:modified});
    localStorage.setItem(CURRENT+'.safety.'+E.uid(),safety);
  }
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
store.save=function(candidate=store.state,sessionId=null){
  if(store.error||!store.state)fail('workspace_locked','Saved data is locked for recovery.');
  if(JSON.stringify(candidate)===baseline)return false;
  E.validate(candidate);
  const next={...candidate,updatedAt:Date.now()},raw=JSON.stringify(next);
  if(native){
    if(sessionId&&root.Native.commitWorkout){
      const snapshot=JSON.stringify(root.ForgeTargetBackup.create(next));
      checked(root.Native.commitWorkout(raw,original,sessionId,snapshot));
    }else checked(root.Native.saveState(raw,original));
  }
  else{
    if(current()!==original)fail('workspace_changed','The saved workspace changed. Reload Forge before editing.');
    rotateBrowser(original,raw,false);
  }
  store.isNew=false;original=raw;Object.assign(store.state,next);baseline=raw;
  return true;
};
store.restore=function(text,which){
  const next=store.decode(text);next.updatedAt=Date.now();
  const raw=JSON.stringify(next);
  if(store.errorCode==='storage_read')fail('storage_read','Storage must be readable before it can be replaced safely.');
  if(native){
    checked(which==='previous'?root.Native.restorePrevious(text,raw,original):root.Native.restoreBackup(raw,original));
  }else{
    const old=current();
    if(old!==original||(which==='previous'&&store.readRaw('previous')!==text))fail('workspace_changed','Saved data changed. Reopen the recovery dialog.');
    rotateBrowser(old,raw,true);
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
