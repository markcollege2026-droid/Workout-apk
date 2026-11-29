// Deploy as a web app: execute as the owner, access Anyone. Configure script
// properties BACKUP_RECIPIENT and BACKUP_TOKEN; never put a real token here.
function doPost(e) {
  const respond = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  const fail = error => respond({ok:false,error});
  let body;
  try {
    const raw = e && e.postData && e.postData.contents;
    if (typeof raw !== 'string' || !raw.length || raw.length > 250000) return fail('bad_request');
    body = JSON.parse(raw);
    if (!body || !/^(session|manual|test)-[A-Za-z0-9_-]{1,100}$/.test(body.id) ||
        !['session','manual','test'].includes(body.kind) || !body.id.startsWith(body.kind+'-')) return fail('bad_request');
  } catch (_) { return fail('bad_request'); }
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('BACKUP_TOKEN') || '';
  const recipient = props.getProperty('BACKUP_RECIPIENT') || '';
  if (!/^[A-Za-z0-9_-]{32,160}$/.test(token) || !sameToken_(body.token,token)) return fail('unauthorized');
  if (!recipient || typeof body.recipient!=='string' || body.recipient.toLowerCase() !== recipient.toLowerCase() ||
      recipient.length>254 || !/^[^\s,;<>@]+@[^\s,;<>@]+\.[A-Za-z]{2,63}$/.test(recipient)) return fail('bad_recipient');
  if (body.kind!=='test' && !validBackup_(body.backup)) return fail('bad_request');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(2000)) return fail('busy');
  try {
    // Store a bounded digest ledger, not the token, backup or email body. A retry
    // after a lost HTTP response is acknowledged without sending another email.
    let sent = [];
    try { sent = JSON.parse(props.getProperty('FORGE_SENT_IDS') || '[]'); } catch (_) {}
    if (!Array.isArray(sent)) sent = [];
    const fingerprint = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,recipient+'\n'+body.id));
    if (sent.includes(fingerprint)) return respond({ok:true,id:body.id,duplicate:true});
    if (MailApp.getRemainingDailyQuota() < 1) return fail('quota');
    if (body.kind==='test') {
      MailApp.sendEmail({to:recipient,subject:'Forge backup: test email',body:'Your Forge backup web app can send mail to this address.'});
    } else {
      const date = new Date(body.backup.createdAt).toISOString().replace(/[:.]/g,'-');
      const name = 'forge-targets-'+date+'-'+body.id+'.json';
      const attachment = Utilities.newBlob(JSON.stringify(body.backup,null,2),'application/json',name);
      MailApp.sendEmail({to:recipient,subject:'Forge target backup · '+date.slice(0,10),body:'This JSON contains manually configured workout targets. Import it in Forge Settings to restore matching exercise targets.',attachments:[attachment]});
    }
    sent.push(fingerprint);
    props.setProperty('FORGE_SENT_IDS',JSON.stringify(sent.slice(-160)));
    return respond({ok:true,id:body.id});
  } catch (_) {
    // Never log payloads, recipient, tokens or provider exception texts.
    return fail('mail_failed');
  } finally { lock.releaseLock(); }
}
function sameToken_(input, expected) {
  if (typeof input !== 'string' || input.length !== expected.length) return false;
  let difference = 0;
  for (let i=0;i<expected.length;i++) difference |= input.charCodeAt(i)^expected.charCodeAt(i);
  return difference===0;
}
function validBackup_(b) {
  if (!b || b.format!=='forge-targets' || b.version!==1 || !Number.isFinite(b.createdAt) || b.createdAt<0 || b.createdAt>1e14 || !Array.isArray(b.targets) || b.targets.length>1000) return false;
  const ids = new Set();
  return b.targets.every(t => {
    if (!t || typeof t.exerciseId!=='string' || !/^[A-Za-z0-9_-]{1,80}$/.test(t.exerciseId) ||
        ['__proto__','constructor','prototype'].includes(t.exerciseId) || ids.has(t.exerciseId) || t.manual!==true ||
        !Number.isFinite(t.weight) || t.weight<0 || t.weight>1000 || !Number.isInteger(t.reps) || t.reps<1 || t.reps>3600 ||
        (t.overriddenAt!==undefined&&(!Number.isFinite(t.overriddenAt)||t.overriddenAt<0||t.overriddenAt>1e14))) return false;
    ids.add(t.exerciseId);return true;
  });
}
