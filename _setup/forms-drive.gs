/**
 * Meira Cosmetics – automatic receiving of signed client forms.
 *
 * Runs in Meira's own Google account (Google Apps Script). Each signed form from
 * mebymeira.co.il/forms.html is:
 *   1. saved as a PDF in her Google Drive, folder "טפסי לקוחות – Meira Cosmetics" (sub-folder per form type),
 *   2. emailed to her with the PDF attached.
 * The files stay private to her account. Nothing is kept on the website.
 *
 * Setup (once, about 5 minutes) – see _setup/README-forms.md.
 */

var ROOT_FOLDER = 'טפסי לקוחות – Meira Cosmetics';
var SUB_FOLDERS = { ipl: 'IPL', hair: 'הסרת שיער' };
var MAX_BYTES = 10 * 1024 * 1024;

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var bytes = Utilities.base64Decode(String(d.pdf || ''));
    // Accept only real PDFs of a sane size
    if (!bytes.length || bytes.length > MAX_BYTES) throw new Error('size');
    if (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') throw new Error('not pdf');

    var name = String(d.filename || 'טופס.pdf').replace(/[\\\/:*?"<>|\r\n]+/g, '-').slice(0, 150);
    if (!/\.pdf$/i.test(name)) name += '.pdf';
    var blob = Utilities.newBlob(bytes, 'application/pdf', name);

    var folder = subFolder_(SUB_FOLDERS[d.form] || 'אחר');
    var file = folder.createFile(blob);

    var who = clean_(d.name), phone = clean_(d.phone), title = clean_(d.title) || 'טופס הסכמה';
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'טופס חדש נחתם: ' + title + ' – ' + who,
      htmlBody: '<div dir="rtl" style="font-family:Arial,sans-serif">' +
        '<p><b>' + who + '</b> מילא/ה וחתמ/ה על ' + title + '.</p>' +
        '<p>טלפון: ' + phone + '</p>' +
        '<p>הקובץ מצורף, ונשמר גם בדרייב: <a href="' + file.getUrl() + '">' + name + '</a></p></div>',
      attachments: [blob]
    });
    return json_({ ok: true, url: file.getUrl() });
  } catch (err) {
    return json_({ ok: false });
  }
}

function doGet() { return json_({ ok: true, service: 'meira-forms' }); }

function subFolder_(sub) {
  var roots = DriveApp.getFoldersByName(ROOT_FOLDER);
  var root = roots.hasNext() ? roots.next() : DriveApp.createFolder(ROOT_FOLDER);
  var it = root.getFoldersByName(sub);
  return it.hasNext() ? it.next() : root.createFolder(sub);
}

function clean_(s) { return String(s || '').replace(/[<>&"]/g, '').slice(0, 120); }

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Run once from the editor to grant Drive + Gmail permissions and create the folder. */
function setup() {
  subFolder_('IPL'); subFolder_('הסרת שיער');
  Logger.log('OK – folder ready: ' + ROOT_FOLDER);
}
