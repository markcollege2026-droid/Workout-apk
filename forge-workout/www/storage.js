(function(root){
'use strict';
const native=typeof root.Native!=='undefined';
const store={native,error:null,locked:false,diagnosis:null,rawUnreadable:null,migratedFrom:null,state:null};
const CURRENT='forge.workout.v1',PREVIOUS='forge.workout.v1.previous',QUARANTINE='forge.workout.v1.quarantine';
const fingerprint=s=>s?JSON.stringify({...s,updatedAt:0}):null;
let lastPersistedFingerprint=null;

try{
  const raw=native?root.Native.loadState():localStorage.getItem(CURRENT);
  if(raw){
    const report=root.ForgeEngine.loadWorkspace(raw);
    if(report.ok){
      store.state=report.state;
      store.migratedFrom=report.migratedFrom||null;
      if(!store.migratedFrom)lastPersistedFingerprint=fingerprint(store.state);
    }else{
      store.error=report.error||'Workspace could not be loaded.';
      store.diagnosis=report;
      store.rawUnreadable=raw;
      store.locked=true;
      if(native&&typeof root.Native.setWriteLock==='function'){
        try{root.Native.setWriteLock(true);}catch(e){}
      }
    }
  }
}catch(e){
  store.error=e.message;
  store.locked=true;
  if(native&&typeof root.Native.setWriteLock==='function'){
    try{root.Native.setWriteLock(true);}catch(err){}
  }
}
if(!store.state)store.state=root.ForgeSeed.createState();

// The browser preview keeps the same "previous workspace" recovery copy the APK keeps in
// SQLite row 2, so both storage backends expose the identical recovery contract.
const keepPrevious=raw=>{
  if(raw===null||raw===undefined||raw==='')return;
  localStorage.setItem(PREVIOUS,raw);
  localStorage.setItem(PREVIOUS+'.modified',String(Date.now()));
};

const archiveQuarantineLocal=(raw,reason)=>{
  if(raw===null||raw===undefined||raw==='')return true;
  let list=[];
  try{
    const existing=JSON.parse(localStorage.getItem(QUARANTINE)||'[]');
    if(Array.isArray(existing))list=existing;
  }catch(e){list=[];}
  const entry={raw,reason:String(reason||'unreadable-workspace'),quarantinedAt:Date.now()};
  list.unshift(entry);
  if(list.length>10)list=list.slice(0,10);
  const serialized=JSON.stringify(list);
  localStorage.setItem(QUARANTINE,serialized);
  const verify=localStorage.getItem(QUARANTINE);
  if(verify!==serialized)throw new Error('Could not persist quarantine archive.');
  return true;
};

store.quarantine=function(){
  if(native&&typeof root.Native.quarantineState==='function'){
    try{
      const info=JSON.parse(root.Native.quarantineState()||'{}');
      return {available:!!info.available,quarantinedAt:Number(info.quarantinedAt)||null,reason:info.reason||null,text:typeof info.state==='string'?info.state:''};
    }catch(e){return {available:false,quarantinedAt:null,reason:null,text:''};}
  }
  try{
    const list=JSON.parse(localStorage.getItem(QUARANTINE)||'[]');
    if(!Array.isArray(list)||!list.length)return {available:false,quarantinedAt:null,reason:null,text:''};
    const latest=list[0];
    return {available:typeof latest.raw==='string',quarantinedAt:Number(latest.quarantinedAt)||null,reason:latest.reason||null,text:latest.raw||''};
  }catch(e){return {available:false,quarantinedAt:null,reason:null,text:''};}
};

store.save=function(){
  // Never silently overwrite unreadable or locked user data with a fresh seeded workspace.
  if(store.locked)return false;
  const nextFp=fingerprint(store.state);
  if(lastPersistedFingerprint!==null&&nextFp===lastPersistedFingerprint)return true;
  store.state.updatedAt=Date.now();
  const raw=JSON.stringify(store.state);
  if(native){
    const result=root.Native.saveState(raw);
    if(result!=='ok')throw new Error(result||'SQLite save failed');
    lastPersistedFingerprint=nextFp;
    return true;
  }
  const priorCurrent=localStorage.getItem(CURRENT);
  const priorPrev=localStorage.getItem(PREVIOUS);
  const priorPrevMod=localStorage.getItem(PREVIOUS+'.modified');
  try{
    keepPrevious(priorCurrent);
    localStorage.setItem(CURRENT,raw);
    if(localStorage.getItem(CURRENT)!==raw)throw new Error('Browser storage write verification failed');
    lastPersistedFingerprint=nextFp;
    return true;
  }catch(e){
    try{
      if(priorCurrent===null)localStorage.removeItem(CURRENT);else localStorage.setItem(CURRENT,priorCurrent);
      if(priorPrev===null)localStorage.removeItem(PREVIOUS);else localStorage.setItem(PREVIOUS,priorPrev);
      if(priorPrevMod===null)localStorage.removeItem(PREVIOUS+'.modified');else localStorage.setItem(PREVIOUS+'.modified',priorPrevMod);
    }catch(rollbackErr){}
    throw e;
  }
};

store.previous=function(){
  if(native){
    try{
      const info=JSON.parse(root.Native.previousState()||'{}');
      return {available:!!info.available,modified:Number(info.modified)||null,text:typeof info.state==='string'?info.state:'',error:info.error||null};
    }catch(e){return {available:false,modified:null,text:'',error:e.message};}
  }
  try{
    const raw=localStorage.getItem(PREVIOUS);
    const modified=Number(localStorage.getItem(PREVIOUS+'.modified'))||null;
    return raw?{available:true,modified,text:raw,error:null}:{available:false,modified:null,text:'',error:null};
  }catch(e){return {available:false,modified:null,text:'',error:e.message};}
};

// Restores a validated previous workspace atomically. If the current workspace failed to load,
// it is archived in quarantine instead of clobbering the recovery slot with unreadable data.
store.restorePrevious=function(text){
  const parsed=JSON.parse(text);
  root.ForgeEngine.migrate(parsed);
  root.ForgeEngine.validate(parsed);
  const canonical=JSON.stringify(parsed);
  if(native){
    const result=root.Native.restorePrevious(canonical);
    if(result!=='ok')throw new Error(result||'The recovery copy could not be restored.');
    store.locked=false;store.error=null;store.diagnosis=null;store.rawUnreadable=null;
    lastPersistedFingerprint=fingerprint(parsed);
    return parsed;
  }
  const priorCurrent=localStorage.getItem(CURRENT);
  const priorPrev=localStorage.getItem(PREVIOUS);
  const priorPrevMod=localStorage.getItem(PREVIOUS+'.modified');
  try{
    if(store.locked){
      archiveQuarantineLocal(store.rawUnreadable||priorCurrent,'before-restore-previous: '+(store.error||'locked'));
    }else{
      keepPrevious(priorCurrent);
    }
    localStorage.setItem(CURRENT,canonical);
    const readBack=localStorage.getItem(CURRENT);
    if(readBack!==canonical)throw new Error('Restored workspace read-back verification failed.');
    const check=JSON.parse(readBack);
    root.ForgeEngine.validate(check);
    store.locked=false;store.error=null;store.diagnosis=null;store.rawUnreadable=null;
    lastPersistedFingerprint=fingerprint(parsed);
    return parsed;
  }catch(e){
    try{
      if(priorCurrent===null)localStorage.removeItem(CURRENT);else localStorage.setItem(CURRENT,priorCurrent);
      if(priorPrev===null)localStorage.removeItem(PREVIOUS);else localStorage.setItem(PREVIOUS,priorPrev);
      if(priorPrevMod===null)localStorage.removeItem(PREVIOUS+'.modified');else localStorage.setItem(PREVIOUS+'.modified',priorPrevMod);
    }catch(rollbackErr){}
    throw e;
  }
};

// Atomically validates, persists, and verifies a replacement state (backup import, target restore,
// explicit record salvage, or explicit user-confirmed reset) before mutating in-memory store.state.
store.replaceState=function(nextState,options={}){
  const candidate=root.ForgeEngine.clone(nextState);
  root.ForgeEngine.migrate(candidate);
  root.ForgeEngine.validate(candidate);
  candidate.updatedAt=Date.now();
  const canonical=JSON.stringify(candidate);
  const reason=options.reason||'replace-state';
  if(native){
    if(store.locked){
      if(typeof root.Native.replaceLockedState==='function'){
        const res=root.Native.replaceLockedState(canonical,reason);
        if(res!=='ok')throw new Error(res||'Could not persist recovered workspace.');
      }else{
        if(typeof root.Native.quarantineCurrent==='function'){
          const qRes=root.Native.quarantineCurrent(reason);
          if(qRes!=='ok')throw new Error(qRes||'Could not quarantine unreadable workspace.');
        }
        if(typeof root.Native.setWriteLock==='function')root.Native.setWriteLock(false);
        const res=root.Native.saveState(canonical);
        if(res!=='ok'){
          if(typeof root.Native.setWriteLock==='function')root.Native.setWriteLock(true);
          throw new Error(res||'SQLite save failed');
        }
      }
    }else{
      const res=root.Native.saveState(canonical);
      if(res!=='ok')throw new Error(res||'SQLite save failed');
    }
    store.state=candidate;
    store.locked=false;store.error=null;store.diagnosis=null;store.rawUnreadable=null;
    lastPersistedFingerprint=fingerprint(candidate);
    return candidate;
  }
  const priorCurrent=localStorage.getItem(CURRENT);
  const priorPrev=localStorage.getItem(PREVIOUS);
  const priorPrevMod=localStorage.getItem(PREVIOUS+'.modified');
  try{
    if(store.locked){
      archiveQuarantineLocal(store.rawUnreadable||priorCurrent,reason+': '+(store.error||'locked'));
    }else{
      keepPrevious(priorCurrent);
    }
    localStorage.setItem(CURRENT,canonical);
    const readBack=localStorage.getItem(CURRENT);
    if(readBack!==canonical)throw new Error('Workspace persistence verification failed.');
    root.ForgeEngine.validate(JSON.parse(readBack));
    store.state=candidate;
    store.locked=false;store.error=null;store.diagnosis=null;store.rawUnreadable=null;
    lastPersistedFingerprint=fingerprint(candidate);
    return candidate;
  }catch(e){
    try{
      if(priorCurrent===null)localStorage.removeItem(CURRENT);else localStorage.setItem(CURRENT,priorCurrent);
      if(priorPrev===null)localStorage.removeItem(PREVIOUS);else localStorage.setItem(PREVIOUS,priorPrev);
      if(priorPrevMod===null)localStorage.removeItem(PREVIOUS+'.modified');else localStorage.setItem(PREVIOUS+'.modified',priorPrevMod);
    }catch(rollbackErr){}
    throw e;
  }
};

store.permissions=function(){
  if(!native)return {notifications:false,exact:false,native:false};
  try{return JSON.parse(root.Native.permissions());}catch(e){return {native:true,notifications:false,exact:false};}
};
root.ForgeStore=store;
})(window);
