/* Target-only interchange. Never read display/clamped targets or copy a workspace record wholesale. */
(function(root){
'use strict';
const format='forge-targets', version=2, maxBytes=240000;
const modes=['manual','accepted','default','initial','incomplete-manual','legacy-manual','ambiguous'];
const forbidden=['__proto__','constructor','prototype'];
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id)&&!forbidden.includes(id);
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e14;
const manual=mode=>['manual','initial','incomplete-manual','legacy-manual'].includes(mode);
const ambiguous=mode=>['legacy-manual','incomplete-manual','ambiguous'].includes(mode);
const unit=e=>e.type==='timed'?'seconds':'reps';
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const bad=()=>{throw new Error('Invalid or duplicate target backup record.');};
const size=text=>{if(new Blob([text]).size>maxBytes)throw new Error('Target backup exceeds '+maxBytes+' UTF-8 bytes.');};
// JSON.parse discards duplicate member names, including escaped spellings. Reject
// them before normalization. Valid target envelopes have depth <= 3.
function parse(text){
  size(text);
  const doc=JSON.parse(text);
  const tokens=/"(?:[^"\\]|\\[\s\S])*"|[{}\[\]:,]|[^\s{}\[\]:,"]+/g,stack=[];
  let match;
  while((match=tokens.exec(text))){
    const token=match[0];
    if(token==='{'||token==='['){stack.push(token==='{'?new Set():null);if(stack.length>4)bad();}
    else if(token==='}'||token===']')stack.pop();
    else if(token[0]==='"'&&stack[stack.length-1]){
      let i=tokens.lastIndex;while(/[ \t\r\n]/.test(text[i]||''))i++;
      if(text[i]!==':')continue;
      const key=JSON.parse(token),seen=stack[stack.length-1];if(seen.has(key))bad();seen.add(key);
    }
  }
  return decode(doc);
}
function decode(doc){
  if(!doc||doc.format!==format||![1,version].includes(doc.version))throw new Error('Unsupported Forge target backup format or version.');
  size(JSON.stringify(doc));
  if(!validTime(doc.createdAt)||!Array.isArray(doc.targets)||doc.targets.length>1000||
     (own(doc,'workspaceVersion')&&(!Number.isInteger(doc.workspaceVersion)||doc.workspaceVersion<1||doc.workspaceVersion>1e6)))bad();
  const ids=new Set();
  const targets=doc.targets.map(t=>{
    if(!t||!validId(t.exerciseId)||ids.has(t.exerciseId)||!Number.isInteger(t.reps)||t.reps<1||t.reps>3600||
       (t.overriddenAt!==undefined&&!validTime(t.overriddenAt)))bad();
    ids.add(t.exerciseId);
    const v1=doc.version===1,mode=v1?'manual':t.mode;
    if(!modes.includes(mode)||(v1?t.manual!==true:!['seconds','reps'].includes(t.unit)))bad();
    if(t.weight===null){if(!['default','incomplete-manual','ambiguous'].includes(mode))bad();}
    else if(!Number.isFinite(t.weight)||t.weight<0||t.weight>1000||mode==='incomplete-manual')bad();
    const row={exerciseId:t.exerciseId,mode,weight:t.weight,reps:t.reps};
    if(!v1)row.unit=t.unit;
    if(t.overriddenAt!==undefined)row.overriddenAt=t.overriddenAt;
    return row;
  });
  const clean={format,version:doc.version,createdAt:doc.createdAt};
  if(own(doc,'workspaceVersion'))clean.workspaceVersion=doc.workspaceVersion;
  clean.targets=targets;
  return clean;
}
function classify(state,e,t=state.targets[e.id]){
  if(t.manual===true&&t.weight===null)return 'incomplete-manual';
  if(modes.includes(t.provenance)&&manual(t.provenance)===(t.manual===true))return t.provenance;
  if(t.manual===true)return 'legacy-manual'; // old setTarget also stored autofilled starting loads
  const q=state.suggestions?.[e.id];
  if(t.weight!==null&&(q?.decision==='accepted'||q?.accepted===true)&&q.targetSnapshot?.weight===t.weight&&q.targetSnapshot?.reps===t.reps)return 'accepted';
  if(t.manual!==false&&t.weight===null&&t.reps===e.min)return 'default';
  return 'ambiguous'; // particularly legacy bodyweight 0 × minimum
}
function create(state,createdAt=Date.now()){
  const targets=state.exercises.map(e=>{
    const t=state.targets[e.id], row={exerciseId:e.id,mode:classify(state,e,t),weight:t.weight,reps:t.reps,unit:unit(e)};
    if(t.overriddenAt!=null)row.overriddenAt=t.overriddenAt;
    return row;
  });
  return decode({format,version,createdAt,workspaceVersion:state.version,targets});
}
function merge(state,backup,{resetDefaults=false}={}){
  if(state.session)throw new Error('Finish your active workout before restoring targets.');
  const doc=typeof backup==='string'?parse(backup):decode(backup);
  const known=new Map(state.exercises.map(e=>[e.id,e])), targets={...state.targets};
  const result={matched:0,changed:0,unchanged:0,skipped:0,ambiguous:0,defaultResets:0,typeMismatches:0,unknownIds:[],mismatchIds:[]};
  for(const t of doc.targets){
    const {exerciseId,weight,reps,mode,overriddenAt}=t,e=known.get(exerciseId);
    if(!e){result.skipped++;result.unknownIds.push(exerciseId);continue;}
    if(t.unit!==undefined&&t.unit!==unit(e)){result.skipped++;result.typeMismatches++;result.mismatchIds.push(exerciseId);continue;}
    const current=targets[exerciseId],currentMode=classify(state,e,current);
    result.matched++;
    if(ambiguous(mode))result.ambiguous++;
    if(mode==='default'&&currentMode!=='default'){
      result.defaultResets++;
      if(!resetDefaults){result.unchanged++;continue;}
    }
    if(currentMode===mode&&current.weight===weight&&current.reps===reps&&(current.overriddenAt??undefined)===overriddenAt){result.unchanged++;continue;}
    const next={...current,weight,reps,manual:manual(mode),provenance:mode};
    if(overriddenAt===undefined)delete next.overriddenAt;else next.overriddenAt=overriddenAt;
    targets[exerciseId]=next;result.changed++;
  }
  return {...result,state:{...state,targets}};
}
// Keep the currently deployed v1 relay working until the wire protocol changes.
function legacySnapshot(state,createdAt=Date.now()){
  return {format,version:1,createdAt,workspaceVersion:state.version,targets:create(state,createdAt).targets
    .filter(t=>manual(t.mode)&&t.weight!==null).map(({exerciseId,weight,reps,overriddenAt})=>({exerciseId,weight,reps,manual:true,overriddenAt}))};
}
const api={legacySnapshot,format,version,maxBytes,create,decode,parse,merge,classify};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForgeTargetBackup=api;
})(typeof window==='undefined'?globalThis:window);
