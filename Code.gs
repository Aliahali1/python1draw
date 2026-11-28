// Google Apps Script — يستقبل نتائج التحدي النهائي ويضيفها في الورقة النشطة
function doPost(e) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('النتائج') ||
           SpreadsheetApp.getActiveSpreadsheet().insertSheet('النتائج');
  if (sh.getLastRow() === 0) {
    sh.appendRow(['الوقت','الاسم','الفصل','الدرجة من','الإجابات الصحيحة','النجوم','النقاط','أفضل سلسلة','مدة (ثانية)','المحطات المنجزة','إتقان المحاور (JSON)','المحاولة']);
  }
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput('bad'); }
  sh.appendRow([new Date(), d.name, d.cls, d.total, d.correct, d.stars, d.xp, d.bestStreak, d.seconds, d.stations, JSON.stringify(d.axes || {}), d.attempt]);
  return ContentService.createTextOutput('ok');
}
