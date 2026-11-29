/* Exactly the normal loader's validation, against an exported copy only. */
(function(root) {
  'use strict';
  function inspect(raw, engine) {
    // Some JS parser errors include source excerpts; never put workout content in the diagnostics.
    let parsed;
    try { parsed = JSON.parse(raw); }
    catch (error) {
      const at = /\bposition (\d+)/i.exec(error.message);
      return {status: 'invalid_json', error: 'JSON.parse rejected the stored text' + (at ? ' at character ' + at[1] : '')};
    }
    const report = {status: 'valid', storedJsonVersion: typeof parsed?.version === 'number' ? parsed.version : null};
    if (typeof parsed?.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)) report.workspaceUpdatedEpochMillis = parsed.updatedAt;
    let stage = 'migration';
    try {
      if (parsed?.version === 1) engine.migrate(parsed);
      stage = 'validation';
      engine.validate(parsed);
      report.validatedJsonVersion = parsed.version;
    } catch (error) {
      report.status = stage + '_failed';
      report.error = error.message.startsWith('Invalid backup: ') ? error.message : 'Workspace could not be checked: ' + error.name;
    }
    return report;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = inspect;
  else if (root.RecoveryInput) {
    try {
      const chunks = [];
      let offset = 0, text;
      while ((text = root.RecoveryInput.chunk(offset)) !== '') { chunks.push(text); offset += text.length; }
      if (!root.ForgeEngine) throw new Error('Diagnostic engine did not load');
      root.RecoveryInput.done(JSON.stringify(inspect(chunks.join(''), root.ForgeEngine)));
    } catch (error) { root.RecoveryInput.done(JSON.stringify({status: 'not_checked', error: 'Diagnostic script failed'})); }
  }
})(typeof window === 'undefined' ? globalThis : window);
