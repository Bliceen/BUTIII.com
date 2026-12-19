/**
 * BUTIII leads → Google Sheet (+ optional email to you).
 * Paste into Extensions → Apps Script of your "BUTIII leads" sheet. See LEADS-SETUP.md.
 *
 * Script properties (Project Settings → Script properties):
 *   SECRET     the same value as LEADS_WEBHOOK_SECRET in Vercel (required)
 *   NOTIFY_TO  your email address(es), comma-separated (optional: an email per lead)
 */
function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false });
  }
  // Only posts from the website, carrying the shared secret.
  if (data.source !== "butiii.com" || !props.getProperty("SECRET") || data.secret !== props.getProperty("SECRET")) {
    return reply({ ok: false });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var tab = data.kind === "quote" ? "Quotes" : "Sign-ups";
    var sheet = book.getSheetByName(tab) || book.insertSheet(tab);
    var f = data.fields || {};
    var keys = Object.keys(f);
    if (sheet.getLastRow() === 0) sheet.appendRow(["Received", "Language"].concat(keys));
    var head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    // New field names get their own column, so Phase 9's quote fields land tidily.
    keys.forEach(function (k) {
      if (head.indexOf(k) < 0) {
        head.push(k);
        sheet.getRange(1, head.length).setValue(k);
      }
    });
    var row = head.map(function (h, i) {
      if (i === 0) return new Date(data.at);
      if (i === 1) return data.locale;
      return safe(f[h]);
    });
    sheet.appendRow(row);

    var to = props.getProperty("NOTIFY_TO");
    if (to) {
      var body = keys.map(function (k) { return k + ": " + f[k]; }).join("\n");
      MailApp.sendEmail({
        to: to,
        replyTo: f.email || "",
        subject:
          data.kind === "quote"
            ? ["[BUTIII] Quote " + (f.ref || ""), f.grade === "aPlus" ? "A+" : f.grade, f.quantity, f.country, f.company].join(" · ")
            : "[BUTIII] Launch sign-up (" + data.locale + ")",
        body: body,
      });
    }
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/** Text that starts like a formula is stored as text, never run by the sheet. */
function safe(v) {
  if (v === undefined || v === null) return "";
  var s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
