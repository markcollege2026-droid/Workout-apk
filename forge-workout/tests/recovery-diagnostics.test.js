'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const inspect = require('../android/recovery/assets/validate');
const engine = require('../www/engine');
const {createState} = require('../www/seed');
test('recovery diagnostics recognize malformed JSON without revealing text', () => {
  const report = inspect('{sensitive workout content', engine);
  assert.equal(report.status, 'invalid_json');
  assert.ok(!JSON.stringify(report).includes('sensitive'));
});
test('recovery diagnostics use the normal validator and test legacy migration only in memory', () => {
  const raw = JSON.stringify({...createState(), version: 1});
  assert.deepEqual(inspect(raw, engine), {status: 'valid', storedJsonVersion: 1, validatedJsonVersion: 2, workspaceUpdatedEpochMillis: JSON.parse(raw).updatedAt});
  assert.equal(JSON.parse(raw).version, 1);
  const rejected = inspect('{"version":2,"exercises":[]}', engine);
  assert.equal(rejected.status, 'validation_failed');
  assert.equal(rejected.error, 'Invalid backup: exercise list');
});
