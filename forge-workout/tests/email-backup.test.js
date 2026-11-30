'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const vm=require('node:vm');
const fs=require('node:fs');
const p=require('node:path');
const B=require('../www/backup-targets');
const E=require('../www/engine');
const {createState}=require('../www/seed');

test('raw targets keep exact values and distinguish seeds, ambiguous legacy and accepted provenance',()=>{
  const s=createState();
  s.targets['bench-press']={manual:true,weight:143.625,reps:13,overriddenAt:500};
  s.targets['incline-bench']={manual:false,weight:25,reps:9};
  const get=id=>B.create(s,123).targets.find(t=>t.exerciseId===id);
  assert.deepEqual(get('bench-press'),{exerciseId:'bench-press',weight:143.625,reps:13,unit:'reps',mode:'legacy-manual',overriddenAt:500});
  assert.equal(get('incline-bench').mode,'ambiguous');
  s.suggestions['incline-bench']={decision:'accepted',targetSnapshot:{weight:25,reps:9}};
  assert.equal(get('incline-bench').mode,'accepted');
  s.targets['incline-bench'].provenance='accepted';delete s.suggestions['incline-bench'];
  assert.equal(get('incline-bench').mode,'accepted');
  delete s.targets.plank.provenance;
  assert.equal(get('plank').mode,'ambiguous');assert.equal(get('plank').unit,'seconds');
  s.targets['bench-press'].weight=null;
  assert.equal(get('bench-press').mode,'incomplete-manual');assert.equal(get('bench-press').weight,null);
  assert.equal(get('pull-ups').mode,'default');
});
test('initial, manual, accepted and default exports put timestamps on actual overrides only',()=>{
  const s=createState();
  const bench=E.ex(s,'bench-press'), incline=E.ex(s,'incline-bench');
  E.setTarget(s,bench,75.25,11,'initial');
  assert.equal(s.targets[bench.id].manual,true);
  assert.equal(Object.hasOwn(s.targets[bench.id],'overriddenAt'),false);
  E.setTarget(s,incline,51.25,13);
  s.suggestions.plank={decision:'pending',weight:0,reps:45};
  assert.equal(E.accept(s,'plank'),true);
  const snapshot=()=>B.create(s,123);
  const doc=snapshot(), byId=id=>doc.targets.find(t=>t.exerciseId===id);
  assert.deepEqual(byId(bench.id),{exerciseId:bench.id,mode:'initial',weight:75.25,reps:11,unit:'reps'});
  assert.equal(byId(incline.id).mode,'manual');
  assert.equal(byId(incline.id).overriddenAt,s.targets[incline.id].overriddenAt);
  assert(Number.isFinite(byId(incline.id).overriddenAt));
  assert.deepEqual(byId('plank'),{exerciseId:'plank',mode:'accepted',weight:0,reps:45,unit:'seconds'});
  const defaults=byId('pull-ups');
  assert.equal(defaults.mode,'default');assert.equal(defaults.weight,0);
  assert.equal(defaults.reps,s.targets['pull-ups'].reps);assert.equal('overriddenAt' in defaults,false);
  // The previous build emitted this timestamp for explicit initial provenance.
  s.targets[bench.id].overriddenAt=100;
  assert.equal('overriddenAt' in snapshot().targets.find(t=>t.exerciseId===bench.id),false);
  byId(bench.id).overriddenAt=100;
  assert.equal('overriddenAt' in B.parse(JSON.stringify(doc)).targets.find(t=>t.exerciseId===bench.id),false);
  assert.equal('overriddenAt' in B.merge(s,doc).state.targets[bench.id],false);
  const {req,post,mail,hash}=appsScript();
  req.snapshot=JSON.stringify(doc);req.digest=hash(req.snapshot);
  assert.deepEqual(post(req),reply(req,'accepted'));
  assert.equal('overriddenAt' in JSON.parse(mail[0].attachments[0].text).targets.find(t=>t.exerciseId===bench.id),false);
});
const v1=()=>({format:'forge-targets',version:1,createdAt:123,targets:[]});
test('restore matches exercise IDs and leaves history, automatic targets, settings, and unknown fields alone',()=>{
  const original=createState();
  original.targets['bench-press'].unknownField='preserved';
  original.sessions.push({fixture:'existing history'});
  const doc=v1();
  doc.targets=[{exerciseId:'bench-press',weight:127.25,reps:11,manual:true,overriddenAt:1},{exerciseId:'removed',weight:7,reps:8,manual:true}];
  const merged=B.merge(original,doc);
  assert.equal(merged.matched,1);assert.equal(merged.skipped,1);
  assert.equal(merged.state.settings,original.settings);assert.equal(merged.state.sessions,original.sessions);
  assert.equal(merged.state.targets['bench-press'].weight,127.25);
  assert.equal(merged.state.targets['bench-press'].unknownField,'preserved');
  assert.equal(merged.state.targets['incline-bench'],original.targets['incline-bench']);
  assert.notEqual(original.targets['bench-press'].weight,127.25);
});
test('invalid, incompatible and duplicate records are rejected before any mutation',()=>{
  const s=createState(), before=JSON.stringify(s),doc=v1();
  doc.targets=[{exerciseId:'bench-press',weight:25,reps:11,manual:true},{exerciseId:'plank',weight:0,reps:0,manual:true}];
  assert.throws(()=>B.merge(s,doc),/Invalid/);
  assert.throws(()=>B.merge(s,{...doc,version:3}),/Unsupported/);
  assert.throws(()=>B.merge(s,{...doc,targets:[doc.targets[0],doc.targets[0]]}),/duplicate/);
  assert.equal(JSON.stringify(s),before);
});
function appsScript(){
  const mail=[], props=new Map([['BACKUP_TOKEN','x'.repeat(48)],['BACKUP_RECIPIENT','fixture@example.com']]);
  const env={quota:100,busy:false,mailFail:null,setFail:null};
  const ctx=vm.createContext({
    ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>text})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k)??null,getProperties:()=>Object.fromEntries(props),setProperty:(k,v)=>{
      const failure=env.setFail?.(k,v);if(failure==='before')throw Error('injected');props.set(k,v);if(failure==='after')throw Error('injected');}})},
    LockService:{getScriptLock:()=>({tryLock:()=>{if(env.busy)return false;env.busy=true;return true;},releaseLock:()=>{env.busy=false;}})},
    Utilities:{Charset:{UTF_8:'utf8'},DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(alg,str)=>[...crypto.createHash(alg).update(str).digest()],base64EncodeWebSafe:d=>Buffer.from(d).toString('base64url'),newBlob:(text,type,name)=>({text,type,name,getBytes:()=>Buffer.from(text)})},
    MailApp:{getRemainingDailyQuota:()=>env.quota,sendEmail:value=>{if(env.mailFail==='before')throw Error('injected');mail.push(value);env.duringMail?.();if(env.mailFail==='after')throw Error('injected');}}
  });
  vm.runInContext(fs.readFileSync(p.join(__dirname,'../apps-script/Code.gs'),'utf8'),ctx);
  const hash=text=>crypto.createHash('sha256').update(text).digest('hex');
  const snapshot=JSON.stringify(B.create(createState(),123));
  const req={protocol:2,action:'deliver',id:'session-fixture',kind:'session',token:props.get('BACKUP_TOKEN'),recipient:'fixture@example.com',digest:hash(snapshot),snapshot};
  const post=body=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(body)}}));
  return {req,mail,env,props,post,hash};
}
const error=error=>({type:'forge-relay-v2',error});
const reply=(req,state)=>({type:'forge-relay-v2',id:req.id,digest:req.digest,state});
test('relay authenticates, binds payload, projects attachment and acknowledges lost replies',()=>{
  const {req,mail,env,post,hash,props}=appsScript();
  assert.deepEqual(post({...req,token:'incorrect'}),error('unauthorized'));
  assert.deepEqual(post({...req,recipient:'other@example.com'}),error('bad_recipient'));
  assert.deepEqual(post({...req,snapshot:null}),error('bad_request'));
  const original=JSON.parse(req.snapshot);original.history=['secret workspace'];original.targets[0].name='private';
  req.snapshot=JSON.stringify(original);req.digest=hash(req.snapshot);
  env.duringMail=()=>{assert.deepEqual(post({...req,action:'status'}),reply(req,'reserved'));};
  assert.deepEqual(post(req),reply(req,'accepted'));
  props.set('BACKUP_TOKEN','rotated_'.repeat(6));req.token=props.get('BACKUP_TOKEN');
  assert.deepEqual(post(req),reply(req,'accepted'));
  assert.deepEqual(post({...req,action:'status',snapshot:undefined}),reply(req,'accepted'));
  assert.deepEqual(post({...req,digest:hash('other')}),error('event_conflict'));
  assert.equal(mail.length,1);
  assert.match(mail[0].attachments[0].name,/^forge-targets-1970-01-01.*\.json$/);
  const attachment=JSON.parse(mail[0].attachments[0].text);
  assert.equal(attachment.version,2);assert.equal(attachment.history,undefined);assert.equal(attachment.targets[0].name,undefined);
  assert(!mail[0].attachments[0].text.includes(req.token));
});
test('quota can retry, but reservation or MailApp uncertainty never sends again',()=>{
  for(const failure of ['before','after']){
    const {req,mail,env,post}=appsScript();
    env.quota=0;assert.deepEqual(post(req),error('quota'));
    env.quota=1;env.mailFail=failure;assert.deepEqual(post(req),reply(req,'uncertain'));
    env.mailFail=null;assert.deepEqual(post(req),reply(req,'uncertain'));
    assert.deepEqual(post({...req,action:'status',snapshot:undefined}),reply(req,'uncertain'));
    assert.equal(mail.length,failure==='after'?1:0);
  }
});
test('relay survives reservation/acceptance crash windows, legacy receipts and full storage',()=>{
  for(const [state,failure,first,second,count] of [
    ['reserved','before','receipt_unavailable','accepted',1],['reserved','after','receipt_unavailable','uncertain',0],
    ['accepted','before','uncertain','uncertain',1],['accepted','after','accepted','accepted',1],
  ]){
    const {req,mail,env,post}=appsScript();env.setFail=(k,v)=>JSON.parse(v).state===state?failure:null;
    assert.deepEqual(post(req),first==='receipt_unavailable'?error(first):reply(req,first));
    env.setFail=null;assert.deepEqual(post(req),reply(req,second));assert.equal(mail.length,count);
  }
  const {req,mail,props,post,hash}=appsScript();
  const old=crypto.createHash('sha256').update(req.recipient+'\n'+req.id).digest('base64url');
  props.set('FORGE_SENT_IDS',JSON.stringify([old]));
  assert.deepEqual(post(req),reply(req,'legacy_receipt'));
  const invalid=req.snapshot.replace('"createdAt":123','"createdAt":0,"createdAt":123');
  assert.deepEqual(post({...req,id:'session-invalid',snapshot:invalid,digest:hash(invalid)}),error('bad_request'));
  for(let i=0;i<1000;i++)props.set('FORGE_V2_RECEIPT_'+i,'retained');
  assert.deepEqual(post({...req,id:'session-new'}),error('receipt_capacity'));
  assert.equal(mail.length,0);assert.equal(props.get('FORGE_SENT_IDS'),JSON.stringify([old]));
});

test('v2 exact historical defaults require explicit reset and unit mismatches are skipped',()=>{
  const from=createState(),to=createState();
  const body=from.exercises.find(e=>e.id==='pull-ups');
  to.exercises.find(e=>e.id===body.id).min=7;
  to.targets[body.id]={manual:true,provenance:'manual',weight:12.625,reps:81};
  const doc=B.create(from,123);doc.targets=doc.targets.filter(t=>t.exerciseId===body.id||t.exerciseId==='plank');
  doc.targets.find(t=>t.exerciseId==='plank').unit='reps';
  const preview=B.merge(to,doc);
  assert.equal(preview.defaultResets,1);assert.equal(preview.changed,0);assert.deepEqual(preview.mismatchIds,['plank']);
  const result=B.merge(to,doc,{resetDefaults:true});
  assert.equal(result.changed,1);assert.equal(result.state.targets[body.id].weight,0);
  assert.equal(result.state.targets[body.id].reps,from.targets[body.id].reps);
  const {targets:ignored,...rest}=to;const {targets:alsoIgnored,...after}=result.state;
  assert.deepEqual(after,rest);
  assert.throws(()=>B.merge({...to,session:{}},doc),/active workout/);
});

test('target parser rejects oversized UTF-8, serialized duplicate keys and incompatible sentinels',()=>{
  const raw=JSON.stringify(B.create(createState(),123));
  assert.throws(()=>B.parse(raw.replace('"createdAt":123','"createdAt":0,"createdAt":123')),/duplicate/);
  assert.throws(()=>B.parse(raw.replace('"createdAt":123','"createdAt":0,"created\\u0041t":123')),/duplicate/);
  assert.throws(()=>B.parse(raw.replace('"createdAt":123','"createdAt":123,"extra":"'+'é'.repeat(120000)+'"')),/UTF-8/);
  const doc=JSON.parse(raw);doc.targets[0].mode='manual';doc.targets[0].weight=null;
  assert.throws(()=>B.merge(createState(),doc),/Invalid/);
});
