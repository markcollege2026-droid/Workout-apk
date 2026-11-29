'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');

const Seed=require('../www/seed.js');
const E=require('../www/engine.js');
const BUNDLE=fs.readFileSync(path.join(__dirname,'..','www','forge.js'),'utf8');
const HTML=fs.readFileSync(path.join(__dirname,'..','www','index.html'),'utf8')
  .replace('<script src="forge.js"></script>','');

function createNativeSqliteMock(initialRow1='',initialRow2=null){
  const state={
    row1:initialRow1,
    row2:initialRow2,
    quarantine:[],
    locked:false,
    failSave:false,
    failRestore:false,
    saveCalls:0
  };
  const bridge={
    __db:state,
    loadState:()=>{
      if(state.throwOnLoad){
        state.locked=true;
        return JSON.stringify({storageError:true,nativeError:'CursorWindow allocation of 2048 kb failed'});
      }
      return state.row1;
    },
    setWriteLock:locked=>{state.locked=!!locked;},
    saveState:json=>{
      state.saveCalls++;
      if(state.locked)return 'Storage is write-locked until workspace recovery completes';
      if(state.failSave)return 'SQLite error: disk full';
      const parsed=JSON.parse(json);
      if(parsed.version<1||parsed.version>2)return 'Unsupported state';
      if(state.row1)state.row2={text:state.row1,modified:Date.now()};
      state.row1=json;
      return 'ok';
    },
    quarantineCurrent:reason=>{
      if(state.row1)state.quarantine.unshift({raw:state.row1,reason,quarantinedAt:Date.now()});
      return 'ok';
    },
    quarantineState:()=>{
      if(!state.quarantine.length)return JSON.stringify({available:false});
      const latest=state.quarantine[0];
      return JSON.stringify({available:true,quarantinedAt:latest.quarantinedAt,reason:latest.reason,state:latest.raw});
    },
    replaceLockedState:(json,reason)=>{
      if(state.failSave)return 'Could not persist recovered workspace.';
      const parsed=JSON.parse(json);
      if(parsed.version<1||parsed.version>2)return 'Unsupported state';
      if(state.row1)state.quarantine.unshift({raw:state.row1,reason,quarantinedAt:Date.now()});
      state.row1=json;
      state.locked=false;
      return 'ok';
    },
    previousState:()=>{
      if(!state.row2)return JSON.stringify({available:false});
      return JSON.stringify({available:true,modified:state.row2.modified,state:state.row2.text});
    },
    restorePrevious:json=>{
      if(state.failRestore)return 'The previous workspace could not be restored.';
      const parsed=JSON.parse(json);
      if(parsed.version<1||parsed.version>2)return 'Unsupported state';
      if(state.locked){
        if(state.row1)state.quarantine.unshift({raw:state.row1,reason:'before-restore-previous',quarantinedAt:Date.now()});
      }else if(state.row1){
        state.row2={text:state.row1,modified:Date.now()};
      }
      state.row1=json;
      state.locked=false;
      return 'ok';
    },
    keepScreenAwake:()=>{},
    startTimer:()=>{},
    cancelTimer:()=>{},
    timerState:()=>'{}',
    permissions:()=>JSON.stringify({native:true,notifications:true,exact:true}),
    setReminders:()=>{},
    exportBackup:(json,name)=>{state.exported={json,name};},
    importBackup:()=>{}
  };
  return bridge;
}

function bootApp({saved=null,previous=null,native=null}={}){
  const dom=new JSDOM(HTML,{url:'https://forge.local/',runScripts:'outside-only',pretendToBeVisual:true});
  const {window}=dom;
  window.scrollTo=()=>{};
  window.setInterval=()=>1;
  window.clearInterval=()=>{};
  window.AudioContext=undefined;
  window.webkitAudioContext=undefined;
  if(native)window.Native=native;
  if(saved!==null&&!native)window.localStorage.setItem('forge.workout.v1',saved);
  if(previous!==null&&!native){
    window.localStorage.setItem('forge.workout.v1.previous',previous);
    window.localStorage.setItem('forge.workout.v1.previous.modified',String(Date.now()-60000));
  }
  window.eval(BUNDLE);
  return {dom,window,document:window.document,App:window.ForgeApp,Store:window.ForgeStore};
}

function click(window,selector){
  const el=window.document.querySelector(selector);
  assert.ok(el,`Expected element matching ${selector}`);
  el.dispatchEvent(new window.MouseEvent('click',{bubbles:true,cancelable:true}));
  return el;
}

function buildManualUserWorkspace(version=2){
  const s=Seed.createState();
  s.version=version;
  E.setTarget(s,E.ex(s,'bench-press'),82.5,7);
  E.setTarget(s,E.ex(s,'squats'),115,6);
  E.setTarget(s,E.ex(s,'pull-ups'),12.5,9);
  E.setTarget(s,E.ex(s,'plank'),10,75);
  return s;
}

// ============================================================================
// ORIGINAL INCIDENT REPRODUCTION & REGRESSION TESTS
// ============================================================================

test('REGRESSION (original data-loss incident): load failure + navigation + visibilitychange never wipes Row 1 or Row 2 with 40 default targets',()=>{
  const userPrev=buildManualUserWorkspace(2);
  // Suppose Row 1 became unreadable after an update (e.g., newer schema v3 or damaged payload),
  // while Row 2 holds the user's valid previous workspace with manual targets.
  const unreadableRow1=JSON.stringify({...buildManualUserWorkspace(2),version:3});
  const validRow2=JSON.stringify(userPrev);

  const native=createNativeSqliteMock(unreadableRow1, {text:validRow2,modified:Date.now()-120000});
  const app=bootApp({native});

  // App enters read-only locked recovery mode and surfaces the recovery dialog.
  assert.equal(app.Store.locked,true);
  assert.equal(app.App.ui.modal.type,'storage-error');
  assert.match(app.document.querySelector('#modal-title').textContent,/needs attention/);

  // Simulate exact user actions that previously rotated the 40-default seed state twice into SQLite:
  // 1) Dismissing the dialog
  click(app.window,'[data-action="close-modal"]');
  // 2) Navigating to Settings (calls A.save())
  click(app.window,'.sidebar [data-action="nav"][data-route="settings"]');
  // 3) Opening Android file picker / backgrounding Activity (visibilitychange -> hidden calls A.save())
  Object.defineProperty(app.document,'visibilityState',{value:'hidden',configurable:true});
  app.document.dispatchEvent(new app.window.Event('visibilitychange'));
  // 4) Toggling settings & navigating again (second A.save() that previously wiped Row 2!)
  click(app.window,'[data-action="setting-toggle"][data-key="sound"]');
  click(app.window,'.sidebar [data-action="nav"][data-route="progress"]');
  app.document.dispatchEvent(new app.window.Event('visibilitychange'));

  // Verify NEITHER Row 1 NOR Row 2 was overwritten!
  assert.equal(native.__db.row1,unreadableRow1,'Row 1 raw data must remain completely untouched');
  assert.equal(native.__db.row2.text,validRow2,'Row 2 previous workspace must still contain user manual targets, not 40 defaults');

  // Now the user opens recovery and restores the previous workspace:
  click(app.window,'[data-action="open-storage-recovery"]');
  click(app.window,'[data-action="recover-previous"]');
  assert.equal(app.App.ui.modal.type,'recovery');
  click(app.window,'[data-action="recover-confirm"]');

  assert.equal(app.Store.locked,false);
  assert.equal(app.Store.state.targets['bench-press'].weight,82.5);
  assert.equal(app.Store.state.targets['bench-press'].reps,7);
  assert.equal(app.Store.state.targets['bench-press'].manual,true);
  assert.equal(app.Store.state.targets['squats'].weight,115);
  // And the unreadable Row 1 was safely quarantined instead of overwriting Row 2!
  assert.equal(native.__db.quarantine.length,1);
  assert.equal(native.__db.quarantine[0].raw,unreadableRow1);
  assert.equal(native.__db.row2.text,validRow2);
  app.dom.window.close();
});

test('REGRESSION (browser localStorage): load failure + multiple UI actions never overwrite current or previous workspace',()=>{
  const validPrev=JSON.stringify(buildManualUserWorkspace(2));
  const corruptCurrent='{"version":2,"targets":{"bench-press":{"weight":82.5,TRUNCATED';
  const app=bootApp({saved:corruptCurrent,previous:validPrev});

  assert.equal(app.Store.locked,true);
  click(app.window,'[data-action="close-modal"]');
  click(app.window,'.sidebar [data-action="nav"][data-route="settings"]');
  click(app.window,'[data-action="setting-toggle"][data-key="vibrate"]');
  click(app.window,'.sidebar [data-action="nav"][data-route="today"]');

  assert.equal(app.window.localStorage.getItem('forge.workout.v1'),corruptCurrent);
  assert.equal(app.window.localStorage.getItem('forge.workout.v1.previous'),validPrev);

  // User can export the exact untouched raw workspace for inspection/backup.
  const nativeExport=createNativeSqliteMock(corruptCurrent,{text:validPrev,modified:Date.now()});
  const nativeApp=bootApp({native:nativeExport});
  click(nativeApp.window,'[data-action="export-raw-unreadable"]');
  assert.equal(nativeExport.__db.exported.json,corruptCurrent);

  app.dom.window.close();
  nativeApp.dom.window.close();
});

// ============================================================================
// CATEGORY 1: Older valid workspace schema loads and migrates without losing manual targets
// ============================================================================

test('1. Older valid v1 workspace schema loads and migrates without losing manual targets (including previous-workspace recovery)',()=>{
  const v1=buildManualUserWorkspace(1);
  // Add legacy v1 suggestions including empty sessionId and conflicting accepted/decision edge cases
  v1.suggestions['bench-press']={
    exerciseId:'bench-press',
    kind:'raise',
    weight:85,
    reps:6,
    reason:'All sets hit ceiling.',
    accepted:true,
    sessionId:'sess_legacy_01'
  };
  v1.suggestions['squats']={
    exerciseId:'squats',
    kind:'reps',
    weight:115,
    reps:7,
    reason:'Add 1 rep.',
    accepted:false,
    sessionId:'' // empty string in old v1 record should safely normalize to null, not fail regex
  };

  const rawV1=JSON.stringify(v1);
  const inspected=E.inspectWorkspace(rawV1);
  assert.equal(inspected.ok,true);
  assert.equal(inspected.category,'migrated');
  assert.equal(inspected.migratedFrom,1);
  assert.equal(inspected.state.version,2);
  assert.equal(inspected.state.targets['bench-press'].weight,82.5);
  assert.equal(inspected.state.targets['bench-press'].reps,7);
  assert.equal(inspected.state.targets['bench-press'].manual,true);
  assert.equal(inspected.state.suggestions['bench-press'].decision,'accepted');
  assert.equal(inspected.state.suggestions['bench-press'].sourceSessionId,'sess_legacy_01');
  assert.equal(inspected.state.suggestions['squats'].decision,'pending');
  assert.equal(inspected.state.suggestions['squats'].sourceSessionId,null);

  // Also verify A.openRecovery() in Settings migrates & restores a v1 previous workspace!
  const current=Seed.createState();
  const app=bootApp({saved:JSON.stringify(current),previous:rawV1});
  click(app.window,'.sidebar [data-action="nav"][data-route="settings"]');
  click(app.window,'[data-action="recover-previous"]');
  assert.equal(app.App.ui.modal.type,'recovery');
  assert.match(app.document.querySelector('#modal-title').textContent,/Restore the previous workspace/);
  click(app.window,'[data-action="recover-confirm"]');
  assert.equal(app.Store.state.targets['bench-press'].weight,82.5);
  assert.equal(app.Store.state.targets['bench-press'].manual,true);
  app.dom.window.close();
});

// ============================================================================
// CATEGORY 2: Workspace with unknown fields loads without losing targets or unknown fields
// ============================================================================

test('2. Workspace with unknown fields loads and migrates without losing targets or unknown fields',()=>{
  const v1=buildManualUserWorkspace(1);
  v1.futureRootMeta={cloudSyncId:'abc-123',tags:['hypertrophy']};
  v1.exercises[0].customCue='Drive upper back into bench';
  v1.targets['bench-press'].customSource='coach-override';
  v1.settings.futureTheme='oled-dark';

  const app=bootApp({saved:JSON.stringify(v1)});
  assert.equal(app.Store.error,null);
  assert.equal(app.Store.locked,false);
  assert.equal(app.Store.state.targets['bench-press'].weight,82.5);
  assert.equal(app.Store.state.targets['bench-press'].reps,7);
  assert.equal(app.Store.state.targets['bench-press'].manual,true);
  assert.equal(app.Store.state.targets['bench-press'].customSource,'coach-override');
  assert.deepEqual(JSON.parse(JSON.stringify(app.Store.state.futureRootMeta)),{cloudSyncId:'abc-123',tags:['hypertrophy']});
  assert.equal(app.Store.state.exercises[0].customCue,'Drive upper back into bench');
  assert.equal(app.Store.state.settings.futureTheme,'oled-dark');
  app.dom.window.close();
});

// ============================================================================
// CATEGORY 3: Workspace with missing optional fields loads safely with defaults without overwriting user values
// ============================================================================

test('3. Workspace with missing optional fields loads safely with defaults without overwriting user values',()=>{
  const sparse=buildManualUserWorkspace(1);
  sparse.settings.rest=150; // Custom user timer value must NOT be overwritten
  delete sparse.settings.warmupRest;
  delete sparse.settings.transition;
  delete sparse.settings.triples;
  delete sparse.settings.reminders;
  delete sparse.pairOverrides;
  delete sparse.suggestions;
  delete sparse.bodyweights;
  delete sparse.exercises[0].note;
  delete sparse.exercises[0].rest;
  delete sparse.exercises[0].substitutes;
  // Remove an untouched exercise's target entry while keeping bench-press manual target
  delete sparse.targets['overhead-press'];

  const app=bootApp({saved:JSON.stringify(sparse)});
  assert.equal(app.Store.error,null);
  assert.equal(app.Store.locked,false);
  // User values preserved:
  assert.equal(app.Store.state.targets['bench-press'].weight,82.5);
  assert.equal(app.Store.state.targets['bench-press'].reps,7);
  assert.equal(app.Store.state.targets['bench-press'].manual,true);
  assert.equal(app.Store.state.settings.rest,150);
  // Missing optional fields safely defaulted:
  assert.equal(app.Store.state.settings.warmupRest,45);
  assert.equal(app.Store.state.settings.transition,10);
  assert.equal(app.Store.state.settings.triples,false);
  assert.deepEqual(JSON.parse(JSON.stringify(app.Store.state.settings.reminders)),{days:[],time:'18:00'});
  assert.equal(app.Store.state.targets['overhead-press'].weight,null);
  app.dom.window.close();
});

// ============================================================================
// CATEGORY 4: Corrupt JSON & distinct error classifications never trigger silent overwrite;
//             explicit user-confirmed salvage recovers intact manual targets safely
// ============================================================================

test('4. Corrupt JSON, SQLite read errors, unsupported versions, and invalid individual records are distinguished and never silently overwrite data',()=>{
  // 4a. Corrupt JSON
  const corrupt=E.inspectWorkspace('{not valid json');
  assert.equal(corrupt.ok,false);
  assert.equal(corrupt.category,'corrupt-json');

  // 4b. Native SQLite read error sentinel (e.g. >2MB CursorWindow failure on older bridge)
  const storageErr=E.inspectWorkspace(JSON.stringify({storageError:true,nativeError:'Window full'}));
  assert.equal(storageErr.ok,false);
  assert.equal(storageErr.category,'storage-read-error');
  assert.match(storageErr.error,/Window full/);

  // 4c. Unsupported newer version
  const future=buildManualUserWorkspace(2);
  future.version=9;
  const unsupported=E.inspectWorkspace(JSON.stringify(future));
  assert.equal(unsupported.ok,false);
  assert.equal(unsupported.category,'unsupported-version');
  assert.equal(unsupported.newerVersion,true);

  // 4d. Single invalid individual record inside an otherwise valid workspace with manual targets
  const damaged=buildManualUserWorkspace(2);
  damaged.pairOverrides['bench-press|deleted-exercise-id']=true;
  damaged.targets['deadlift']={weight:-50,reps:0}; // single damaged target
  const rawDamaged=JSON.stringify(damaged);
  const recDiag=E.inspectWorkspace(rawDamaged);
  assert.equal(recDiag.ok,false);
  assert.equal(recDiag.category,'invalid-records');
  assert.equal(recDiag.canSalvage,true);
  assert.equal(recDiag.salvageSummary.manualTargets,4);

  // Booting with rawDamaged does NOT auto-overwrite; user must explicitly preview & confirm salvage!
  const app=bootApp({saved:rawDamaged});
  assert.equal(app.Store.locked,true);
  assert.equal(app.window.localStorage.getItem('forge.workout.v1'),rawDamaged);

  click(app.window,'[data-action="salvage-preview"]');
  assert.equal(app.App.ui.modal.type,'salvage-preview');
  // Still untouched before confirmation:
  assert.equal(app.window.localStorage.getItem('forge.workout.v1'),rawDamaged);

  click(app.window,'[data-action="salvage-confirm"]');
  assert.equal(app.Store.locked,false);
  assert.equal(app.Store.state.targets['bench-press'].weight,82.5);
  assert.equal(app.Store.state.targets['squats'].weight,115);
  assert.equal(app.Store.state.targets['pull-ups'].weight,12.5);
  assert.equal(app.Store.state.targets['plank'].reps,75);
  // Original raw workspace was archived into quarantine!
  const quarantine=app.Store.quarantine();
  assert.equal(quarantine.available,true);
  assert.equal(quarantine.text,rawDamaged);
  app.dom.window.close();
});

// ============================================================================
// CATEGORY 5: Failed migrations preserve original data
// ============================================================================

test('5. Failed migrations preserve the original workspace object and stored raw data without partial mutation',()=>{
  const brokenV1=buildManualUserWorkspace(1);
  // Inject invalid data that causes post-migration validation to fail:
  brokenV1.settings.dumbbells=[]; // invalid empty equipment list
  brokenV1.suggestions['bench-press']={
    exerciseId:'bench-press',
    kind:'raise',
    weight:85,
    reps:6,
    reason:'Raise',
    accepted:true,
    sessionId:'sess_1'
  };
  const snapshotBefore=JSON.stringify(brokenV1);

  assert.throws(()=>E.migrate(brokenV1),/Invalid backup: equipment weights/);
  // brokenV1 must remain 100% identical (still version 1, suggestions unmutated, manual targets intact)!
  assert.equal(JSON.stringify(brokenV1),snapshotBefore);
  assert.equal(brokenV1.version,1);
  assert.equal(brokenV1.targets['bench-press'].weight,82.5);
});

// ============================================================================
// CATEGORY 6: Previous-workspace & backup restoration are transactional and never report success unless persisted
// ============================================================================

test('6. Previous-workspace and backup restoration are transactional, preserve data on failure, and never report false success',()=>{
  const current=Seed.createState();
  E.setTarget(current,E.ex(current,'bench-press'),60,8);
  const previous=buildManualUserWorkspace(2); // bench-press = 82.5 x 7

  const native=createNativeSqliteMock(JSON.stringify(current),{text:JSON.stringify(previous),modified:Date.now()-5000});
  native.__db.failRestore=true;

  const app=bootApp({native});
  click(app.window,'.sidebar [data-action="nav"][data-route="settings"]');
  click(app.window,'[data-action="recover-previous"]');
  click(app.window,'[data-action="recover-confirm"]');

  // Restore failed at SQLite layer -> in-memory state and SQLite row 1 MUST still be 60 kg!
  assert.equal(app.Store.state.targets['bench-press'].weight,60);
  assert.equal(JSON.parse(native.__db.row1).targets['bench-press'].weight,60);
  assert.match(app.document.getElementById('toast').textContent,/Recovery failed/);

  // Also test JSON backup restore ('restore-confirm') when SQLite save fails:
  native.__db.failSave=true;
  app.App.importData(JSON.stringify(previous));
  assert.equal(app.App.ui.modal.type,'restore');
  click(app.window,'[data-action="restore-confirm"]');

  // Must NOT claim "Workspace restored" and must NOT mutate Store.state!
  assert.equal(app.Store.state.targets['bench-press'].weight,60);
  assert.match(app.document.getElementById('toast').textContent,/Restore failed/);

  // Once SQLite succeeds, restoration persists, verifies, and updates state cleanly:
  native.__db.failSave=false;
  click(app.window,'[data-action="restore-confirm"]');
  assert.equal(app.Store.state.targets['bench-press'].weight,82.5);
  assert.equal(JSON.parse(native.__db.row1).targets['bench-press'].weight,82.5);
  assert.match(app.document.getElementById('toast').textContent,/Workspace restored/);

  app.dom.window.close();
});

// ============================================================================
// CATEGORY 7: Manual target weights and reps survive save, reload, migration, and app restart
// ============================================================================

test('7. Manual target weights and reps survive save, reload, v1->v2 migration, and multiple app restarts',()=>{
  const native=createNativeSqliteMock('');
  // Session 1: user configures manual fractional & out-of-range targets and saves
  const app1=bootApp({native});
  const s1=app1.App.s();
  E.setTarget(s1,E.ex(s1,'bench-press'),73.75,13); // non-loadable weight, above 6-10 rep range
  E.setTarget(s1,E.ex(s1,'hammer-curls'),27.5,4);  // non-loadable dumbbell, below rep range
  E.setTarget(s1,E.ex(s1,'pull-ups'),11.25,11);    // bodyweight + fractional added load
  E.setTarget(s1,E.ex(s1,'plank'),0,95);           // timed manual hold duration
  assert.equal(app1.App.save(),true);
  app1.dom.window.close();

  // Downgrade persisted JSON version tag to 1 to simulate upgrading across schema versions on restart
  const stored=JSON.parse(native.__db.row1);
  stored.version=1;
  native.__db.row1=JSON.stringify(stored);

  // Session 2: restart & migrate v1 -> v2
  const app2=bootApp({native});
  assert.equal(app2.Store.error,null);
  assert.equal(app2.Store.migratedFrom,1);
  assert.equal(app2.Store.state.version,2);
  assert.deepEqual(
    {w:app2.Store.state.targets['bench-press'].weight,r:app2.Store.state.targets['bench-press'].reps,m:app2.Store.state.targets['bench-press'].manual},
    {w:73.75,r:13,m:true}
  );
  assert.deepEqual(
    {w:app2.Store.state.targets['hammer-curls'].weight,r:app2.Store.state.targets['hammer-curls'].reps,m:app2.Store.state.targets['hammer-curls'].manual},
    {w:27.5,r:4,m:true}
  );
  assert.deepEqual(
    {w:app2.Store.state.targets['pull-ups'].weight,r:app2.Store.state.targets['pull-ups'].reps,m:app2.Store.state.targets['pull-ups'].manual},
    {w:11.25,r:11,m:true}
  );
  assert.deepEqual(
    {w:app2.Store.state.targets['plank'].weight,r:app2.Store.state.targets['plank'].reps,m:app2.Store.state.targets['plank'].manual},
    {w:0,r:95,m:true}
  );
  app2.dom.window.close();

  // Session 3: second full restart on migrated v2 data
  const app3=bootApp({native});
  assert.equal(app3.Store.error,null);
  assert.equal(app3.Store.state.targets['bench-press'].weight,73.75);
  assert.equal(app3.Store.state.targets['bench-press'].reps,13);
  assert.equal(app3.Store.state.targets['hammer-curls'].weight,27.5);
  assert.equal(app3.Store.state.targets['pull-ups'].weight,11.25);
  assert.equal(app3.Store.state.targets['plank'].reps,95);
  app3.dom.window.close();
});
