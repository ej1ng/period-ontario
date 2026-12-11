// Google Apps Script for The Periodical sign-ups, with email confirmation (double opt-in).
// This does not run as part of the website. It is pasted into the Google Sheet
// (Extensions > Apps Script) and deployed as a web app; the website's server
// posts to that web app's URL.
//
// How a sign-up works:
//   1. The site sends { action: 'subscribe', email, confirmUrl }. The email is saved as "pending"
//      and gets a message with a one-time link: confirmUrl?token=...
//   2. Clicking the link makes the site send { action: 'confirm', token }, which marks the row "confirmed".
// Only "confirmed" rows are real subscribers. Rows from before this change have no status.
//
// Sheet layout (no header row):
//   A signed up   B email   C status   D token   E link sent   F confirmed

var STATUS = 3;
var TOKEN = 4;
var SENT = 5;
var CONFIRMED = 6;
var RESEND_AFTER_MS = 10 * 60 * 1000; // at most one confirmation email per address every 10 minutes
var LINK_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000; // links work for 7 days

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return respond({ ok: false, error: 'bad request' });
  }

  // One request at a time, so two submissions can't clash.
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (body.action === 'confirm') return respond(confirm(String(body.token || '')));
    return respond(subscribe(String(body.email || '').trim().toLowerCase(), String(body.confirmUrl || '')));
  } finally {
    lock.releaseLock();
  }
}

function subscribe(email, confirmUrl) {
  if (!email || email.indexOf('@') === -1 || email.length > 200) return { ok: false, error: 'invalid email' };
  if (!/^https?:\/\//.test(confirmUrl)) return { ok: false, error: 'missing confirm link' };

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var row = findRow(sheet, 2, email);
  var now = new Date();

  if (row) {
    var status = sheet.getRange(row, STATUS).getValue();
    // Already on the list: no email needed, and the site tells them so.
    if (status === 'confirmed') return { ok: true, already: true };
    var sent = sheet.getRange(row, SENT).getValue();
    // Don't let the form be used to flood someone's inbox.
    if (sent instanceof Date && now - sent < RESEND_AFTER_MS) return { ok: true };
  }

  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, error: 'email quota used up for today' };

  var token = Utilities.getUuid().replace(/-/g, '');
  if (row) {
    sheet.getRange(row, STATUS, 1, 3).setValues([['pending', token, now]]);
  } else {
    sheet.appendRow([now, email, 'pending', token, now, '']);
  }

  var link = confirmUrl + '?token=' + token;
  MailApp.sendEmail({
    to: email,
    name: 'PERIOD. Ontario',
    subject: 'Confirm your sign-up for The Periodical',
    body:
      'Someone (hopefully you) asked to sign this email up for The Periodical, the PERIOD. Ontario newsletter.\n\n' +
      'To confirm, open this link:\n' + link + '\n\n' +
      "If this wasn't you, ignore this email and you won't be signed up.",
    htmlBody:
      '<p>Someone (hopefully you) asked to sign this email up for <b>The Periodical</b>, the PERIOD. Ontario newsletter.</p>' +
      '<p><a href="' + link + '" style="display:inline-block;padding:10px 18px;background:#EF4036;color:#fff;' +
      'border-radius:8px;text-decoration:none;font-weight:bold">Confirm my sign-up</a></p>' +
      "<p style=\"color:#666\">If this wasn't you, ignore this email and you won't be signed up. The link works for 7 days.</p>",
  });
  return { ok: true };
}

function confirm(token) {
  if (!/^[a-f0-9]{32}$/.test(token)) return { ok: false, error: 'unknown link' };
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var row = findRow(sheet, TOKEN, token);
  if (!row) return { ok: false, error: 'unknown link' };

  if (sheet.getRange(row, STATUS).getValue() === 'confirmed') return { ok: true };
  var sent = sheet.getRange(row, SENT).getValue();
  if (!(sent instanceof Date) || new Date() - sent > LINK_LIFETIME_MS) return { ok: false, error: 'expired' };

  sheet.getRange(row, STATUS).setValue('confirmed');
  sheet.getRange(row, CONFIRMED).setValue(new Date());
  return { ok: true };
}

/** The 1-based row whose `column` equals `value`, or 0. */
function findRow(sheet, column, value) {
  var last = sheet.getLastRow();
  if (last < 1) return 0;
  var values = sheet.getRange(1, column, last, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim().toLowerCase() === value) return i + 1;
  }
  return 0;
}

/**
 * Run this once from the Apps Script editor (pick "authorize" next to Run) after pasting the script.
 * It makes Google ask for permission to send email, which the confirmation emails need.
 */
function authorize() {
  Logger.log('Emails left today: ' + MailApp.getRemainingDailyQuota());
}

function respond(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
