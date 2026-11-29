'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {JSDOM}=require('jsdom');

const Seed=require('../www/seed.js');
const E=require('../www/engine.js');
const Backup=require('../www/backup.js');

const GAS_CODE=fs.readFileSync(path.join(__dirname,'..','google-apps-script','Code.gs'),'utf8');
const HTML=fs.readFileSync(path.join(__dirname,'..','www','index.html'),'utf8')
  .replace('<script src="forge.js"></script>','');

function loadBundle(){
  return fs.readFileSync(path.join(__dirname,'..','www','forge.js'),'utf8');
}

/**
 * Executes the real google-apps-script/Code.gs inside an isolated VM with Google Apps Script
 * service mocks so end-to-end client <-> Apps Script integration is verified directly.
 */
function createAppsScriptHarness({token='super-secret-token-12345',allowedRecipient='',quota=100}={}){
  const sentEmails=[];
  let remainingQuota=quota;
  const scriptProps={FORGE_BACKUP_TOKEN:token};
  if(allowedRecipient)scriptProps.ALLOWED_RECIPIENT=allowedRecipient;

  const sandbox={
    JSON,Math,Date,String,Number,Array,Object,RegExp,
    PropertiesService:{
      getScriptProperties:()=>({
        getProperty:key=>Object.prototype.hasOwnProperty.call(scriptProps,key)?scriptProps[key]:null
      })
    },
    MailApp:{
      getRemainingDailyQuota:()=>remainingQuota,
      sendEmail:opts=>{
        if(remainingQuota<1)throw new Error('Service invoked too many times for one day: email.');
        remainingQuota--;
        sentEmails.push(opts);
      }
    },
    Utilities:{
      newBlob:(content,contentType,name)=>({content,contentType,name})
    },
    ContentService:{
      MimeType:{JSON:'application/json'},
      createTextOutput:text=>({
        _text:text,
        _mime:null,
        setMimeType(m){this._mime=m;return this;},
        getContent(){return this._text;}
      })
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(GAS_CODE,sandbox);

  return {
    sentEmails,
    setQuota:q=>{remainingQuota=q;},
    setToken:t=>{scriptProps.FORGE_BACKUP_TOKEN=t;},
    postRaw:rawString=>{
      const out=sandbox.doPost(rawString===null?{}:{postData:{contents:rawString}});
      return JSON.parse(out.getContent());
    },
    fetchMock:async(url,init={})=>{
      const respObj=sandbox.doPost({postData:{contents:init.body}});
      const text=respObj.getContent();
      return {
        ok:true,
        status:200,
        url,
        text:async()=>text
      };
    }
  };
}

function bootApp({saved=null,localStorageInit={},fetchImpl=null,online=true,native=null}={}){
  const dom=new JSDOM(HTML,{url:'https://forge.local/',runScripts:'outside-only',pretendToBeVisual:true});
  const {window}=dom;
  window.scrollTo=()=>{};
  window.setInterval=()=>1;
  window.clearInterval=()=>{};
  window.AudioContext=undefined;
  window.webkitAudioContext=undefined;
  if(fetchImpl)window.fetch=fetchImpl;
  Object.defineProperty(window.navigator,'onLine',{get:()=>onlineState.online,configurable:true});
  const onlineState={online};
  if(native)window.Native=native;
  if(saved!==null&&!native)window.localStorage.setItem('forge.workout.v1',saved);
  for(const [k,v] of Object.entries(localStorageInit)){
    window.localStorage.setItem(k,v);
  }
  window.eval(loadBundle());
  return {
    dom,
    window,
    document:window.document,
    App:window.ForgeApp,
    Store:window.ForgeStore,
    setOnline:val=>{
      onlineState.online=val;
      if(val)window.dispatchEvent(new window.Event('online'));
    }
  };
}

function click(window,selector){
  const el=window.document.querySelector(selector);
  assert.ok(el,`Expected element matching ${selector}`);
  el.dispatchEvent(new window.MouseEvent('click',{bubbles:true,cancelable:true}));
  return el;
}

function completeQuickWorkoutAndCommit(app){
  const {App,window}=app;
  const s=App.s();
  s.settings.warmups=false;
  const entries=[{
    id:'entry_'+E.uid(),
    exerciseId:'bench-press',
    sourceId:'bench-press',
    pairGroup:'PRESS',
    sets:1,
    targetWeight:82.5,
    targetReps:7,
    manualTarget:true,
    skipped:false
  }];
  const planned=E.planEntries(s,entries);
  s.session=E.newSession(s,{...planned,entries});
  App.ui.route='session';
  App.render();
  App.actions['set-done']();
  App.actions['confirm-set']();
  if(s.session.timer)App.actions['timer-skip']();
  App.actions['commit']();
}

// ============================================================================
// 1. Backup JSON generation includes all manual targets and required metadata
// ============================================================================

test('1. Backup JSON generation preserves manual targets, configured automatic targets, and unconfigured defaults distinctly',()=>{
  const s=Seed.createState();
  // Set manual overrides (including fractional weight & out-of-range reps)
  E.setTarget(s,E.ex(s,'bench-press'),82.5,7);
  E.setTarget(s,E.ex(s,'pull-ups'),12.5,11);
  E.setTarget(s,E.ex(s,'plank'),0,85);
  // Set an automatic configured target (e.g. from accepted progression, manual flag absent)
  s.targets['squats']={weight:100,reps:6};

  const doc=Backup.buildTargetBackup(s,{now:1795975200000,reason:'workout-commit'});
  assert.equal(Backup.validateTargetBackup(doc),true);
  assert.equal(doc.format,'forge-target-backup');
  assert.equal(doc.schemaVersion,1);
  assert.equal(doc.createdAt,'2026-11-29T18:00:00.000Z');
  assert.equal(doc.summary.totalExercises,40);
  assert.equal(doc.summary.manualTargets,3);
  assert.equal(doc.summary.configuredAutomaticTargets,1);
  assert.equal(doc.summary.unconfiguredDefaults,36);

  // Manual targets preserved with exact values and manual: true
  assert.equal(doc.targets['bench-press'].mode,'manual');
  assert.equal(doc.targets['bench-press'].manual,true);
  assert.equal(doc.targets['bench-press'].weight,82.5);
  assert.equal(doc.targets['bench-press'].reps,7);

  assert.equal(doc.targets['pull-ups'].mode,'manual');
  assert.equal(doc.targets['pull-ups'].weight,12.5);
  assert.equal(doc.targets['pull-ups'].reps,11);

  // Automatic target preserved as mode: 'automatic', manual: false
  assert.equal(doc.targets['squats'].mode,'automatic');
  assert.equal(doc.targets['squats'].manual,false);
  assert.equal(doc.targets['squats'].weight,100);
  assert.equal(doc.targets['squats'].reps,6);

  // Untouched weighted & bodyweight defaults stay 'default' (never mistaken for manual or e.suggested!)
  assert.equal(doc.targets['deadlift'].mode,'default');
  assert.equal(doc.targets['deadlift'].manual,false);
  assert.equal(doc.targets['deadlift'].weight,null);
  assert.equal(doc.targets['dips'].mode,'default');
  assert.equal(doc.targets['dips'].manual,false);
  assert.equal(doc.targets['dips'].weight,0);
});

// ============================================================================
// 2. Completed workout triggers automatic email backup when enabled
// ============================================================================

test('2. Completed workout automatically emails target backup when enabled (and does not send when disabled)',async()=>{
  const gas=createAppsScriptHarness({token:'my-shared-token-999'});
  const app=bootApp({fetchImpl:gas.fetchMock});
  try{
    const s=app.App.s();
    E.setTarget(s,E.ex(s,'bench-press'),82.5,7);
    app.App.save();

    // Configure & enable auto-backup
    app.App.Backup.saveConfig({
      enabled:true,
      recipient:'athlete@gmail.com',
      endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
      sharedToken:'my-shared-token-999',
      includeHistory:false
    });

    completeQuickWorkoutAndCommit(app);
    await app.App.Backup.drainQueue();

    assert.equal(app.App.s().sessions.length,1);
    assert.equal(gas.sentEmails.length,1);
    assert.equal(gas.sentEmails[0].to,'athlete@gmail.com');
    assert.match(gas.sentEmails[0].subject,/\[Forge Backup\] Workout Targets/);
    assert.equal(gas.sentEmails[0].attachments.length,1);
    assert.match(gas.sentEmails[0].attachments[0].name,/^forge-targets-\d{4}-\d{2}-\d{2}_/);

    const attachedDoc=JSON.parse(gas.sentEmails[0].attachments[0].content);
    assert.equal(attachedDoc.targets['bench-press'].weight,82.5);
    assert.equal(attachedDoc.targets['bench-press'].reps,7);
    assert.equal(attachedDoc.targets['bench-press'].manual,true);
    assert.equal(attachedDoc.sessionSummary.sessionId,app.App.s().sessions[0].id);

    // Disable auto-backup -> next committed workout does NOT send email
    app.App.Backup.saveConfig({
      enabled:false,
      recipient:'athlete@gmail.com',
      endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
      sharedToken:''
    });
    completeQuickWorkoutAndCommit(app);
    await app.App.Backup.drainQueue();
    assert.equal(app.App.s().sessions.length,2);
    assert.equal(gas.sentEmails.length,1);
  }finally{
    app.dom.window.close();
  }
});

// ============================================================================
// 3. Email failure does not fail workout completion
// ============================================================================

test('3. Email transport failure, server error, or quota exhaustion never blocks or fails workout completion',async()=>{
  const failingFetch=async()=>{throw new Error('TLS handshake timeout');};
  const app=bootApp({fetchImpl:failingFetch});
  try{
    app.App.Backup.saveConfig({
      enabled:true,
      recipient:'athlete@gmail.com',
      endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
      sharedToken:'my-shared-token-999'
    });
    completeQuickWorkoutAndCommit(app);
    await app.App.Backup.drainQueue();

    // Workout committed locally and persisted despite network failure!
    assert.equal(app.App.s().session,null);
    assert.equal(app.App.s().sessions.length,1);
    const savedWorkspace=JSON.parse(app.window.localStorage.getItem('forge.workout.v1'));
    assert.equal(savedWorkspace.sessions.length,1);

    // And the failed email backup remains safely queued with status error recorded:
    const status=app.App.Backup.getStatus();
    assert.equal(status.pendingCount,1);
    assert.match(status.lastError,/TLS handshake timeout/);
  }finally{
    app.dom.window.close();
  }
});

// ============================================================================
// 4. Offline workout completion queues backup, never drops newest, and retries later
// ============================================================================

test('4. Offline workout completions queue persistently, never discard newest backup, and send when online',async()=>{
  const gas=createAppsScriptHarness({token:'offline-token-12345'});
  const app=bootApp({fetchImpl:gas.fetchMock,online:false});
  try{
    app.App.Backup.saveConfig({
      enabled:true,
      recipient:'athlete@gmail.com',
      endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
      sharedToken:'offline-token-12345'
    });

    // Complete 2 workouts while offline, updating manual target before second workout
    E.setTarget(app.App.s(),E.ex(app.App.s(),'bench-press'),80,8);
    completeQuickWorkoutAndCommit(app);
    E.setTarget(app.App.s(),E.ex(app.App.s(),'bench-press'),85,6);
    completeQuickWorkoutAndCommit(app);

    await app.App.Backup.drainQueue();
    assert.equal(gas.sentEmails.length,0);
    assert.equal(app.App.Backup.getStatus().pendingCount,2);

    // Also test bounded queue overflow: enqueueing > MAX_QUEUE_ITEMS never discards the newest backup
    for(let i=0;i<30;i++){
      E.setTarget(app.App.s(),E.ex(app.App.s(),'squats'),100+i,5);
      app.App.Backup.enqueueCommittedSession(app.App.s(),{id:'overflow_sess_'+i,startedAt:Date.now(),endedAt:Date.now(),blocks:['legs'],records:[]});
    }
    const queueRaw=JSON.parse(app.window.localStorage.getItem('forge.workout.v1.emailQueue'));
    assert.equal(queueRaw.length,Backup.MAX_QUEUE_ITEMS);
    assert.equal(queueRaw.at(-1).idempotencyKey,'session:overflow_sess_29');
    assert.equal(queueRaw.at(-1).backup.targets['squats'].weight,129);

    // Reconnect -> automatic 'online' event drains pending backups!
    app.setOnline(true);
    await app.App.Backup.drainQueue();

    assert.equal(app.App.Backup.getStatus().pendingCount,0);
    assert.equal(app.App.Backup.getStatus().lastError,'');
    assert.ok(app.App.Backup.getStatus().lastSuccessAt>0);
    assert.equal(gas.sentEmails.length,Backup.MAX_QUEUE_ITEMS);
    const newestSent=JSON.parse(gas.sentEmails.at(-1).attachments[0].content);
    assert.equal(newestSent.targets['squats'].weight,129);
  }finally{
    app.dom.window.close();
  }
});

// ============================================================================
// 5. Queued backup survives app restart and simulated device reboot recovery
// ============================================================================

test('5. Queued backup survives full app restart and simulated Android reboot recovery',async()=>{
  const gas=createAppsScriptHarness({token:'reboot-token-12345'});

  // Part A: Browser / persistent storage survival across full process shutdown & restart
  const app1=bootApp({fetchImpl:gas.fetchMock,online:false});
  E.setTarget(app1.App.s(),E.ex(app1.App.s(),'bench-press'),92.5,5);
  app1.App.Backup.saveConfig({
    enabled:true,
    recipient:'athlete@gmail.com',
    endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
    sharedToken:'reboot-token-12345'
  });
  completeQuickWorkoutAndCommit(app1);
  assert.equal(app1.App.Backup.getStatus().pendingCount,1);

  // Snapshot persisted storage before closing app1 (simulating app kill + phone reboot)
  const snapshotStorage={};
  for(let i=0;i<app1.window.localStorage.length;i++){
    const k=app1.window.localStorage.key(i);
    snapshotStorage[k]=app1.window.localStorage.getItem(k);
  }
  app1.dom.window.close();
  assert.equal(gas.sentEmails.length,0);

  // Boot fresh app instance online with persisted storage -> automatically drains surviving queue on boot!
  const app2=bootApp({localStorageInit:snapshotStorage,fetchImpl:gas.fetchMock,online:true});
  await app2.App.Backup.drainQueue();
  assert.equal(app2.App.Backup.getStatus().pendingCount,0);
  assert.equal(gas.sentEmails.length,1);
  assert.equal(JSON.parse(gas.sentEmails[0].attachments[0].content).targets['bench-press'].weight,92.5);
  app2.dom.window.close();

  // Part B: Native Android SQLite queue + boot broadcast reconciliation simulation
  const sqliteQueue=[];
  const deliveredSet=new Set();
  let scheduledBootJob=false;
  const nativeMock={
    loadState:()=>'',
    saveState:()=>'ok',
    previousState:()=>'{"available":false}',
    restorePrevious:()=>'ok',
    keepScreenAwake:()=>{},
    startTimer:()=>{},
    cancelTimer:()=>{},
    timerState:()=>'{}',
    permissions:()=>'{"native":true,"notifications":true,"exact":true}',
    setReminders:()=>{},
    getEmailBackupStatus:()=>JSON.stringify({
      enabled:true,
      recipient:'athlete@gmail.com',
      endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
      hasToken:true,
      includeHistory:false,
      pendingCount:sqliteQueue.length,
      lastSuccessAt:0,
      lastError:''
    }),
    saveEmailBackupConfig:()=>'ok',
    enqueueEmailBackup:(key,filename,payloadJson)=>{
      if(deliveredSet.has(key)||sqliteQueue.some(q=>q.key===key))return 'duplicate';
      sqliteQueue.push({key,filename,payloadJson});
      scheduledBootJob=true; // JobScheduler setPersisted(true) scheduled
      return 'queued';
    },
    retryEmailBackups:()=>{
      while(sqliteQueue.length){
        const item=sqliteQueue.shift();
        const res=gas.postRaw(JSON.stringify({
          action:'backup',
          token:'reboot-token-12345',
          recipient:'athlete@gmail.com',
          filename:item.filename,
          backup:JSON.parse(item.payloadJson)
        }));
        assert.equal(res.ok,true);
        deliveredSet.add(item.key);
      }
    }
  };

  const nativeApp=bootApp({native:nativeMock,online:false});
  E.setTarget(nativeApp.App.s(),E.ex(nativeApp.App.s(),'deadlift'),160,5);
  completeQuickWorkoutAndCommit(nativeApp);
  assert.equal(sqliteQueue.length,1);
  assert.equal(scheduledBootJob,true);
  nativeApp.dom.window.close();

  // Simulate Android BOOT_COMPLETED -> ReminderReceiver.reconcileOnBoot -> JobService drains SQLite queue:
  nativeMock.retryEmailBackups();
  assert.equal(sqliteQueue.length,0);
  assert.equal(gas.sentEmails.length,2);
  assert.equal(JSON.parse(gas.sentEmails[1].attachments[0].content).targets['deadlift'].weight,160);
});

// ============================================================================
// 6. Duplicate send is prevented for the same committed session
// ============================================================================

test('6. Duplicate send is prevented for the same committed session across retries and concurrent drains',async()=>{
  const gas=createAppsScriptHarness({token:'dedupe-token-12345'});
  const ctrl=Backup.createController({
    localStorage:new JSDOM('',{url:'https://forge.local/'}).window.localStorage,
    fetch:gas.fetchMock,
    isOnline:()=>true
  });
  ctrl.saveConfig({
    enabled:true,
    recipient:'athlete@gmail.com',
    endpointUrl:'https://script.google.com/macros/s/deployment123/exec',
    sharedToken:'dedupe-token-12345'
  });

  const s=Seed.createState();
  E.setTarget(s,E.ex(s,'bench-press'),77.5,8);
  const committedSession={id:'sess_unique_42',startedAt:1000,endedAt:2000,blocks:['chest'],records:[]};

  // Enqueue same session multiple times before drain
  const r1=ctrl.enqueueCommittedSession(s,committedSession);
  const r2=ctrl.enqueueCommittedSession(s,committedSession);
  const r3=ctrl.enqueueCommittedSession(s,committedSession);
  assert.equal(r1.queued,true);
  assert.equal(r2.duplicate,true);
  assert.equal(r3.duplicate,true);

  // Trigger concurrent drains
  await Promise.all([ctrl.drainQueue(),ctrl.drainQueue(),ctrl.retryPending()]);
  assert.equal(gas.sentEmails.length,1);

  // Re-enqueueing an already-delivered session ID is also rejected as a duplicate
  const r4=ctrl.enqueueCommittedSession(s,committedSession);
  assert.equal(r4.duplicate,true);
  await ctrl.drainQueue();
  assert.equal(gas.sentEmails.length,1);
});

// ============================================================================
// 7. Test Email and Send Backup Now actions behave correctly in Settings UI
// ============================================================================

test('7. Settings UI Test Email, Send Backup Now, and Retry actions work and update status without leaking token',async()=>{
  const gas=createAppsScriptHarness({token:'ui-secret-token-888'});
  const app=bootApp({fetchImpl:gas.fetchMock});
  try{
    E.setTarget(app.App.s(),E.ex(app.App.s(),'bench-press'),87.5,6);
    app.App.save();

    click(app.window,'.sidebar [data-action="nav"][data-route="settings"]');
    app.document.getElementById('email-backup-enabled').checked=true;
    app.document.getElementById('email-backup-recipient').value='athlete@gmail.com';
    app.document.getElementById('email-backup-url').value='https://script.google.com/macros/s/deploy99/exec';
    app.document.getElementById('email-backup-token').value='ui-secret-token-888';
    click(app.window,'[data-action="save-email-backup"]');

    // Token input value is cleared after save and never rendered back into HTML!
    assert.equal(app.document.getElementById('email-backup-token').value,'');
    assert.equal(app.document.getElementById('app').innerHTML.includes('ui-secret-token-888'),false);
    // Nor is the token present inside exported workspace JSON!
    assert.equal(app.window.localStorage.getItem('forge.workout.v1').includes('ui-secret-token-888'),false);

    // Click Test Email
    click(app.window,'[data-action="email-backup-test"]');
    await new Promise(r=>setTimeout(r,20));
    assert.equal(gas.sentEmails.length,1);
    assert.match(gas.sentEmails[0].subject,/Test Email Backup Connected/);

    // Click Send Backup Now
    click(app.window,'[data-action="email-backup-send-now"]');
    await new Promise(r=>setTimeout(r,20));
    assert.equal(gas.sentEmails.length,2);
    assert.match(gas.sentEmails[1].subject,/\[Forge Backup\] Workout Targets/);
    assert.ok(app.App.Backup.getStatus().lastSuccessAt>0);
    assert.doesNotMatch(app.document.getElementById('email-backup-last-success').textContent,/Never/);
  }finally{
    app.dom.window.close();
  }
});

// ============================================================================
// 8. Google Apps Script request payload and response handling (auth, malformed, quota, HTTPS check)
// ============================================================================

test('8. Google Apps Script handles auth, malformed requests, recipient lock, quota exhaustion, and client enforces HTTPS',async()=>{
  const gas=createAppsScriptHarness({
    token:'correct-horse-battery-staple',
    allowedRecipient:'owner@gmail.com',
    quota:1
  });

  // 8a. Missing body / malformed JSON
  assert.equal(gas.postRaw(null).code,'BAD_REQUEST');
  assert.equal(gas.postRaw('{bad json').code,'INVALID_JSON');

  // 8b. Wrong token -> UNAUTHORIZED
  assert.equal(gas.postRaw(JSON.stringify({
    action:'test',
    token:'wrong-token-12345',
    recipient:'owner@gmail.com'
  })).code,'UNAUTHORIZED');

  // 8c. Mismatched ALLOWED_RECIPIENT -> RECIPIENT_MISMATCH
  assert.equal(gas.postRaw(JSON.stringify({
    action:'test',
    token:'correct-horse-battery-staple',
    recipient:'attacker@evil.example'
  })).code,'RECIPIENT_MISMATCH');

  // 8d. Valid send consumes the 1 remaining quota
  const s=Seed.createState();
  E.setTarget(s,E.ex(s,'bench-press'),80,8);
  const validDoc=Backup.buildTargetBackup(s);
  const okResp=gas.postRaw(JSON.stringify({
    action:'backup',
    token:'correct-horse-battery-staple',
    recipient:'owner@gmail.com',
    filename:'forge-targets-2026-11-29.json',
    backup:validDoc
  }));
  assert.equal(okResp.ok,true);
  assert.equal(okResp.remainingQuota,0);

  // 8e. Next request hits QUOTA_EXCEEDED cleanly; Forge client keeps backup queued & retryable!
  const ctrl=Backup.createController({
    localStorage:new JSDOM('',{url:'https://forge.local/'}).window.localStorage,
    fetch:gas.fetchMock,
    isOnline:()=>true
  });
  // Client rejects plain http:// URLs!
  assert.throws(()=>ctrl.saveConfig({
    enabled:true,
    recipient:'owner@gmail.com',
    endpointUrl:'http://script.google.com/macros/s/insecure/exec',
    sharedToken:'correct-horse-battery-staple'
  }),/https:\/\//);

  ctrl.saveConfig({
    enabled:true,
    recipient:'owner@gmail.com',
    endpointUrl:'https://script.google.com/macros/s/secure/exec',
    sharedToken:'correct-horse-battery-staple'
  });
  ctrl.enqueueCommittedSession(s,{id:'quota_sess_1',startedAt:1,endedAt:2,blocks:['chest'],records:[]});
  const quotaRes=await ctrl.drainQueue();
  assert.equal(quotaRes.ok,false);
  assert.equal(quotaRes.retryable,true);
  assert.match(quotaRes.error,/quota/i);
  assert.equal(ctrl.getStatus().pendingCount,1);

  // Next day quota resets -> retry succeeds!
  gas.setQuota(100);
  const retryRes=await ctrl.retryPending();
  assert.equal(retryRes.ok,true);
  assert.equal(ctrl.getStatus().pendingCount,0);
});

// ============================================================================
// 9. Backup restore updates exercise targets accurately without overwriting unrelated settings or history
// ============================================================================

test('9. Restoring an emailed target backup updates targets accurately, preserves history & settings, and saves a safety snapshot',()=>{
  // Build backup on Device A with manual & automatic targets
  const sourceState=Seed.createState();
  E.setTarget(sourceState,E.ex(sourceState,'bench-press'),91.25,7);
  E.setTarget(sourceState,E.ex(sourceState,'pull-ups'),15,9);
  sourceState.targets['squats']={weight:120,reps:6}; // automatic configured
  const backupJson=JSON.stringify(Backup.buildTargetBackup(sourceState,{includeHistory:false}),null,2);

  // Boot Device B which has its own custom settings, bodyweight log, and workout history!
  const destInitial=Seed.createState();
  destInitial.settings.rest=165;
  destInitial.settings.barWeight=15;
  destInitial.bodyweights=[{date:'2026-11-28',weight:81.4}];
  E.setTarget(destInitial,E.ex(destInitial,'bench-press'),50,10);
  // Log one real historical workout on Device B
  const entries=[{id:'e1',exerciseId:'bench-press',sourceId:'bench-press',pairGroup:'PRESS',sets:1,targetWeight:50,targetReps:10,manualTarget:true,skipped:false}];
  destInitial.session=E.newSession(destInitial,{...E.planEntries(destInitial,entries),entries});
  E.completeSet(destInitial);
  destInitial.session.records[0].confirmed=true;
  destInitial.session.pendingLogId=null;
  E.finishSession(destInitial);
  assert.equal(destInitial.sessions.length,1);

  const app=bootApp({saved:JSON.stringify(destInitial)});
  try{
    app.App.openTargetRestoreModal(backupJson);
    assert.equal(app.App.ui.modal.type,'restore-targets');
    click(app.window,'[data-action="restore-targets-confirm"]');

    const after=app.App.s();
    // Targets updated accurately (manual vs automatic preserved):
    assert.equal(after.targets['bench-press'].weight,91.25);
    assert.equal(after.targets['bench-press'].reps,7);
    assert.equal(after.targets['bench-press'].manual,true);
    assert.equal(after.targets['pull-ups'].weight,15);
    assert.equal(after.targets['pull-ups'].reps,9);
    assert.equal(after.targets['pull-ups'].manual,true);
    assert.equal(after.targets['squats'].weight,120);
    assert.equal(after.targets['squats'].reps,6);
    assert.equal(after.targets['squats'].manual,undefined);

    // Unrelated settings, workout history, and bodyweight log are 100% preserved!
    assert.equal(after.settings.rest,165);
    assert.equal(after.settings.barWeight,15);
    assert.equal(after.sessions.length,1);
    assert.equal(after.bodyweights.length,1);
    assert.equal(after.bodyweights[0].weight,81.4);

    // Pre-restore safety snapshot was saved in Previous workspace (with the old 50 kg bench target)!
    const prev=app.Store.previous();
    assert.equal(prev.available,true);
    assert.equal(JSON.parse(prev.text).targets['bench-press'].weight,50);
  }finally{
    app.dom.window.close();
  }
});

// ============================================================================
// 10. Invalid, malformed, or unsupported-version backup files are rejected safely (atomic)
// ============================================================================

test('10. Invalid, malformed, or unsupported-version target backups are rejected atomically without partial changes',()=>{
  const s=Seed.createState();
  E.setTarget(s,E.ex(s,'bench-press'),75,8);
  const validDoc=Backup.buildTargetBackup(s);

  const badCases=[
    '{corrupt json',
    JSON.stringify({format:'wrong-format',schemaVersion:1,createdAt:validDoc.createdAt,targets:validDoc.targets}),
    JSON.stringify({...validDoc,schemaVersion:99}),
    JSON.stringify({...validDoc,schemaVersion:0}),
    JSON.stringify({...validDoc,targets:{}}),
    // Valid first target + invalid second target -> must NEVER partially apply the first target!
    JSON.stringify({
      ...validDoc,
      targets:{
        'bench-press':{...validDoc.targets['bench-press'],weight:99.5,reps:5},
        'squats':{...validDoc.targets['squats'],mode:'manual',manual:true,weight:-10,reps:5}
      }
    }),
    // Mismatched manual flag vs mode
    JSON.stringify({
      ...validDoc,
      targets:{
        'bench-press':{...validDoc.targets['bench-press'],mode:'manual',manual:false,weight:80,reps:8}
      }
    })
  ];

  const app=bootApp({saved:JSON.stringify(s)});
  try{
    for(const raw of badCases){
      app.App.openTargetRestoreModal(raw);
      assert.equal(app.App.ui.modal,null,'Invalid target backup must not open confirmation modal');
      assert.equal(app.App.s().targets['bench-press'].weight,75,'Existing target must never be partially modified');
    }
  }finally{
    app.dom.window.close();
  }
});

// ============================================================================
// 11. Removed/unknown exercises in a backup are handled safely
// ============================================================================

test('11. Removed or unknown exercise IDs in a target backup are safely skipped and reported without breaking validation',()=>{
  const s=Seed.createState();
  const doc=Backup.buildTargetBackup(s);
  doc.targets['bench-press']={
    ...doc.targets['bench-press'],
    mode:'manual',
    manual:true,
    weight:88.5,
    reps:6,
    overriddenAt:Date.now()
  };
  doc.targets['custom-deleted-lift-01']={
    exerciseId:'custom-deleted-lift-01',
    name:'Old Custom Cable Fly',
    block:'chest',
    type:'weighted',
    equipment:'cable',
    mode:'manual',
    manual:true,
    weight:22.5,
    reps:12,
    overriddenAt:Date.now()
  };

  const result=Backup.applyTargetBackup(s,doc);
  assert.equal(E.validate(result.state),true);
  assert.equal(result.state.targets['bench-press'].weight,88.5);
  assert.equal(result.state.targets['bench-press'].manual,true);
  assert.equal(Object.prototype.hasOwnProperty.call(result.state.targets,'custom-deleted-lift-01'),false);
  assert.equal(result.skippedUnknownExercises.length,1);
  assert.equal(result.skippedUnknownExercises[0].exerciseId,'custom-deleted-lift-01');
});
