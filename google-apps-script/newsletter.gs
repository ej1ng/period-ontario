// Google Apps Script for The Periodical sign-ups.
// This does not run as part of the website. It is pasted into the Google Sheet
// (Extensions > Apps Script) and deployed as a web app; the website's server
// posts each sign-up to that web app's URL.
//
// Sheet layout: column A = signed-up time, column B = email.

function doPost(e) {
  var email = '';
  try {
    email = String(JSON.parse(e.postData.contents).email || '').trim().toLowerCase();
  } catch (err) {
    return respond({ ok: false, error: 'bad request' });
  }

  if (!email || email.indexOf('@') === -1 || email.length > 200) {
    return respond({ ok: false, error: 'invalid email' });
  }

  // One sign-up at a time, so two people submitting together can't clash.
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var lastRow = sheet.getLastRow();
    var existing = lastRow > 0 ? sheet.getRange(1, 2, lastRow, 1).getValues() : [];
    var alreadySignedUp = existing.some(function (row) {
      return String(row[0]).trim().toLowerCase() === email;
    });

    if (!alreadySignedUp) {
      sheet.appendRow([new Date(), email]);
    }
  } finally {
    lock.releaseLock();
  }

  return respond({ ok: true });
}

function respond(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
