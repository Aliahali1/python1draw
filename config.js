/* إعدادات اختيارية — لجمع نتائج الطالبات (Google Apps Script)
   1) أنشئي جدول Google Sheets، ثم Extensions ▸ Apps Script والصقي محتوى Code.gs
   2) Deploy ▸ New deployment ▸ Web app (Execute as: Me — Who has access: Anyone)
   3) ضعي رابط التطبيق في endpoint أدناه. اتركيه فارغًا لتعمل التجربة دون إرسال أي بيانات. */
window.LESSON_CONFIG = {
  endpoint: "",
  lessonId: "tkinter-gui-g3",
  unlockFinal: false   // true = فتح التحدي النهائي دون إكمال المحطات (للتجربة)
};
