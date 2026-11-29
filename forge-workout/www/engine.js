/* Pure workout engine. Shared by Android, browser preview and Node tests. */
(function(root){
'use strict';
const GROUPS={
  PRESS:['ROW_PULL','REAR_SHOULDER','BI','ABS','LEG_ISO'],
  OHP:['ROW_PULL','BI','ABS','LEG_ISO'],
  LATERAL:['ROW_PULL','BI','ABS','LEG_ISO','WRIST'],
  TRI:['ROW_PULL','BI','REAR_SHOULDER','ABS','LEG_ISO'],
  BI:['PRESS','TRI','REAR_SHOULDER','ABS','LEG_ISO'],
  ROW_PULL:['PRESS','TRI','OHP','LATERAL','ABS','LEG_ISO'],
  REAR_SHOULDER:['PRESS','TRI','BI','ABS','LEG_ISO','WRIST'],
  LEG_ISO:['PRESS','TRI','BI','ROW_PULL','REAR_SHOULDER','OHP','LATERAL','WRIST','ABS','LEG_ISO'],
  LUNGES:['ABS','WRIST'],
  ABS:[], WRIST:['PRESS','TRI','LATERAL','REAR_SHOULDER','LEG_ISO','ABS','LUNGES'], SOLO:[]
};
const clone = x=>JSON.parse(JSON.stringify(x));
const uid = ()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const ex = (s,id)=>s.exercises.find(e=>e.id===id);
const key = (a,b)=>[a,b].sort().join('|');
const number = (v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
const rounded = n=>Math.round(n*100)/100;
// Absolute input safety limits. These are the only limits applied to an explicitly
// entered manual target; the exercise min/max range governs AUTOMATIC progression only.
const LIMITS={weight:{min:0,max:1000},reps:{min:1,max:3600}};
function canPair(s,a,b){
  if(a.id===b.id) return false;
  const ga=a.pairGroup||a.group, gb=b.pairGroup||b.group;
  if(ga==='SOLO'||gb==='SOLO'||[a.id,b.id,a.sourceId,b.sourceId].some(id=>['deadlift','squats','farmer-carries'].includes(id)))return false;
  const k=key(a.id,b.id);
  if(Object.prototype.hasOwnProperty.call(s.pairOverrides,k))return s.pairOverrides[k]===true;
  const is=(x,id)=>x.id===id||x.sourceId===id;
  const either=(id,predicate)=>(is(a,id)&&predicate(b))||(is(b,id)&&predicate(a));
  if(either('plank',x=>['push-ups','dips','overhead-press'].some(id=>is(x,id))))return false;
  if(either('leg-raises',x=>(x.pairGroup||x.group)==='LEG_ISO'||is(x,'pull-ups')))return false;
  if(ga==='ABS'&&gb==='ABS')return false;
  return (GROUPS[ga]||[]).includes(gb)||(GROUPS[gb]||[]).includes(ga);
}
function loadable(s,e){
  const cfg=s.settings;
  if(e.equipment==='barbell'){
    let vals=new Set([Math.round(number(cfg.barWeight,20)*100)]);
    for(const p of cfg.plates){
      const next=new Set();
      for(const v of vals)for(let count=0;count<=Math.min(12,p.pairs);count++){
        const w=v+Math.round(p.weight*200)*count;if(w<=100000)next.add(w);
      }
      vals=next;
    }
    return [...vals].sort((a,b)=>a-b).map(v=>v/100);
  }
  const field=e.type==='bodyweight'?'addedLoads':{dumbbell:'dumbbells',cable:'cables',machine:'machines',bodyweight:'addedLoads'}[e.equipment];
  return [...new Set((cfg[field]||cfg.addedLoads).map(Number))].filter(v=>v>=0&&Number.isFinite(v)).sort((a,b)=>a-b);
}
function roundWeight(s,e,w,mode='nearest'){
  const vals=loadable(s,e); if(!vals.length)return rounded(Math.max(0,w));
  if(mode==='down')return vals.filter(v=>v<=w+0.001).pop()??vals[0];
  if(mode==='up')return vals.find(v=>v>=w-0.001)??vals[vals.length-1];
  return vals.reduce((best,v)=>Math.abs(v-w)<Math.abs(best-w)?v:best,vals[0]);
}
function target(s,e){
  const t=s.targets[e.id]||{weight:null,reps:e.min};
  // A manual override is an explicit user decision. It is preserved exactly: never
  // rounded onto equipment, never clamped to the exercise range, never replaced by a
  // suggestion. Only the absolute input limits below apply.
  if(t.manual===true&&t.weight!==null&&Number.isFinite(Number(t.weight))){
    const weight=Math.max(LIMITS.weight.min,Math.min(LIMITS.weight.max,Number(t.weight)));
    const reps=Math.max(LIMITS.reps.min,Math.min(LIMITS.reps.max,Math.round(number(t.reps,e.min))));
    return {weight,reps,configured:true,manual:true,loadable:loadable(s,e).some(v=>Math.abs(v-weight)<.001)};
  }
  const weight=roundWeight(s,e,t.weight===null?e.suggested:t.weight);
  return {weight,reps:Math.max(e.min,Math.min(e.max,number(t.reps,e.min))),configured:t.weight!==null,manual:false,
    loadable:loadable(s,e).some(v=>Math.abs(v-weight)<.001)};
}
function isManual(s,id){return s.targets[id]?.manual===true;}
/* ---- Progression recommendations: one persisted record per exercise ----
   Every record is tied to the completed performance that generated it
   (sourceSessionId) plus a signature of the proposal. Decisions are stored on the
   record, never inferred from target state:
     pending   — never decided; outstanding
     deferred  — the user postponed it; still outstanding (resurfaces before the next workout)
     accepted  — the target was applied at decisionAt; the same proposal is never asked again
     rejected  — the target stayed unchanged; that proposal stays suppressed until a
                 NEW qualifying completed performance (a different sourceSessionId)
   `accepted:false` is only a compatibility mirror for unknown/legacy readers and never
   distinguishes pending from rejected.
   Timestamps record the USER's timeline and are never rewritten by recalculation:
     createdAt        when this proposal was first generated
     decidedAt        when the current accept/reject decision was made (null while deferred)
     deferredAt       when the user deferred it (cleared when they accept/reject it)
     rejectedAt       when the user rejected it
     manualOverrideAt set when an ACCEPTED proposal's target was later edited by hand;
                      the acceptance itself stays accepted (it did happen) */
const DECISIONS=['pending','accepted','rejected','deferred'];
function suggestionSignature(q,id){return [id,q.kind,rounded(q.weight),Math.round(q.reps),q.sourceSessionId].join('|');}
function decided(q){return q.decision==='accepted'||q.decision==='rejected';}
function outstanding(q){return q.decision==='pending'||q.decision==='deferred';}
/* A proposal that was decided is only reopened by a different completed performance. */
function staleDecision(prev,q){return !!prev&&decided(prev)&&prev.sourceSessionId!==q.sourceSessionId;}
function normalizeSuggestion(q){return {...q,decision:DECISIONS.includes(q.decision)?q.decision:(q.accepted===true?'accepted':'pending'),decidedAt:Number.isFinite(q.decidedAt)?q.decidedAt:null};}
function adoptDecision(prev,q){
  if(!prev)return q;
  const same=prev.signature===q.signature||(prev.sourceSessionId===q.sourceSessionId&&prev.kind===q.kind&&prev.weight===q.weight&&prev.reps===q.reps);
  if(!same)return q; // a materially different proposal is a new decision
  // Same proposal: keep the decision and the timestamps that say when the user made it.
  // Recalculation must not move a deferral or a rejection forward in time.
  const out={...q,decision:prev.decision,decidedAt:prev.decidedAt??null};
  // createdAt answers "when did this proposal first appear?", so adoption keeps the
  // original moment instead of restamping it with the recalculation time. A genuinely new
  // proposal never reaches this function, so it still gets a fresh createdAt.
  if(Number.isFinite(prev.createdAt))out.createdAt=prev.createdAt;
  for(const f of ['deferredAt','rejectedAt','manualOverrideAt','targetSnapshot'])if(prev[f]!==undefined)out[f]=prev[f];
  if(prev.decision!=='rejected')delete out.rejectedAt;
  if(prev.decision!=='deferred')delete out.deferredAt;
  return out;
}
/* One record per exercise, and only for a completed performance: an exercise that was
   skipped, substituted away, left without confirmed working sets, or deleted never
   replaces or retires the record of the session that really did produce it. */
function recordSuggestions(s,session,now=Date.now()){
  const stored=s.suggestions||(s.suggestions={});
  for(const en of session.entries){
    const e=ex(s,en.exerciseId);if(!e||en.skipped)continue;
    const sug=suggestion(s,e,session);if(!sug)continue;
    const q=normalizeSuggestion({...sug,sourceSessionId:session.id,createdAt:now});
    q.signature=suggestionSignature(q,e.id);
    stored[e.id]=adoptDecision(stored[e.id],q);
  }
  retireSuggestions(s);
}
/* Retire records whose exercise no longer exists, or whose generating performance is no
   longer a complete performance — e.g. after history editing lowered its sets. Decisions
   that still describe the latest complete performance are always kept. */
function retireSuggestions(s){
  const stored=s.suggestions;if(!stored)return;
  for(const [id,q] of Object.entries(stored)){
    const e=ex(s,id);
    if(!e){delete stored[id];continue;}
    if(!sourceIsCurrent(s,e,q))delete stored[id];
  }
}
function sourceIsCurrent(s,e,q){
  const session=s.sessions.find(x=>x.id===q.sourceSessionId);if(!session)return false;
  const history=exerciseHistory(s,e.id);
  if(!history.length)return false;
  return history[history.length-1].session.id===session.id;
}
/* Recalculation must never erase a decision: a decision made for the same performance
   and the same proposal is recognised by content, not by object identity. */
function recomputeSuggestions(s,now=Date.now()){
  const stored=s.suggestions||(s.suggestions={});
  const seen=new Set();
  // A record whose source performance is no longer in the history cannot be verified; it
  // is retired before recalculation so a later qualifying performance starts cleanly.
  // Records for exercises with a live source are never removed here, even without history.
  for(const [id,q] of Object.entries(stored)){
    if(q.notQualifying)continue;
    if(!s.sessions.some(x=>x.id===q.sourceSessionId))delete stored[id];
  }
  for(const e of s.exercises){
    const last=exerciseHistory(s,e.id).pop();
    if(!last){continue;}
    seen.add(e.id);
    const sug=suggestion(s,e,last.session);if(!sug)continue;
    const q=normalizeSuggestion({...sug,sourceSessionId:last.session.id,createdAt:now});
    q.signature=suggestionSignature(q,e.id);
    const prev=stored[e.id];
    if(!prev||prev.signature!==q.signature){
      if(!prev||!sourceIsCurrent(s,e,prev)||staleDecision(prev,q))stored[e.id]=q;
      else stored[e.id]=adoptDecision(prev,q);
    }
  }
  for(const id of Object.keys(stored))if(!seen.has(id))delete stored[id];
  retireSuggestions(s);
  return stored;
}
function outstandingSuggestions(s){return Object.values(s.suggestions||{}).filter(outstanding);}
function findSuggestion(s,id){return s.suggestions?.[id]||null;}
// Explicit user-entered target. Validates absolute limits and keeps the entered values.
function setTarget(s,e,weight,reps){
  const w=Number(weight),r=Number(reps);
  const unit=e.type==='timed'?'seconds':'reps';
  if(!Number.isFinite(w)||weight===''||weight===null)return {error:'Enter a weight between '+LIMITS.weight.min+' and '+LIMITS.weight.max+' kg.'};
  if(w<LIMITS.weight.min||w>LIMITS.weight.max)return {error:'Weights must be between '+LIMITS.weight.min+' and '+LIMITS.weight.max+' kg.'};
  if(reps===''||reps===null||!Number.isFinite(r)||!Number.isInteger(r))return {error:'Enter a whole number of '+unit+'.'};
  if(r<LIMITS.reps.min||r>LIMITS.reps.max)return {error:'Target '+unit+' must be between '+LIMITS.reps.min+' and '+LIMITS.reps.max+'.'};
  const stored={weight:rounded(w),reps:r,manual:true,overriddenAt:Date.now()};
  s.targets[e.id]=stored;
  // An explicit choice settles an OUTSTANDING proposal as rejected: the decision is
  // persisted instead of merely deleting the card, so recalculation cannot re-ask it. The
  // record stays until a new qualifying performance generates a new proposal.
  // A proposal that was already accepted keeps that decision: the acceptance really did
  // happen and was applied, so a later manual edit is recorded alongside it
  // (manualOverrideAt) instead of rewriting history as a rejection. Both states suppress
  // the proposal equally, so nothing is re-asked either way.
  const record=s.suggestions?.[e.id];
  let settled=false;
  if(record&&outstanding(record)){
    const at=Date.now();
    record.decision='rejected';record.accepted=false;
    record.decidedAt=at;record.rejectedAt=at;
    delete record.deferredAt;
    record.targetSnapshot={weight:stored.weight,reps:stored.reps};
    record.decisionNote='manual target kept';
    settled=true;
  }else if(record&&record.decision==='accepted'){
    record.manualOverrideAt=Date.now();
  }
  return {ok:true,target:{...stored},outsideRange:r<e.min||r>e.max,loadable:loadable(s,e).some(v=>Math.abs(v-stored.weight)<.001),settled};
}
function rest(s,e){return e.rest===null||e.rest===undefined?s.settings.rest:e.rest;}
function makeEntries(s,selected){
  return s.exercises.filter(e=>e.active&&e.primary&&selected.includes(e.block)).sort((a,b)=>a.order-b.order).map(e=>{
    const t=target(s,e);
    return {id:uid(),exerciseId:e.id,sourceId:e.id,pairGroup:e.group,sets:e.sets,targetWeight:t.weight,targetReps:t.reps,manualTarget:t.manual===true,skipped:false};
  });
}
function planEntries(s,entries,records=[]){
  const pending=entries.filter(en=>!en.skipped).map(en=>{
    const e=ex(s,en.exerciseId);if(!e)return null;
    const done=records.filter(r=>!r.warmup&&r.entryId===en.id).length;
    return {...e,...en,id:e.id,entryId:en.id,remaining:Math.max(0,en.sets-done),done};
  }).filter(e=>e&&e.remaining>0).sort((a,b)=>Number(b.compound)-Number(a.compound)||a.order-b.order);
  const groups=[];const pool=[...pending];
  while(pool.length){
    const a=pool.shift();let group=[a];
    const candidates=pool.filter(b=>canPair(s,a,b)).sort((b,c)=>
      Number(c.remaining===a.remaining)-Number(b.remaining===a.remaining)||Math.abs(a.remaining-b.remaining)-Math.abs(a.remaining-c.remaining)||Number(c.compound)-Number(b.compound)||b.order-c.order);
    if(candidates.length){group.push(candidates[0]);pool.splice(pool.indexOf(candidates[0]),1);}
    if(s.settings.triples&&group.length===2){
      const c=pool.filter(x=>group.every(g=>canPair(s,g,x))).sort((b,c)=>Number(c.remaining===a.remaining)-Number(b.remaining===a.remaining)||b.order-c.order)[0];
      if(c){group.push(c);pool.splice(pool.indexOf(c),1);}
    }
    groups.push(group);
  }
  const queue=[];let warmupSeconds=0;
  for(let g=0;g<groups.length;g++){
    const group=groups[g];
    for(const e of group){
      if(s.settings.warmups&&e.warmup&&e.done===0){
        const ramps=[[.4,8],[.6,5],[.8,3]];
        for(let wi=0;wi<ramps.length;wi++){
          if(records.some(r=>r.warmup&&r.entryId===e.entryId&&r.setIndex===wi+1))continue;
          const weight=roundWeight(s,e,e.targetWeight*ramps[wi][0],'down');
          const task={id:uid(),entryId:e.entryId,exerciseId:e.id,setIndex:wi+1,sets:3,warmup:true,
            weight,reps:ramps[wi][1],min:e.min,max:e.max,kind:'warmup',group:g,restAfter:s.settings.warmupRest};
          queue.push(task);warmupSeconds+=task.reps*3+task.restAfter;
        }
      }
    }
    const rounds=Math.max(...group.map(e=>e.remaining));
    for(let r=0;r<rounds;r++){
      const active=group.filter(e=>r<e.remaining);
      for(let i=0;i<active.length;i++){
        const e=active[i]; const last=i===active.length-1;
        // A manual target below the normal range is judged against the target the user
        // actually chose, so an intentional low target is never flagged as a failure.
        const floor=e.manualTarget?Math.min(e.min,Math.max(1,Math.round(number(e.targetReps,e.min)))):e.min;
        queue.push({id:uid(),entryId:e.entryId,exerciseId:e.id,setIndex:e.done+r+1,sets:e.sets,warmup:false,
          weight:e.targetWeight,reps:e.targetReps,min:floor,max:e.max,manualTarget:e.manualTarget===true,
          kind:group.length===3?'triple':group.length===2?'superset':'straight',transition:!last,
          group:g,restAfter:last?Math.max(...active.map(x=>rest(s,x))):s.settings.transition});
      }
    }
  }
  const workSeconds=queue.reduce((a,t)=>a+(ex(s,t.exerciseId).type==='timed'&&!t.warmup?t.reps:t.reps*3),0);
  const seconds=queue.reduce((a,t)=>a+t.restAfter,workSeconds)+pending.length*10;
  const straightSeconds=pending.reduce((a,e)=>a+e.remaining*((e.type==='timed'?e.targetReps:e.targetReps*3)+rest(s,e)),warmupSeconds)+pending.length*10;
  return {queue,groups:groups.map(g=>g.map(e=>e.entryId)),seconds,straightSeconds,savedSeconds:Math.max(0,straightSeconds-seconds),workingSets:pending.reduce((a,e)=>a+e.remaining,0)};
}
function plan(s,selected,budget=null){
  let entries=makeEntries(s,selected);let result=planEntries(s,entries);const dropped=[];
  if(budget&&budget>0){
    while(result.seconds>budget*60&&entries.length>1){
      const candidates=[...entries].sort((a,b)=>{
        const ea=ex(s,a.exerciseId),eb=ex(s,b.exerciseId);
        return Number(ea.compound)-Number(eb.compound)||eb.priority-ea.priority||eb.order-ea.order;
      });
      const drop=candidates[0];entries=entries.filter(x=>x.id!==drop.id);dropped.push(drop.exerciseId);result=planEntries(s,entries);
    }
  }
  return {...result,entries,dropped,overBudget:!!budget&&result.seconds>budget*60};
}
function newSession(s,planned){
  return {id:uid(),startedAt:Date.now(),endedAt:null,blocks:clone(s.settings.selectedBlocks),entries:clone(planned.entries),
    queue:clone(planned.queue),records:[],timer:null,workTimer:null,pendingLogId:null,note:'',estimateSeconds:planned.seconds,
    straightSeconds:planned.straightSeconds,dropped:planned.dropped||[],exerciseSnapshot:Object.fromEntries(s.exercises.map(e=>[e.id,clone(e)]))};
}
function bodyweight(s,at=Date.now()){
  return s.bodyweights.filter(b=>b.date<=localDate(at)).sort((a,b)=>b.date.localeCompare(a.date))[0]?.weight??null;
}
function completeSet(s,actual=null){
  const session=s.session;if(!session||!session.queue.length)return null;
  // The work countdown owns the current timed task until it finishes or is cancelled.
  if(session.workTimer)return null;
  const task=session.queue[0],e=ex(s,task.exerciseId);
  // A timed exercise is never logged without its work countdown: the elapsed duration
  // comes from startWork()/finishWork(). Weighted and rep-based sets never use it.
  if(e&&e.type==='timed'&&!task.warmup&&!actual)return null;
  session.queue.shift();
  const elapsed=actual&&Number.isFinite(Number(actual.reps))?Math.max(0,Math.min(LIMITS.reps.max,Math.round(Number(actual.reps)))):null;
  const reps=elapsed===null?task.reps:elapsed;
  const rec={...clone(task),id:uid(),task:clone(task),at:Date.now(),weight:task.weight,reps,
    plannedReps:task.reps,early:!!(actual&&actual.early)&&reps<task.reps,
    confirmed:false,rir:null,note:'',failed:false,bodyweight:bodyweight(s)};
  session.records.push(rec);session.pendingLogId=rec.id;
  session.timer={deadline:Date.now()+task.restAfter*1000,total:task.restAfter,kind:task.warmup?'warmup':task.transition?'transition':'rest'};
  return rec;
}
/* ---- Work timer: times a timed exercise. Separate from the rest/transition timer. ---- */
function startWork(s,at=Date.now()){
  const session=s.session;if(!session)return {error:'No active workout.'};
  if(session.workTimer)return {error:'A work timer is already running.'};
  if(session.pendingLogId)return {error:'Confirm the set you just finished first.'};
  if(session.timer)return {error:'Your rest timer is still running. Skip it before starting the next set.'};
  const task=session.queue[0];if(!task)return {error:'No sets left in this workout.'};
  const e=ex(s,task.exerciseId);if(!e)return {error:'This exercise is no longer available.'};
  if(e.type!=='timed'||task.warmup)return {error:'This set is not timed by the clock. Use Set done.'};
  const total=Math.max(1,Math.min(LIMITS.reps.max,Math.round(number(task.reps,e.min))));
  const timer={deadline:Math.round(at)+total*1000,total,startedAt:Math.round(at),taskId:task.id,entryId:task.entryId,exerciseId:e.id};
  session.workTimer=timer;
  return {ok:true,timer:{...timer},exercise:e,total};
}
/* Ends the work countdown, logs the ACTUAL elapsed seconds and starts the normal rest
   timer. Clearing workTimer first makes a duplicate completion callback a no-op. */
function finishWork(s,options={}){
  const session=s.session,timer=session&&session.workTimer;
  if(!timer)return null;
  const at=Number.isFinite(Number(options.at))?Number(options.at):Date.now();
  let seconds;
  if(options.elapsed!==null&&options.elapsed!==undefined&&options.elapsed!==''&&Number.isFinite(Number(options.elapsed))){
    seconds=Math.round(Number(options.elapsed));
  }else{
    const started=timer.deadline-timer.total*1000;
    seconds=Math.round((Math.min(at,timer.deadline)-started)/1000);
  }
  seconds=Math.max(0,Math.min(timer.total,Math.min(LIMITS.reps.max,seconds)));
  session.workTimer=null;
  const rec=completeSet(s,{reps:seconds,early:seconds<timer.total});
  return rec?{record:rec,seconds,early:rec.early}:null;
}
function cancelWork(s){
  const session=s.session;if(!session||!session.workTimer)return false;
  session.workTimer=null;return true;
}
function undoSet(s){
  const session=s.session;if(!session||!session.records.length)return false;
  const rec=session.records.pop();
  const en=session.entries.find(x=>x.id===rec.entryId);
  // A task whose entry was skipped or substituted away after the set was logged must not
  // re-enter the queue; the record is still undone without resurrecting skipped work.
  if(en&&!en.skipped)session.queue.unshift(clone(rec.task));
  session.pendingLogId=null;session.timer=null;session.workTimer=null;return true;
}
function fullRecords(session,id){
  const en=session.entries.find(e=>e.exerciseId===id);
  if(!en)return null;
  const recs=session.records.filter(r=>r.exerciseId===id&&!r.warmup&&r.confirmed);
  if(recs.length<en.sets)return null;
  return {entry:en,records:recs.slice(0,en.sets)};
}
function exerciseHistory(s,id){
  return s.sessions.filter(x=>fullRecords(x,id)).sort((a,b)=>a.startedAt-b.startedAt).map(x=>({session:x,...fullRecords(x,id)}));
}
function lastRecords(s,id){return [...s.sessions].sort((a,b)=>b.startedAt-a.startedAt).map(x=>x.records.filter(r=>r.exerciseId===id&&!r.warmup&&r.confirmed)).find(r=>r.length)||[];}
/* The benchmark for a set is the target that was in effect for THAT session: a manually
   selected rep target is judged against itself, never against the exercise's default
   range. Automatic targets keep their existing per-set floor (the record's own min, which
   planEntries derives from the exercise range and the manual choice alike), so automatic
   progression is unaffected. */
function targetRepsFor(entry,records,e){
  if(entry&&entry.manualTarget===true)return Math.round(number(entry.targetReps,e.min));
  return null;
}
function belowTarget(record,manualReps,e){
  if(record.failed)return true;
  return record.reps<(manualReps??record.min??e.min);
}
function missed(e,records,manualReps=null){return records.filter(r=>belowTarget(r,manualReps,e)).length>=Math.ceil(records.length/2);}
/* Progression is evaluated against the target that was actually in effect for the session.
   A manually selected target is its own benchmark (its weight and its reps); an automatic
   target keeps using the exercise's default range exactly as before. */
function benchmark(e,entry,records){
  const manual=!!entry&&entry.manualTarget===true;
  const reps=manual?targetRepsFor(entry,records,e):null;
  return {manual,base:number(entry&&entry.targetWeight,0),reps:manual?reps:number(entry&&entry.targetReps,e.min),
    // A manual target is the ceiling the user chose; the default tests against the range top.
    top:manual?reps:e.max,
    // A manual target is a single point, not a range: the chosen reps are both the ceiling
    // the user must reach and the rep target a deload/hold must preserve. Automatic
    // proposals keep the exercise minimum, so their maths are unchanged.
    floor:manual?reps:e.min};
}
function suggestion(s,e,session){
  const current=fullRecords(session,e.id);if(!current)return null;
  const {entry,records}=current;
  const b=benchmark(e,entry,records);
  const base=b.base;const reps=b.reps;const top=b.top;const floor=b.floor;
  const prev=exerciseHistory(s,e.id).filter(x=>x.session.id!==session.id&&x.session.startedAt<session.startedAt).pop();
  const obj={sessionId:session.id,exerciseId:e.id,weight:base,reps,kind:'hold',accepted:false,reason:'Repeat this load and build clean reps.'};
  // Two consecutive missed sessions are still required; a skipped or incomplete exercise
  // never appears in the history, so it can neither cause nor reset a deload.
  if(missed(e,records,b.manual?reps:null)){
    const prevMissed=prev&&missed(e,prev.records,targetRepsFor(prev.entry,prev.records,e));
    if(prevMissed){
      const reduced=roundWeight(s,e,base*.9,'down');
      // The reduction is taken from the target the user actually lifted, and the reps the
      // user chose are preserved rather than reset to the exercise minimum.
      obj.kind='deload';obj.weight=reduced;obj.reps=floor;
      obj.reason='Below the '+(b.manual?'target of '+reps+(e.type==='timed'?' seconds':' reps'):'minimum')+' on at least half your sets twice in a row. Consider a 10% deload.';
      if(reduced>=base)obj.reason+=' Your equipment cannot load a lighter weight; use an easier variation.';
    }else obj.reason=(b.manual?'Target of '+reps+(e.type==='timed'?' seconds':' reps')+' missed':'Minimum missed')+'. Repeat this load; skipped and incomplete exercises never count as misses.';
    return obj;
  }
  const isTop=records.every(r=>r.reps>=top&&!r.failed&&r.weight>=base);
  if(e.type==='timed'&&e.id!=='farmer-carries'&&e.max>e.min){
    // Unchanged timed progression: it only fires once the declared target itself is met.
    // A manual target above the default maximum is judged by `isTop` further down, so
    // reaching only the default ceiling never counts as completing a longer chosen hold.
    if(records.every(r=>r.reps>=reps)&&reps<e.max){obj.kind='time';obj.reps=Math.min(e.max,reps+5);obj.reason='All timed sets completed. Add 5 seconds next session.';return obj;}
    if(!isTop){obj.reason='Keep this duration until every set is complete.';return obj;}
    obj.kind='variation';obj.reason='Time ceiling reached. Add load or choose a harder variation.';return obj;
  }
  if(!isTop){
    const minDone=Math.min(...records.map(r=>r.reps));
    obj.reps=Math.min(top,Math.max(floor,Math.min(reps+1,minDone+1)));
    obj.kind=obj.reps>reps?'reps':'hold';obj.reason='Keep the load. Aim for '+obj.reps+(e.type==='timed'?' seconds':' reps')+' on every set.';
    return obj;
  }
  obj.reps=top;
  // The RIR hold is judged against the same benchmark as everything else: a manual target
  // was only "reached" when its own reps were met, and the previous session counts as held
  // only if it met that target too.
  const prevTop=prev?targetRepsFor(prev.entry,prev.records,e)??e.max:null;
  const previousHeld=prev&&prev.entry.targetWeight===base&&prev.records.every(r=>r.reps>=prevTop&&r.weight>=base)&&prev.records.some(r=>r.rir===0);
  if(records.some(r=>r.rir===0)&&!previousHeld){obj.reason='Top of range, but 0 reps in reserve. Hold this load for one more session.';return obj;}
  // A manual target was not "achieved" unless its own reps were met, so it never earns the
  // double increment; the increase itself is still the exercise's normal increment.
  const double=!b.manual&&e.type!=='timed'&&records.every(r=>r.reps>=e.max+2);const inc=e.increment*(double?2:1);
  let load=Math.min(...records.map(r=>r.weight));
  const bw=e.type==='bodyweight'?bodyweight(s,session.startedAt):0;
  if(load===0&&(!bw||bw===0)){
    obj.kind='variation';obj.weight=roundWeight(s,e,e.increment,'up');obj.reps=floor;
    obj.reason='All sets at the top. Consider added load or a harder variation. Log body weight to enforce the 5% total-load cap.';return obj;
  }
  const cap=load+(load+(bw||0))*s.settings.safeJump/100;
  const desired=load+inc;
  const next=loadable(s,e).filter(w=>w>load+.001&&w<=cap+.001&&w<=desired+.001).pop();
  if(next===undefined){
    obj.weight=load;obj.reason='Top of range reached, but the next loadable step exceeds your '+s.settings.safeJump+'% safe-jump cap. Edit the target to override.';return obj;
  }
  obj.kind='raise';obj.weight=next;obj.reps=floor;
  obj.reason=(double?'Every set beat the ceiling by 2+ reps. Double increment, capped at '+s.settings.safeJump+'%.':b.manual?'Every set reached your '+reps+(e.type==='timed'?'-second':' -rep')+' target. Raise to the next safe, loadable weight.':'Every set reached the top of the range. Raise to the next safe, loadable weight.')+(e.type==='bodyweight'?' Added weight; total load includes your body weight.':'');
  return obj;
}
function finishSession(s){
  const session=s.session;if(!session)return null;
  session.records.forEach(r=>{r.confirmed=true;r.failed=r.failed||(!r.warmup&&r.reps<(r.min||ex(s,r.exerciseId).min));});
  session.endedAt=Date.now();session.durationSeconds=Math.max(0,Math.round((session.endedAt-session.startedAt)/1000));
  session.timer=null;session.workTimer=null;session.pendingLogId=null;
  session.queue=[];
  session.records.forEach(r=>{delete r.task;});
  session.exerciseSnapshot=Object.fromEntries(session.entries.map(en=>[en.exerciseId,session.exerciseSnapshot[en.exerciseId]]));
  s.sessions.push(clone(session));
  // One record per exercise, tied to this performance, never overwriting a decision for
  // an existing proposal or an exercise that has no completed work in this session.
  recordSuggestions(s,session,Date.now());
  s.session=null;return session;
}
function accept(s,id,weight=null,reps=null){
  // Accepting a proposal is an automatic-origin target, not a manual override: it keeps
  // normal rounding/clamping behaviour. Only an explicit edit is marked manual.
  const sug=findSuggestion(s,id);if(!sug||!outstanding(sug))return false;
  s.targets[id]={weight:weight===null?sug.weight:weight,reps:reps===null?sug.reps:reps,manual:false};
  sug.decision='accepted';sug.accepted=true;sug.decidedAt=Date.now();
  sug.targetSnapshot={weight:s.targets[id].weight,reps:s.targets[id].reps};
  delete sug.deferredAt;
  return true;
}
/* The user postponed the proposal. It stays outstanding and keeps its identity, so it is
   never regenerated as a "new" prompt; it simply resurfaces before the next workout. */
function defer(s,id){
  const sug=findSuggestion(s,id);if(!sug||!outstanding(sug))return false;
  sug.decision='deferred';sug.accepted=false;sug.deferredAt=Date.now();sug.decidedAt=null;
  return true;
}
/* The user declined the proposal. The target stays exactly as it is. Rejection is stored
   on the record and only reopened by a different completed performance. Like accept() and
   defer(), rejection decides an OUTSTANDING proposal only: a record that is already
   accepted or rejected is left untouched (a stale or repeated call cannot rewrite it). */
function reject(s,id){
  const sug=findSuggestion(s,id);if(!sug||!outstanding(sug))return false;
  const t=target(s,ex(s,id));
  const at=Date.now();
  sug.decision='rejected';sug.accepted=false;sug.rejectedAt=at;sug.decidedAt=at;
  sug.targetSnapshot={weight:t.weight,reps:t.reps};
  delete sug.deferredAt;
  return true;
}
function substitute(s,entryId){
  const sess=s.session,en=sess?.entries.find(x=>x.id===entryId);if(!en)return {error:'No exercise to replace.'};
  const original=ex(s,en.sourceId);const candidates=original.substitutes||[];
  const used=new Set(sess.entries.map(x=>x.exerciseId));
  const next=candidates.find(id=>!used.has(id)&&ex(s,id)?.active);
  if(!next)return {error:'No unused substitutes left. Edit the substitute list or skip today.'};
  en.skipped=true;const e=ex(s,next),t=target(s,e);
  const replacement={id:uid(),exerciseId:e.id,sourceId:en.sourceId,pairGroup:en.pairGroup,sets:e.sets,
    targetWeight:t.weight,targetReps:t.reps,manualTarget:t.manual===true,skipped:false};
  sess.entries.push(replacement);sess.exerciseSnapshot[e.id]=clone(e);
  sess.queue=planEntries(s,sess.entries,sess.records).queue;
  return {exercise:e,entry:replacement,needsWeight:!t.configured};
}
function skip(s,entryId){
  const en=s.session.entries.find(x=>x.id===entryId);if(!en)return;
  en.skipped=true;s.session.queue=planEntries(s,s.session.entries,s.session.records).queue;
}
function actualLoad(r,e){return r.weight+((e.type==='bodyweight'&&r.bodyweight)?r.bodyweight:0);}
function epley(weight,reps){return weight>0&&reps>0?weight*(1+reps/30):0;}
function stats(s,id){
  const e=ex(s,id);const hist=s.sessions.map(session=>({session,records:session.records.filter(r=>r.exerciseId===id&&!r.warmup&&r.confirmed)})).filter(x=>x.records.length).sort((a,b)=>a.session.startedAt-b.session.startedAt);
  const points=hist.map(({session,records})=>{const original=session.exerciseSnapshot?.[id]||e;return {date:session.endedAt||session.startedAt,
    weight:Math.max(...records.map(r=>r.weight)), reps:Math.max(...records.map(r=>r.reps)),
    e1rm:original.type==='timed'?0:Math.max(...records.map(r=>epley(actualLoad(r,original),r.reps))),
    volume:records.reduce((a,r)=>a+actualLoad(r,original)*r.reps,0),seconds:original.type==='timed'?Math.max(...records.map(r=>r.reps)):0};});
  return {points,prWeight:Math.max(0,...points.map(p=>p.weight)),prReps:Math.max(0,...points.map(p=>p.reps)),
    pr1rm:Math.max(0,...points.map(p=>p.e1rm)),prVolume:Math.max(0,...points.map(p=>p.volume))};
}
function stalled(s){
  return s.exercises.filter(e=>{
    const h=exerciseHistory(s,e.id).slice(-s.settings.stallSessions);if(h.length<s.settings.stallSessions)return false;
    const score=({records})=>Math.max(...records.map(r=>e.type==='timed'?r.reps*Math.max(1,r.weight):actualLoad(r,e)>0?epley(actualLoad(r,e),r.reps):r.reps));
    const first=score(h[0]);return h.slice(1).every(x=>score(x)<=first+.001);
  });
}
function weeklyVolume(s,now=Date.now()){
  const out={};for(const e of s.exercises)out[e.muscle]=0;
  for(const sess of s.sessions.filter(x=>(x.endedAt||x.startedAt)>=now-7*86400000)){
    for(const r of sess.records.filter(r=>!r.warmup&&r.confirmed)){const e=ex(s,r.exerciseId);if(e)out[e.muscle]=(out[e.muscle]||0)+1;}
  }return out;
}
function localDate(time=Date.now()){
  const d=new Date(time);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function streak(s){
  const days=new Set(s.sessions.filter(x=>x.records.some(r=>!r.warmup&&r.confirmed)).map(x=>localDate(x.endedAt||x.startedAt)));
  let d=new Date();d.setHours(12,0,0,0);if(!days.has(localDate(d)))d.setDate(d.getDate()-1);
  let count=0;while(days.has(localDate(d))){count++;d.setDate(d.getDate()-1);}return count;
}
/* Schema: version 2 adds persistent recommendation decisions (decision, sourceSessionId,
   signature, timestamps). Version 1 backups are migrated via explicit versioned steps:
   an old accepted:true becomes accepted; accepted:false becomes pending (unreviewed),
   never rejected. Decisions, manual targets, and unknown fields survive the round trip.
   Migration works on an isolated clone and validates before committing in place, so a
   failed migration never partially mutates the caller's workspace. */
const SCHEMA_MIN_VERSION=1,SCHEMA_CURRENT_VERSION=2;
const DEFAULT_SETTINGS=()=>({
  rest:90,transition:10,warmupRest:45,keepAwake:true,sound:true,vibrate:true,
  warmups:true,triples:false,effort:true,safeJump:5,stallSessions:3,
  barWeight:20,plates:[{weight:1.25,pairs:2},{weight:2.5,pairs:2},{weight:5,pairs:2},{weight:10,pairs:2},{weight:15,pairs:2},{weight:20,pairs:2}],
  dumbbells:[2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40],
  cables:Array.from({length:40},(_,i)=>5+i*2.5),
  machines:Array.from({length:30},(_,i)=>5+i*5),
  addedLoads:[0,1.25,2.5,5,7.5,10,12.5,15,17.5,20,25,30,35,40,45,50],
  reminders:{days:[],time:'18:00'},selectedBlocks:['chest','back'],budget:null
});
function fillOptionalDefaults(s){
  if(!s||typeof s!=='object'||Array.isArray(s))return s;
  if(s.pairOverrides===undefined)s.pairOverrides={};
  if(s.suggestions===undefined)s.suggestions={};
  if(s.sessions===undefined)s.sessions=[];
  if(s.session===undefined)s.session=null;
  if(s.bodyweights===undefined)s.bodyweights=[];
  if(Array.isArray(s.exercises)){
    for(const e of s.exercises){
      if(!e||typeof e!=='object'||Array.isArray(e))continue;
      if(e.note===undefined)e.note='';
      if(e.rest===undefined)e.rest=null;
      if(e.substitutes===undefined)e.substitutes=[];
      if(e.compound===undefined)e.compound=false;
      if(e.warmup===undefined)e.warmup=false;
      if(e.primary===undefined)e.primary=true;
      if(e.active===undefined)e.active=true;
      if(e.priority===undefined)e.priority=e.compound?1:2;
      if(e.suggested===undefined)e.suggested=e.equipment==='bodyweight'?0:10;
    }
    if(s.targets&&typeof s.targets==='object'&&!Array.isArray(s.targets)){
      for(const e of s.exercises){
        if(!e||typeof e.id!=='string'||['__proto__','constructor','prototype'].includes(e.id))continue;
        if(!Object.prototype.hasOwnProperty.call(s.targets,e.id)){
          s.targets[e.id]={weight:e.equipment==='bodyweight'?0:null,reps:Number.isInteger(e.min)&&e.min>=1?e.min:8};
        }else if(s.targets[e.id]&&typeof s.targets[e.id]==='object'&&!Array.isArray(s.targets[e.id])&&s.targets[e.id].weight===undefined){
          s.targets[e.id].weight=e.equipment==='bodyweight'&&s.targets[e.id].manual!==true?0:null;
        }
      }
    }
  }
  if(s.settings&&typeof s.settings==='object'&&!Array.isArray(s.settings)){
    const defs=DEFAULT_SETTINGS();
    for(const [k,v] of Object.entries(defs)){
      if(s.settings[k]===undefined)s.settings[k]=v;
    }
    if(s.settings.reminders&&typeof s.settings.reminders==='object'&&!Array.isArray(s.settings.reminders)){
      if(s.settings.reminders.days===undefined)s.settings.reminders.days=[];
      if(s.settings.reminders.time===undefined)s.settings.reminders.time='18:00';
    }
  }
  if(Array.isArray(s.sessions)){
    for(const sess of s.sessions){
      if(!sess||typeof sess!=='object'||Array.isArray(sess))continue;
      if(sess.queue===undefined)sess.queue=[];
      if(sess.pendingLogId===undefined)sess.pendingLogId=null;
      if(sess.timer===undefined)sess.timer=null;
      if(sess.note===undefined)sess.note='';
      if(sess.blocks===undefined)sess.blocks=[];
      if(Array.isArray(sess.entries))for(const en of sess.entries){if(en&&typeof en==='object'&&en.skipped===undefined)en.skipped=false;}
      if(Array.isArray(sess.records))for(const r of sess.records){
        if(!r||typeof r!=='object')continue;
        if(r.confirmed===undefined)r.confirmed=true;
        if(r.warmup===undefined)r.warmup=false;
        if(r.rir===undefined)r.rir=null;
        if(r.note===undefined)r.note='';
        if(r.failed===undefined)r.failed=false;
      }
    }
  }
  if(s.session&&typeof s.session==='object'&&!Array.isArray(s.session)){
    const sess=s.session;
    if(sess.pendingLogId===undefined)sess.pendingLogId=null;
    if(sess.timer===undefined)sess.timer=null;
    if(sess.note===undefined)sess.note='';
    if(Array.isArray(sess.entries))for(const en of sess.entries){if(en&&typeof en==='object'&&en.skipped===undefined)en.skipped=false;}
    if(Array.isArray(sess.records))for(const r of sess.records){
      if(!r||typeof r!=='object')continue;
      if(r.confirmed===undefined)r.confirmed=false;
      if(r.warmup===undefined)r.warmup=false;
      if(r.rir===undefined)r.rir=null;
      if(r.note===undefined)r.note='';
      if(r.failed===undefined)r.failed=false;
    }
  }
  return s;
}
function migrateV1ToV2(s){
  const stored=s.suggestions;
  if(stored&&typeof stored==='object'&&!Array.isArray(stored)){
    for(const [id,q] of Object.entries(stored)){
      if(!q||typeof q!=='object'||Array.isArray(q))continue;
      const normalized=normalizeSuggestion(q);
      if(q.decision&&DECISIONS.includes(q.decision))normalized.decision=q.decision;
      else normalized.decision=q.accepted===true?'accepted':'pending';
      normalized.accepted=(normalized.decision==='accepted');
      if(typeof normalized.sourceSessionId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(normalized.sourceSessionId)){
        normalized.sourceSessionId=(typeof q.sessionId==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(q.sessionId))?q.sessionId:null;
      }
      if(!normalized.acceptedAt)normalized.acceptedAt=normalized.decision==='accepted'?normalized.decidedAt??null:null;
      stored[id]=normalized;
    }
  }
  s.version=2;
  return s;
}
const MIGRATIONS={1:migrateV1ToV2};
function migrate(s,now=Date.now()){
  if(!s||typeof s!=='object'||Array.isArray(s))throw new Error('Invalid backup: workspace must be a JSON object');
  if(!Number.isInteger(s.version)||s.version<SCHEMA_MIN_VERSION||s.version>SCHEMA_CURRENT_VERSION){
    const err=new Error('Invalid backup: unsupported version');
    err.code='UNSUPPORTED_VERSION';
    throw err;
  }
  const working=clone(s);
  fillOptionalDefaults(working);
  while(working.version<SCHEMA_CURRENT_VERSION){
    const step=MIGRATIONS[working.version];
    if(!step)throw new Error('Invalid backup: missing migration step from version '+working.version);
    const prevVersion=working.version;
    step(working,now);
    if(working.version<=prevVersion)throw new Error('Invalid backup: migration did not advance from version '+prevVersion);
  }
  validate(working);
  for(const k of Object.keys(s)){
    if(!Object.prototype.hasOwnProperty.call(working,k))delete s[k];
  }
  Object.assign(s,working);
  return s;
}
function validate(s){
  const fail=msg=>{throw new Error('Invalid backup: '+msg);};
  if(!s||typeof s!=='object'||Array.isArray(s)||(s.version!==1&&s.version!==2))fail('unsupported version');
  if(!Array.isArray(s.exercises)||s.exercises.length<1||s.exercises.length>1000)fail('exercise list');
  const ids=new Set();
  const finite=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
  for(const e of s.exercises){
    if(!e||typeof e!=='object'||typeof e.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(e.id)||['__proto__','constructor','prototype'].includes(e.id)||ids.has(e.id))fail('exercise IDs');ids.add(e.id);
    if(typeof e.name!=='string'||!e.name.trim()||e.name.length>200||typeof e.muscle!=='string'||!e.muscle.trim()||e.muscle.length>80||(e.note!==undefined&&(typeof e.note!=='string'||e.note.length>2000))||!['chest','back','legs','abs','shoulders','forearms'].includes(e.block)||!Number.isFinite(e.order)||!['weighted','bodyweight','timed'].includes(e.type)||!Object.keys(GROUPS).includes(e.group)||!['barbell','dumbbell','cable','machine','bodyweight'].includes(e.equipment))fail('exercise fields');
    if(!Number.isInteger(e.sets)||!Number.isInteger(e.min)||!Number.isInteger(e.max)||!finite(e.sets,1,20)||!finite(e.min,1,3600)||!finite(e.max,e.min,3600)||!finite(e.increment,.01,100)||(e.priority!==undefined&&!finite(e.priority,1,3)))fail('ranges');
    if(e.rest!==null&&e.rest!==undefined&&!finite(e.rest,0,1800))fail('rest');
    if(e.equipmentTag!==undefined&&(typeof e.equipmentTag!=='string'||e.equipmentTag.length>120))fail('equipment tag');
    if(e.substitutes!==undefined&&(!Array.isArray(e.substitutes)||e.substitutes.some(x=>typeof x!=='string')))fail('substitutes');
  }
  for(const e of s.exercises)if((e.substitutes||[]).some(id=>!ids.has(id)||id===e.id))fail('unknown substitute');
  if(!s.settings||typeof s.settings!=='object'||Array.isArray(s.settings)||!s.targets||typeof s.targets!=='object'||Array.isArray(s.targets)||(s.pairOverrides!==undefined&&(!s.pairOverrides||typeof s.pairOverrides!=='object'||Array.isArray(s.pairOverrides)))||(s.suggestions!==undefined&&(!s.suggestions||typeof s.suggestions!=='object'||Array.isArray(s.suggestions)))||(s.sessions!==undefined&&(!Array.isArray(s.sessions)||s.sessions.length>10000))||(s.bodyweights!==undefined&&!Array.isArray(s.bodyweights)))fail('missing data');
  for(const id of ids){
    const t=s.targets[id];
    if(!t||typeof t!=='object'||Array.isArray(t)||(t.weight!==null&&!finite(t.weight,0,1000))||!Number.isInteger(t.reps)||!finite(t.reps,1,3600))fail('targets');
    // Manual overrides are stored with an explicit flag; older backups simply omit it.
    if(t.manual!==undefined&&typeof t.manual!=='boolean')fail('targets');
    if(t.overriddenAt!==undefined&&t.overriddenAt!==null&&!finite(t.overriddenAt,0,1e14))fail('targets');
  }
  for(const [k,v] of Object.entries(s.pairOverrides||{})){const pair=k.split('|');if(pair.length!==2||pair.some(id=>!ids.has(id))||typeof v!=='boolean')fail('pairing override');}
  for(const [id,q] of Object.entries(s.suggestions||{})){
    if(!ids.has(id)||!q||typeof q!=='object'||q.exerciseId!==id||!['hold','raise','reps','time','deload','variation'].includes(q.kind)||!finite(q.weight,0,1000)||!finite(q.reps,1,3600)||typeof q.reason!=='string'||typeof q.accepted!=='boolean')fail('progression suggestion');
    if(s.version===2){
      if(!DECISIONS.includes(q.decision))fail('progression decision');
      if(q.accepted!==(q.decision==='accepted'))fail('progression decision flag');
      if(q.sourceSessionId!==null&&q.sourceSessionId!==undefined&&(typeof q.sourceSessionId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(q.sourceSessionId)))fail('progression source');
      if(q.signature!==undefined&&typeof q.signature!=='string')fail('progression signature');
      for(const f of ['createdAt','decidedAt','deferredAt','rejectedAt','manualOverrideAt'])if(q[f]!==null&&q[f]!==undefined&&!finite(q[f],0,1e14))fail('progression timestamps');
    }
  }
  const cfg=s.settings;
  for(const f of ['keepAwake','sound','vibrate','warmups','triples','effort'])if(cfg[f]!==undefined&&typeof cfg[f]!=='boolean')fail('training preferences');
  for(const field of ['dumbbells','cables','machines','addedLoads'])if(!Array.isArray(cfg[field])||!cfg[field].length||cfg[field].length>1000||cfg[field].some(x=>!finite(x,0,1000)))fail('equipment weights');
  if(!Array.isArray(cfg.plates)||cfg.plates.length>20||cfg.plates.some(p=>!p||!finite(p.weight,.1,100)||!Number.isInteger(p.pairs)||p.pairs<0||p.pairs>12)||!finite(cfg.barWeight,0,100))fail('plates');
  for(const f of ['rest','transition','warmupRest'])if(cfg[f]!==undefined&&!finite(cfg[f],0,1800))fail('timer settings');
  if((cfg.safeJump!==undefined&&!finite(cfg.safeJump,0,100))||(cfg.stallSessions!==undefined&&!finite(cfg.stallSessions,2,20))||(cfg.selectedBlocks!==undefined&&(!Array.isArray(cfg.selectedBlocks)||cfg.selectedBlocks.some(id=>!['chest','back','legs','abs','shoulders','forearms'].includes(id))))||(cfg.budget!==null&&cfg.budget!==undefined&&!finite(cfg.budget,5,240))||(cfg.reminders!==undefined&&(!cfg.reminders||!Array.isArray(cfg.reminders.days)||cfg.reminders.days.some(d=>!Number.isInteger(d)||d<0||d>6)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(cfg.reminders.time))))fail('settings');
  for(const b of (s.bodyweights||[]))if(!b||!finite(b.weight,1,500)||!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!Number.isFinite(new Date(b.date+'T12:00:00').getTime()))fail('bodyweight log');
  for(const sess of [...(s.sessions||[]),...(s.session?[s.session]:[])]){
    const isActive=sess===s.session;
    const queue=sess&&sess.queue===undefined&&!isActive?[]:sess&&sess.queue;
    if(!sess||typeof sess!=='object'||typeof sess.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(sess.id)||!Array.isArray(sess.blocks)||sess.blocks.some(id=>!['chest','back','legs','abs','shoulders','forearms'].includes(id))||!finite(sess.startedAt,0,1e14)||!Array.isArray(sess.entries)||!Array.isArray(sess.records)||!Array.isArray(queue))fail('session');
    for(const en of sess.entries){
      if(!en||!ids.has(en.exerciseId)||!ids.has(en.sourceId)||!Number.isInteger(en.sets)||!finite(en.sets,1,20)||typeof en.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(en.id)||typeof en.skipped!=='boolean'||!finite(en.targetWeight,0,1000)||!finite(en.targetReps,1,3600))fail('session exercise');
      if(en.manualTarget!==undefined&&typeof en.manualTarget!=='boolean')fail('session exercise');
    }
    for(const r of [...sess.records,...queue])if(!r||!ids.has(r.exerciseId)||!finite(r.weight,0,1000)||!finite(r.reps,0,3600)||typeof r.entryId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(r.entryId)||!sess.entries.some(en=>en.id===r.entryId))fail('set data');
    for(const r of sess.records)if(typeof r.confirmed!=='boolean'||typeof r.warmup!=='boolean'||(r.rir!==null&&r.rir!==undefined&&(!Number.isInteger(r.rir)||r.rir<0||r.rir>3))||(r.note!==undefined&&typeof r.note!=='string'))fail('logged set');
    if(isActive&&sess.records.some(r=>!r.task||typeof r.task.exerciseId!=='string'))fail('active set undo data');
    if(sess.pendingLogId!==null&&sess.pendingLogId!==undefined&&!sess.records.some(r=>r.id===sess.pendingLogId))fail('pending log');
    if(sess.timer&&(!finite(sess.timer.deadline,0,1e14)||!finite(sess.timer.total,0,86400)))fail('active timer');
    if(sess.workTimer){
      const w=sess.workTimer;
      if(typeof w.taskId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(w.taskId)||typeof w.entryId!=='string'||!finite(w.deadline,0,1e14)||!finite(w.total,1,3600)||!finite(w.startedAt,0,1e14))fail('active work timer');
      if(sess.timer)fail('overlapping rest and work timers');
    }
    for(const r of sess.records)if(r.early!==undefined&&typeof r.early!=='boolean')fail('logged set');
  }
  return true;
}
function validTargetRecord(t){
  const finite=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
  if(!t||typeof t!=='object'||Array.isArray(t))return false;
  if(t.weight!==null&&t.weight!==undefined&&!finite(t.weight,0,1000))return false;
  if(!Number.isInteger(t.reps)||!finite(t.reps,1,3600))return false;
  if(t.manual!==undefined&&typeof t.manual!=='boolean')return false;
  if(t.overriddenAt!==undefined&&t.overriddenAt!==null&&!finite(t.overriddenAt,0,1e14))return false;
  return true;
}
function validExerciseRecord(e){
  const finite=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
  if(!e||typeof e!=='object'||Array.isArray(e))return false;
  if(typeof e.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(e.id)||['__proto__','constructor','prototype'].includes(e.id))return false;
  if(typeof e.name!=='string'||!e.name.trim()||e.name.length>200||typeof e.muscle!=='string'||!e.muscle.trim()||e.muscle.length>80)return false;
  if(e.note!==undefined&&(typeof e.note!=='string'||e.note.length>2000))return false;
  if(!['chest','back','legs','abs','shoulders','forearms'].includes(e.block)||!Number.isFinite(e.order)||!['weighted','bodyweight','timed'].includes(e.type)||!Object.keys(GROUPS).includes(e.group)||!['barbell','dumbbell','cable','machine','bodyweight'].includes(e.equipment))return false;
  if(!Number.isInteger(e.sets)||!Number.isInteger(e.min)||!Number.isInteger(e.max)||!finite(e.sets,1,20)||!finite(e.min,1,3600)||!finite(e.max,e.min,3600)||!finite(e.increment,.01,100)||(e.priority!==undefined&&!finite(e.priority,1,3)))return false;
  if(e.rest!==null&&e.rest!==undefined&&!finite(e.rest,0,1800))return false;
  if(e.equipmentTag!==undefined&&(typeof e.equipmentTag!=='string'||e.equipmentTag.length>120))return false;
  return true;
}
function validSessionRecord(sess,ids,isActive=false){
  const finite=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
  if(!sess||typeof sess!=='object'||Array.isArray(sess))return false;
  if(typeof sess.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(sess.id))return false;
  const blocks=sess.blocks===undefined?[]:sess.blocks;
  const queue=sess.queue===undefined&&!isActive?[]:sess.queue;
  if(!Array.isArray(blocks)||blocks.some(id=>!['chest','back','legs','abs','shoulders','forearms'].includes(id)))return false;
  if(!finite(sess.startedAt,0,1e14)||!Array.isArray(sess.entries)||!Array.isArray(sess.records)||!Array.isArray(queue))return false;
  for(const en of sess.entries){
    if(!en||typeof en!=='object'||!ids.has(en.exerciseId)||!ids.has(en.sourceId)||!Number.isInteger(en.sets)||!finite(en.sets,1,20)||typeof en.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(en.id)||(en.skipped!==undefined&&typeof en.skipped!=='boolean')||!finite(en.targetWeight,0,1000)||!finite(en.targetReps,1,3600))return false;
    if(en.manualTarget!==undefined&&typeof en.manualTarget!=='boolean')return false;
  }
  for(const r of [...sess.records,...queue]){
    if(!r||typeof r!=='object'||!ids.has(r.exerciseId)||!finite(r.weight,0,1000)||!finite(r.reps,0,3600)||typeof r.entryId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(r.entryId)||!sess.entries.some(en=>en.id===r.entryId))return false;
  }
  for(const r of sess.records){
    if((r.confirmed!==undefined&&typeof r.confirmed!=='boolean')||(r.warmup!==undefined&&typeof r.warmup!=='boolean')||(r.rir!==null&&r.rir!==undefined&&(!Number.isInteger(r.rir)||r.rir<0||r.rir>3))||(r.note!==undefined&&typeof r.note!=='string')||(r.early!==undefined&&typeof r.early!=='boolean'))return false;
  }
  if(isActive&&sess.records.some(r=>!r.task||typeof r.task.exerciseId!=='string'))return false;
  if(sess.pendingLogId!==null&&sess.pendingLogId!==undefined&&!sess.records.some(r=>r.id===sess.pendingLogId))return false;
  if(sess.timer&&(!finite(sess.timer.deadline,0,1e14)||!finite(sess.timer.total,0,86400)))return false;
  if(sess.workTimer){
    const w=sess.workTimer;
    if(typeof w.taskId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(w.taskId)||typeof w.entryId!=='string'||!finite(w.deadline,0,1e14)||!finite(w.total,1,3600)||!finite(w.startedAt,0,1e14))return false;
    if(sess.timer)return false;
  }
  return true;
}
/**
 * Classifies a raw workspace string without mutating anything.
 * Categories:
 *   - 'valid'               current schema, passes validation (including unknown/missing-optional fields)
 *   - 'migrated'            older supported schema, cleanly migrated and validated
 *   - 'corrupt-json'        genuinely corrupt JSON syntax
 *   - 'storage-read-error'  native SQLite read error sentinel
 *   - 'invalid-document'    JSON parsed, but root is not an object or lacks core structure
 *   - 'unsupported-version' missing, non-integer, or unsupported schema version
 *   - 'invalid-records'     supported schema version with one or more invalid individual records
 */
function inspectWorkspace(raw){
  if(typeof raw!=='string'){
    return {ok:false,category:'corrupt-json',error:'Workspace data is not a JSON string.',issues:[],canSalvage:false};
  }
  let parsed;
  try{
    parsed=JSON.parse(raw);
  }catch(e){
    return {ok:false,category:'corrupt-json',error:'Corrupt JSON: '+e.message,issues:[],canSalvage:false};
  }
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)){
    return {ok:false,category:'invalid-document',error:'Invalid backup: workspace must be a JSON object',issues:[],canSalvage:false};
  }
  if(parsed.storageError===true){
    return {ok:false,category:'storage-read-error',error:'SQLite storage read error'+(parsed.nativeError?': '+parsed.nativeError:'.'),issues:[],canSalvage:false};
  }
  if(!Number.isInteger(parsed.version)||parsed.version<SCHEMA_MIN_VERSION||parsed.version>SCHEMA_CURRENT_VERSION){
    const newer=Number.isInteger(parsed.version)&&parsed.version>SCHEMA_CURRENT_VERSION;
    return {
      ok:false,
      category:'unsupported-version',
      version:parsed.version,
      newerVersion:newer,
      error:newer
        ? 'Invalid backup: unsupported version (saved by newer Forge schema v'+parsed.version+'; this build supports v'+SCHEMA_MIN_VERSION+'–v'+SCHEMA_CURRENT_VERSION+')'
        : 'Invalid backup: unsupported version',
      issues:[],
      canSalvage:false
    };
  }
  try{
    const candidate=clone(parsed);
    const fromVersion=candidate.version;
    migrate(candidate);
    return {
      ok:true,
      category:fromVersion<SCHEMA_CURRENT_VERSION?'migrated':'valid',
      migratedFrom:fromVersion<SCHEMA_CURRENT_VERSION?fromVersion:null,
      state:candidate,
      error:null,
      issues:[],
      canSalvage:false
    };
  }catch(err){
    if(!Array.isArray(parsed.exercises)||parsed.exercises.length===0){
      return {ok:false,category:'invalid-document',error:err.message,issues:[],canSalvage:false};
    }
    const report=buildSalvagePlan(parsed);
    return {
      ok:false,
      category:'invalid-records',
      error:err.message,
      issues:report.issues,
      salvageSummary:report.summary,
      canSalvage:report.recoverable
    };
  }
}
function loadWorkspace(raw){return inspectWorkspace(raw);}
/**
 * Builds an explicit user-confirmable salvage plan when individual records are invalid.
 * Never called automatically on boot; only invoked when the user confirms recovery.
 */
function buildSalvagePlan(parsed){
  const issues=[];
  const exercises=[];
  const ids=new Set();
  if(Array.isArray(parsed.exercises)){
    for(let i=0;i<parsed.exercises.length;i++){
      const e=parsed.exercises[i];
      if(validExerciseRecord(e)&&!ids.has(e.id)){
        const copy=clone(e);
        exercises.push(copy);
        ids.add(copy.id);
      }else{
        issues.push({section:'exercises',id:e&&typeof e.id==='string'?e.id:'index-'+i,reason:'Invalid exercise definition'});
      }
    }
  }
  if(!exercises.length){
    return {recoverable:false,issues,summary:null,state:null};
  }
  for(const e of exercises){
    if(!Array.isArray(e.substitutes)){
      if(e.substitutes!==undefined)issues.push({section:'substitutes',id:e.id,reason:'Malformed substitutes list'});
      e.substitutes=[];
    }else{
      const validSubs=e.substitutes.filter(subId=>typeof subId==='string'&&ids.has(subId)&&subId!==e.id);
      if(validSubs.length!==e.substitutes.length){
        issues.push({section:'substitutes',id:e.id,reason:'Removed unknown substitute reference'});
      }
      e.substitutes=validSubs;
    }
  }
  const targets={};
  let validManualTargets=0,validConfiguredTargets=0;
  const rawTargets=(parsed.targets&&typeof parsed.targets==='object'&&!Array.isArray(parsed.targets))?parsed.targets:{};
  if(parsed.targets!==undefined&&(!parsed.targets||typeof parsed.targets!=='object'||Array.isArray(parsed.targets))){
    issues.push({section:'targets',id:'root',reason:'Malformed targets container'});
  }
  for(const e of exercises){
    if(Object.prototype.hasOwnProperty.call(rawTargets,e.id)){
      const t=rawTargets[e.id];
      if(validTargetRecord(t)){
        const tc=clone(t);
        if(tc.weight===undefined)tc.weight=e.equipment==='bodyweight'&&tc.manual!==true?0:null;
        targets[e.id]=tc;
        if(tc.manual===true)validManualTargets++;
        else if(tc.weight!==null&&(e.equipment!=='bodyweight'||tc.weight!==0||tc.reps!==e.min))validConfiguredTargets++;
      }else{
        issues.push({section:'targets',id:e.id,reason:'Invalid target record'});
        targets[e.id]={weight:e.equipment==='bodyweight'?0:null,reps:e.min};
      }
    }else{
      targets[e.id]={weight:e.equipment==='bodyweight'?0:null,reps:e.min};
    }
  }
  const defs=DEFAULT_SETTINGS();
  const rawCfg=(parsed.settings&&typeof parsed.settings==='object'&&!Array.isArray(parsed.settings))?clone(parsed.settings):{};
  const finite=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
  for(const f of ['keepAwake','sound','vibrate','warmups','triples','effort']){
    if(typeof rawCfg[f]!=='boolean'){if(rawCfg[f]!==undefined)issues.push({section:'settings',id:f,reason:'Invalid boolean preference'});rawCfg[f]=defs[f];}
  }
  for(const field of ['dumbbells','cables','machines','addedLoads']){
    if(!Array.isArray(rawCfg[field])||!rawCfg[field].length||rawCfg[field].length>1000||rawCfg[field].some(x=>!finite(x,0,1000))){
      if(rawCfg[field]!==undefined)issues.push({section:'settings',id:field,reason:'Invalid equipment load list'});
      rawCfg[field]=defs[field];
    }
  }
  if(!Array.isArray(rawCfg.plates)||rawCfg.plates.length>20||rawCfg.plates.some(p=>!p||!finite(p.weight,.1,100)||!Number.isInteger(p.pairs)||p.pairs<0||p.pairs>12)){
    if(rawCfg.plates!==undefined)issues.push({section:'settings',id:'plates',reason:'Invalid plate configuration'});
    rawCfg.plates=defs.plates;
  }
  if(!finite(rawCfg.barWeight,0,100)){if(rawCfg.barWeight!==undefined)issues.push({section:'settings',id:'barWeight',reason:'Invalid bar weight'});rawCfg.barWeight=defs.barWeight;}
  for(const f of ['rest','transition','warmupRest']){
    if(!finite(rawCfg[f],0,1800)){if(rawCfg[f]!==undefined)issues.push({section:'settings',id:f,reason:'Invalid timer setting'});rawCfg[f]=defs[f];}
  }
  if(!finite(rawCfg.safeJump,0,100)){if(rawCfg.safeJump!==undefined)issues.push({section:'settings',id:'safeJump',reason:'Invalid safeJump'});rawCfg.safeJump=defs.safeJump;}
  if(!finite(rawCfg.stallSessions,2,20)){if(rawCfg.stallSessions!==undefined)issues.push({section:'settings',id:'stallSessions',reason:'Invalid stallSessions'});rawCfg.stallSessions=defs.stallSessions;}
  if(!Array.isArray(rawCfg.selectedBlocks)||rawCfg.selectedBlocks.some(id=>!['chest','back','legs','abs','shoulders','forearms'].includes(id))){
    if(rawCfg.selectedBlocks!==undefined)issues.push({section:'settings',id:'selectedBlocks',reason:'Invalid selectedBlocks'});
    rawCfg.selectedBlocks=defs.selectedBlocks;
  }
  if(rawCfg.budget!==null&&rawCfg.budget!==undefined&&!finite(rawCfg.budget,5,240)){
    issues.push({section:'settings',id:'budget',reason:'Invalid budget'});rawCfg.budget=null;
  }else if(rawCfg.budget===undefined){rawCfg.budget=null;}
  if(!rawCfg.reminders||!Array.isArray(rawCfg.reminders.days)||rawCfg.reminders.days.some(d=>!Number.isInteger(d)||d<0||d>6)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(rawCfg.reminders.time)){
    if(rawCfg.reminders!==undefined)issues.push({section:'settings',id:'reminders',reason:'Invalid reminders'});
    rawCfg.reminders=defs.reminders;
  }
  const pairOverrides={};
  if(parsed.pairOverrides&&typeof parsed.pairOverrides==='object'&&!Array.isArray(parsed.pairOverrides)){
    for(const [k,v] of Object.entries(parsed.pairOverrides)){
      const pair=k.split('|');
      if(pair.length===2&&pair.every(id=>ids.has(id))&&typeof v==='boolean')pairOverrides[k]=v;
      else issues.push({section:'pairOverrides',id:k,reason:'Invalid pairing override'});
    }
  }
  const bodyweights=[];
  if(Array.isArray(parsed.bodyweights)){
    for(let i=0;i<parsed.bodyweights.length;i++){
      const b=parsed.bodyweights[i];
      if(b&&finite(b.weight,1,500)&&/^\d{4}-\d{2}-\d{2}$/.test(b.date)&&Number.isFinite(new Date(b.date+'T12:00:00').getTime()))bodyweights.push(clone(b));
      else issues.push({section:'bodyweights',id:'index-'+i,reason:'Invalid bodyweight entry'});
    }
  }
  const sessions=[];
  if(Array.isArray(parsed.sessions)){
    for(let i=0;i<parsed.sessions.length;i++){
      const sess=parsed.sessions[i];
      if(validSessionRecord(sess,ids,false))sessions.push(clone(sess));
      else issues.push({section:'sessions',id:sess&&typeof sess.id==='string'?sess.id:'index-'+i,reason:'Invalid historical session'});
    }
  }
  let activeSession=null;
  if(parsed.session!==null&&parsed.session!==undefined){
    if(validSessionRecord(parsed.session,ids,true))activeSession=clone(parsed.session);
    else issues.push({section:'session',id:'active',reason:'Invalid active session state'});
  }
  const suggestions={};
  if(parsed.suggestions&&typeof parsed.suggestions==='object'&&!Array.isArray(parsed.suggestions)){
    for(const [id,q] of Object.entries(parsed.suggestions)){
      if(ids.has(id)&&q&&typeof q==='object'&&!Array.isArray(q)&&q.exerciseId===id&&['hold','raise','reps','time','deload','variation'].includes(q.kind)&&finite(q.weight,0,1000)&&finite(q.reps,1,3600)&&typeof q.reason==='string'&&(typeof q.accepted==='boolean'||DECISIONS.includes(q.decision))){
        const qc=clone(q);
        const dec=DECISIONS.includes(qc.decision)?qc.decision:(qc.accepted===true?'accepted':'pending');
        qc.decision=dec;
        qc.accepted=(dec==='accepted');
        if(qc.sourceSessionId!==null&&qc.sourceSessionId!==undefined&&(typeof qc.sourceSessionId!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(qc.sourceSessionId))){
          qc.sourceSessionId=(typeof qc.sessionId==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(qc.sessionId))?qc.sessionId:null;
        }
        for(const f of ['createdAt','decidedAt','deferredAt','rejectedAt','manualOverrideAt']){
          if(qc[f]!==null&&qc[f]!==undefined&&!finite(qc[f],0,1e14))delete qc[f];
        }
        if(qc.signature!==undefined&&typeof qc.signature!=='string')delete qc.signature;
        suggestions[id]=qc;
      }else{
        issues.push({section:'suggestions',id,reason:'Invalid progression suggestion'});
      }
    }
  }
  const base={};
  for(const [k,v] of Object.entries(parsed)){
    if(!['version','exercises','targets','settings','pairOverrides','bodyweights','sessions','session','suggestions'].includes(k)){
      base[k]=clone(v);
    }
  }
  const salvaged={
    ...base,
    version:parsed.version===1?1:2,
    createdAt:finite(parsed.createdAt,0,1e14)?parsed.createdAt:Date.now(),
    updatedAt:Date.now(),
    exercises,
    targets,
    suggestions,
    sessions,
    session:activeSession,
    bodyweights,
    pairOverrides,
    settings:rawCfg
  };
  try{
    migrate(salvaged);
    validate(salvaged);
    return {
      recoverable:true,
      issues,
      summary:{
        exercises:exercises.length,
        manualTargets:validManualTargets,
        configuredTargets:validConfiguredTargets,
        sessions:sessions.length,
        quarantinedRecordCount:issues.length
      },
      state:salvaged
    };
  }catch(e){
    return {recoverable:false,issues,summary:null,state:null};
  }
}
function salvageWorkspace(raw){
  const parsed=typeof raw==='string'?JSON.parse(raw):clone(raw);
  const plan=buildSalvagePlan(parsed);
  if(!plan.recoverable||!plan.state)throw new Error('Workspace could not be safely salvaged.');
  return plan;
}
const api={GROUPS,LIMITS,SCHEMA_MIN_VERSION,SCHEMA_CURRENT_VERSION,clone,uid,ex,key,canPair,loadable,roundWeight,target,isManual,setTarget,rest,makeEntries,planEntries,plan,newSession,bodyweight,completeSet,startWork,finishWork,cancelWork,undoSet,fullRecords,exerciseHistory,lastRecords,suggestion,finishSession,accept,substitute,skip,actualLoad,epley,stats,stalled,weeklyVolume,localDate,streak,validate,migrate,inspectWorkspace,loadWorkspace,salvageWorkspace,
  DECISIONS,suggestionSignature,outstanding,decided,normalizeSuggestion,recordSuggestions,retireSuggestions,recomputeSuggestions,outstandingSuggestions,findSuggestion,defer,reject};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForgeEngine=api;
})(typeof window!=='undefined'?window:globalThis);
