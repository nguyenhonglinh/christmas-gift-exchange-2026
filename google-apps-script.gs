var HEADERS = [
  'Thời gian gửi',
  'Khách mời',
  'Ngày hẹn',
  'Khung giờ',
  'Tăng 1 - Quán ăn',
  'Tăng 1 - Chi tiết',
  'Tăng 2 - Cà phê',
  'Tăng 2 - Chi tiết',
  'Quà tặng',
  'Mã phiếu',
];

function getTargetSheet_() {
  var spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || '';
  if (!spreadsheetId) {
    throw new Error('Missing SPREADSHEET_ID script property');
  }
  var ss = SpreadsheetApp.openById(spreadsheetId);
  var sheet = ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet
      .getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#e0283c')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function safeSheetCell_(value) {
  var str = String(value || '').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);
    var sheet = getTargetSheet_();

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');
    var code = safeSheetCell_(data.submissionId);
    var rowValues = [
      timestamp,
      safeSheetCell_(data.guestName),
      safeSheetCell_(data.eventDate),
      safeSheetCell_(data.timeSlot),
      safeSheetCell_(data.foodBrand),
      safeSheetCell_(data.foodDetail),
      safeSheetCell_(data.cafeBrand),
      safeSheetCell_(data.cafeDetail),
      safeSheetCell_(data.giftStatus),
      code,
    ];

    var updated = false;
    if (code && sheet.getLastRow() > 1) {
      var codeCol = sheet.getRange(2, HEADERS.length, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < codeCol.length; i++) {
        if (String(codeCol[i][0]).trim() === code) {
          sheet.getRange(i + 2, 1, 1, HEADERS.length).setValues([rowValues]);
          updated = true;
          break;
        }
      }
    }

    if (!updated) {
      sheet.appendRow(rowValues);
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, updated: updated }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'Christmas Gift Exchange 2026 Sheet Sync' }),
  ).setMimeType(ContentService.MimeType.JSON);
}
