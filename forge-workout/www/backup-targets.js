/* Target-only backup. Generated/default targets are intentionally omitted. */
(function(root){
'use strict';
const format='forge-targets', version=1;
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
const validTime=n=>Number.isFinite(n)&&n>=0&&n<=1e14;
function decode(doc){
  if(!doc||doc.format!==format||doc.version!==version)throw new Error('Unsupported Forge target backup format or version.');
  if(!validTime(doc.createdAt)||!Array.isArray(doc.targets)||doc.targets.length>1000)throw new Error('Invalid target backup.');
  const ids=new Set();
  for(const t of doc.targets){
    if(!t||!validId(t.exerciseId)||ids.has(t.exerciseId)||t.manual!==true||!Number.isFinite(t.weight)||t.weight<0||t.weight>1000
      ||!Number.isInteger(t.reps)||t.reps<1||t.reps>3600||(t.overriddenAt!==undefined&&!validTime(t.overriddenAt)))throw new Error('Invalid or duplicate target record.');
    ids.add(t.exerciseId);
  }
  return doc;
}
function create(state,createdAt=Date.now()){
  const targets=[];
  for(const e of state.exercises){
    const t=state.targets[e.id];
    if(t?.manual===true&&t.weight!==null)targets.push({exerciseId:e.id,weight:t.weight,reps:t.reps,manual:true,overriddenAt:t.overriddenAt});
  }
  return decode({format,version,createdAt,workspaceVersion:state.version,targets});
}
function merge(state,doc){
  decode(doc);
  if(state.session)throw new Error('Finish your active workout before restoring targets.');
  const known=new Set(state.exercises.map(e=>e.id)), targets={...state.targets};
  let matched=0, skipped=0;
  for(const t of doc.targets){
    if(!known.has(t.exerciseId)){skipped++;continue;}
    const {exerciseId,weight,reps,manual,overriddenAt}=t;
    const next={...targets[exerciseId],weight,reps,manual};
    if(overriddenAt===undefined)delete next.overriddenAt;else next.overriddenAt=overriddenAt;
    targets[exerciseId]=next;matched++;
  }
  return {state:{...state,targets},matched,skipped};
}
const api={format,create,decode,merge};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForgeTargetBackup=api;
})(typeof window==='undefined'?globalThis:window);
