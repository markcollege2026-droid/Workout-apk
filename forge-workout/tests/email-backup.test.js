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
test('restore matches exercise IDs and leaves history, automatic targets, settings, and unknown fields alone',()=>{
  const original=createState();
  original.targets['bench-press'].unknownField='preserved';
  original.sessions.push({fixture:'existing history'});
  const doc=B.legacySnapshot(createState(),123);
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
  const s=createState(), before=JSON.stringify(s),doc=B.legacySnapshot(s,123);
  doc.targets=[{exerciseId:'bench-press',weight:25,reps:11,manual:true},{exerciseId:'plank',weight:0,reps:0,manual:true}];
  assert.throws(()=>B.merge(s,doc),/Invalid/);
  assert.throws(()=>B.merge(s,{...doc,version:3}),/Unsupported/);
  assert.throws(()=>B.merge(s,{...doc,targets:[doc.targets[0],doc.targets[0]]}),/duplicate/);
  assert.equal(JSON.stringify(s),before);
});
function appsScript(){
  const mail=[], props=new Map([['BACKUP_TOKEN','x'.repeat(48)],['BACKUP_RECIPIENT','fixture@example.com']]);
  const env={quota:100,fail:false};
  const ctx=vm.createContext({
    ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>text})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
    Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(alg,str)=>crypto.createHash(alg).update(str).digest(),base64EncodeWebSafe:d=>Buffer.from(d).toString('base64url'),newBlob:(text,type,name)=>({text,type,name})},
    MailApp:{getRemainingDailyQuota:()=>env.quota,sendEmail:value=>{if(env.fail)throw new Error('fixture failure');mail.push(value);}}
  });
  vm.runInContext(fs.readFileSync(p.join(__dirname,'../apps-script/Code.gs'),'utf8'),ctx);
  const req={id:'session-fixture',kind:'session',token:props.get('BACKUP_TOKEN'),recipient:'fixture@example.com',backup:B.legacySnapshot(createState(),123)};
  return {req,mail,env, post:(body)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(body)}}))};
}
test('Apps Script authenticates, validates, attaches dated JSON and acknowledges retry without sending twice',()=>{
  const {req,mail,post}=appsScript();
  assert.deepEqual(post({...req,token:'incorrect'}),{ok:false,error:'unauthorized'});
  assert.deepEqual(post({...req,recipient:'other@example.com'}),{ok:false,error:'bad_recipient'});
  assert.deepEqual(post({...req,backup:null}),{ok:false,error:'bad_request'});
  assert.deepEqual(post(req),{ok:true,id:req.id});
  assert.deepEqual(post(req),{ok:true,id:req.id,duplicate:true});
  assert.equal(mail.length,1);
  assert.match(mail[0].attachments[0].name,/^forge-targets-1970-01-01.*session-fixture\.json$/);
  assert.deepEqual(JSON.parse(mail[0].attachments[0].text),req.backup);
  assert(!mail[0].attachments[0].text.includes(req.token));
});
test('quota and email failures are returned; the same pending ID can succeed after recovery',()=>{
  const {req,mail,env,post}=appsScript();
  env.quota=0;assert.deepEqual(post(req),{ok:false,error:'quota'});
  env.quota=1;env.fail=true;assert.deepEqual(post(req),{ok:false,error:'mail_failed'});
  env.fail=false;assert.deepEqual(post(req),{ok:true,id:req.id});
  assert.equal(mail.length,1);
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
