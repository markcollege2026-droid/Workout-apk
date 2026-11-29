/**
 * Forge Workout — Automatic Target Backup Relay (Google Apps Script)
 *
 * Sends versioned JSON target backups to your Gmail inbox using MailApp.sendEmail().
 * Requires no Google Drive on the phone, no SMTP, no App Password, and no 2SV setup.
 *
 * Script Properties (Project Settings -> Script Properties):
 *   - FORGE_BACKUP_TOKEN (Required): Shared secret string (minimum 8 characters)
 *   - ALLOWED_RECIPIENT  (Optional): If set, restricts delivery exclusively to this email address
 */

var MAX_PAYLOAD_CHARS = 5 * 1024 * 1024; // 5 MB safety bound

function doPost(e) {
  try {
    if (!e || !e.postData || typeof e.postData.contents !== 'string') {
      return jsonResponse({ ok: false, code: 'BAD_REQUEST', error: 'Missing JSON request body.' });
    }
    if (e.postData.contents.length > MAX_PAYLOAD_CHARS) {
      return jsonResponse({ ok: false, code: 'PAYLOAD_TOO_LARGE', error: 'Request exceeds the 5 MB limit.' });
    }

    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, code: 'INVALID_JSON', error: 'Request body is not valid JSON.' });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ ok: false, code: 'BAD_REQUEST', error: 'Request body must be a JSON object.' });
    }

    var props = PropertiesService.getScriptProperties();
    var expectedToken = props.getProperty('FORGE_BACKUP_TOKEN');
    if (!expectedToken || expectedToken.length < 8) {
      return jsonResponse({
        ok: false,
        code: 'SERVER_NOT_CONFIGURED',
        error: 'Script Property FORGE_BACKUP_TOKEN is not configured (minimum 8 characters).'
      });
    }

    var providedToken = typeof body.token === 'string' ? body.token : '';
    if (!constantTimeEquals(providedToken, expectedToken)) {
      return jsonResponse({ ok: false, code: 'UNAUTHORIZED', error: 'Invalid shared backup token.' });
    }

    var action = body.action === 'test' ? 'test' : (body.action === 'backup' ? 'backup' : '');
    if (!action) {
      return jsonResponse({ ok: false, code: 'BAD_ACTION', error: 'Unsupported action. Expected "backup" or "test".' });
    }

    var allowedRecipient = (props.getProperty('ALLOWED_RECIPIENT') || '').trim();
    var requestedRecipient = typeof body.recipient === 'string' ? body.recipient.trim() : '';
    var recipient = allowedRecipient || requestedRecipient;
    if (!isValidEmail(recipient)) {
      return jsonResponse({ ok: false, code: 'INVALID_RECIPIENT', error: 'A valid recipient email address is required.' });
    }
    if (allowedRecipient && requestedRecipient && allowedRecipient.toLowerCase() !== requestedRecipient.toLowerCase()) {
      return jsonResponse({
        ok: false,
        code: 'RECIPIENT_MISMATCH',
        error: 'Recipient does not match ALLOWED_RECIPIENT configured in Script Properties.'
      });
    }

    var remainingQuota = MailApp.getRemainingDailyQuota();
    if (typeof remainingQuota === 'number' && remainingQuota < 1) {
      return jsonResponse({
        ok: false,
        code: 'QUOTA_EXCEEDED',
        error: 'Google Apps Script daily email quota is temporarily exhausted. Forge will keep your backup queued and retry later.',
        remainingQuota: 0
      });
    }

    var nowIso = new Date().toISOString();
    if (action === 'test') {
      var testFilename = sanitizeFilename(body.filename || ('forge-target-backup-test-' + nowIso.slice(0, 10) + '.json'));
      var sampleBackup = (body.backup && typeof body.backup === 'object')
        ? JSON.stringify(body.backup, null, 2)
        : JSON.stringify({
            format: 'forge-target-backup-test',
            schemaVersion: 1,
            createdAt: nowIso,
            note: 'Test verification from Forge Workout.'
          }, null, 2);
      var testBlob = Utilities.newBlob(sampleBackup, 'application/json', testFilename);
      MailApp.sendEmail({
        to: recipient,
        subject: '[Forge Workout] Test Email Backup Connected (' + nowIso.slice(0, 10) + ')',
        body: [
          'Your Forge Workout automatic email backup relay is connected and working.',
          '',
          'Timestamp (UTC): ' + nowIso,
          'Attachment: ' + testFilename,
          '',
          'After every committed workout session, Forge will automatically email your',
          'versioned target backup JSON to this inbox.'
        ].join('\n'),
        attachments: [testBlob]
      });
      return jsonResponse({
        ok: true,
        action: 'test',
        sentAt: nowIso,
        filename: testFilename,
        remainingQuota: Math.max(0, MailApp.getRemainingDailyQuota())
      });
    }

    // Validate backup payload for 'backup' action
    var backupObj = body.backup;
    if (typeof backupObj === 'string') {
      try {
        backupObj = JSON.parse(backupObj);
      } catch (err) {
        return jsonResponse({ ok: false, code: 'INVALID_BACKUP', error: 'Backup payload is not valid JSON.' });
      }
    }
    var validationError = validateBackupEnvelope(backupObj);
    if (validationError) {
      return jsonResponse({ ok: false, code: 'INVALID_BACKUP', error: validationError });
    }

    var dateStamp = (typeof backupObj.createdAt === 'string' && backupObj.createdAt.length >= 10)
      ? backupObj.createdAt.slice(0, 10)
      : nowIso.slice(0, 10);
    var filename = sanitizeFilename(body.filename || ('forge-targets-' + dateStamp + '.json'));
    var serializedBackup = JSON.stringify(backupObj, null, 2);
    var attachment = Utilities.newBlob(serializedBackup, 'application/json', filename);

    var summary = backupObj.summary || {};
    var manualCount = Number(summary.manualTargets) || 0;
    var autoCount = Number(summary.configuredAutomaticTargets) || 0;
    var totalCount = Number(summary.totalExercises) || Object.keys(backupObj.targets || {}).length;

    var subject = '[Forge Backup] Workout Targets · ' + dateStamp + ' (' + manualCount + ' manual, ' + autoCount + ' auto)';
    var emailLines = [
      'Forge Workout — Automatic Target Backup',
      '=======================================',
      'Created (UTC): ' + (backupObj.createdAt || nowIso),
      'Backup format: ' + backupObj.format + ' (v' + backupObj.schemaVersion + ')',
      'Exercises included: ' + totalCount,
      'Manual target overrides: ' + manualCount,
      'Configured automatic targets: ' + autoCount,
      ''
    ];
    if (backupObj.sessionSummary && typeof backupObj.sessionSummary === 'object') {
      emailLines.push('Committed session: ' + (backupObj.sessionSummary.sessionId || 'n/a'));
      if (Array.isArray(backupObj.sessionSummary.blocks) && backupObj.sessionSummary.blocks.length) {
        emailLines.push('Blocks trained: ' + backupObj.sessionSummary.blocks.join(', '));
      }
      if (typeof backupObj.sessionSummary.workingSets === 'number') {
        emailLines.push('Working sets logged: ' + backupObj.sessionSummary.workingSets);
      }
      emailLines.push('');
    }
    emailLines.push(
      'To restore these targets in Forge Workout:',
      '1. Download the attached JSON file (' + filename + ') to your phone.',
      '2. Open Forge -> Settings -> Email Target Backups -> Restore target backup.',
      '   Forge will create a safety snapshot first and restore your targets without overwriting workout history or app settings.'
    );

    MailApp.sendEmail({
      to: recipient,
      subject: subject,
      body: emailLines.join('\n'),
      attachments: [attachment]
    });

    return jsonResponse({
      ok: true,
      action: 'backup',
      sentAt: nowIso,
      filename: filename,
      remainingQuota: Math.max(0, MailApp.getRemainingDailyQuota())
    });
  } catch (err) {
    var message = err && err.message ? String(err.message) : 'Unexpected Apps Script error';
    var isQuota = /quota|limit|too many/i.test(message);
    return jsonResponse({
      ok: false,
      code: isQuota ? 'QUOTA_EXCEEDED' : 'INTERNAL_ERROR',
      error: isQuota
        ? 'Google Apps Script email quota reached. Forge will keep your backup queued and retry automatically.'
        : 'Apps Script error: ' + message.slice(0, 240)
    });
  }
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: 'forge-target-backup-relay',
    schemaVersion: 1,
    message: 'Forge Target Backup Relay is deployed. Use HTTPS POST from Forge Workout.'
  });
}

function validateBackupEnvelope(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return 'Backup document must be a JSON object.';
  }
  if (doc.format !== 'forge-target-backup') {
    return 'Unsupported backup format.';
  }
  if (doc.schemaVersion !== 1) {
    return 'Unsupported backup schemaVersion.';
  }
  if (!doc.targets || typeof doc.targets !== 'object' || Array.isArray(doc.targets)) {
    return 'Backup document is missing targets map.';
  }
  return null;
}

function sanitizeFilename(name) {
  var cleaned = String(name || 'forge-targets.json')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 120);
  if (!/\.json$/i.test(cleaned)) cleaned += '.json';
  if (cleaned.charAt(0) === '.') cleaned = 'forge' + cleaned;
  return cleaned;
}

function isValidEmail(email) {
  return typeof email === 'string' &&
    email.length >= 3 &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function constantTimeEquals(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  var diff = a.length ^ b.length;
  var maxLen = Math.max(a.length, b.length);
  for (var i = 0; i < maxLen; i++) {
    var ca = i < a.length ? a.charCodeAt(i) : 0;
    var cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= (ca ^ cb);
  }
  return diff === 0;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
