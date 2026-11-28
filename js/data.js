/* ============================================================
   محتوى التجربة — الدرس الثالث: بناء الواجهات الرسومية بلغة البايثون
   كل المحتوى مأخوذ من كتاب الطالب (ص171–182). يمكن تعديل الأسئلة هنا فقط.
   أنواع الخطوات: learn | mcq | order | match | lab | widget | task
   ============================================================ */
(function () {
  function E(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function sim(code) { return Sim.run(code); }
  function items(r, t) { return r.items.filter(function (i) { return !t || i.type === t; }); }
  function near(a, b, e) { return Math.abs(a - b) <= (e == null ? 2 : e); }
  function w(i) { return Math.abs(i.pts[2] - i.pts[0]); }
  function h(i) { return Math.abs(i.pts[3] - i.pts[1]); }
  function isCircle(i) { return i.type === 'oval' && w(i) > 0 && near(w(i), h(i), 2); }
  function fillIs(i, names) { return names.indexOf(String(i.fillName).toLowerCase()) >= 0; }
  function cvIs(r, css) { return !!r.canvas && r.canvas.bg === css; }

  var BASE = 'from tkinter import*\nwindow=Tk()\n';

  var COLORS_TABLE = [
    ['Crimson', 220, 20, 60], ['Purple', 128, 0, 128], ['SteelBlue', 70, 130, 180],
    ['Red', 255, 0, 0], ['Lime', 0, 255, 0], ['Blue', 0, 0, 255],
    ['Coral', 255, 127, 80], ['Green', 0, 128, 0], ['White', 255, 255, 255],
    ['Chocolate', 210, 105, 30], ['Olive', 128, 128, 0], ['Gray', 128, 128, 128],
    ['Yellow', 255, 255, 0], ['Teal', 0, 128, 128], ['Black', 0, 0, 0],
    ['Violet', 238, 130, 238], ['Cyan', 0, 255, 255], ['Magenta', 255, 0, 255]
  ];

  var stations = [
    /* ====================== 1 ====================== */
    { id: 's1', num: 1, icon: '🪟', title: 'نافذة الرسم', pages: [171], badge: '🪟 بانية النوافذ',
      strategy: 'التعلّم بالاكتشاف',
      blurb: 'ما واجهة المستخدم الرسومية؟ وكيف ننشئ النافذة ولوحة الرسم؟',
      steps: [
        { type: 'learn', page: 171, char: 't_explain', title: 'ما واجهة المستخدم الرسومية (GUI)؟',
          html: '<p>واجهة المستخدم الرسومية <span class="kw">GUI</span> نوع من واجهات جهاز الحاسب الرسومية، تسمح لك بالتفاعل مع الجهاز باستخدام <b>الصور والرموز والعناصر الرسومية</b> بدلًا من النص فقط.</p>' +
            '<p>تقدّم لغة بايثون مقاطع برمجية جاهزة تُسمّى <b>النماذج البرمجية</b>، وواحد منها هو النموذج البرمجي <span class="kw">tkinter</span>.</p>' +
            '<p>الرسم في tkinter يتم على أداة <span class="kw">Canvas</span> (لوحة الرسم القماشية): منطقة مستطيلة للرسم. قبل البدء نحدّد حجمها ولون خلفيتها.</p>' },
        { type: 'learn', page: 171, char: 't_toolbox', title: 'أوامر إنشاء نافذة الرسم',
          html: '<table class="tb"><tr><th>الأمر</th><th>الوصف</th></tr>' +
            '<tr><td class="ltr"><code>from tkinter import*</code></td><td>يستورد نموذج تكينتر البرمجي.</td></tr>' +
            '<tr><td class="ltr"><code>window=Tk()</code></td><td>ينشئ نافذة أساسية جديدة تُعرض فيها رسوماتك.</td></tr>' +
            '<tr><td class="ltr"><code>canvas=Canvas(bg="color",<br>width=500,height=350)</code></td><td>يضبط حجم ولون الخلفية للوحة الرسم القماشية.</td></tr>' +
            '<tr><td class="ltr"><code>canvas.pack()</code></td><td>يضع كل العناصر على النافذة.</td></tr></table>' +
            '<p>وفي نهاية البرنامج نكتب <code>window.mainloop()</code> كما في مثال الكتاب.</p>' },
        { type: 'order', page: 171, q: 'رتّبي أسطر برنامج نافذة الرسم كما في مثال الكتاب:',
          items: ['from tkinter import*', 'window=Tk()', 'canvas=Canvas(bg="teal",width=400,height=400)', 'canvas.pack()', 'window.mainloop()'],
          why: 'نستورد النموذج أولًا، ثم ننشئ النافذة، ثم لوحة الرسم، ثم نضعها بـ pack، وأخيرًا mainloop.' },
        { type: 'match', page: 171, q: 'صلي كل أمر بوظيفته:',
          pairs: [['from tkinter import*', 'يستورد نموذج تكينتر البرمجي'],
            ['window=Tk()', 'ينشئ نافذة أساسية تُعرض فيها رسوماتك'],
            ['canvas=Canvas(bg="color", width=500, height=350)', 'يضبط حجم لوحة الرسم ولون خلفيتها'],
            ['canvas.pack()', 'يضع كل العناصر على النافذة']] },
        { type: 'lab', page: 171, title: 'عدّلي النافذة',
          task: 'شغّلي الكود، ثم اجعلي <b>خلفية اللوحة coral</b> و<b>عرضها 500</b> و<b>ارتفاعها 350</b>.',
          starter: BASE + 'canvas=Canvas(bg="teal",width=400,height=400)\ncanvas.pack()\nwindow.mainloop()',
          solution: BASE + 'canvas=Canvas(bg="coral",width=500,height=350)\ncanvas.pack()\nwindow.mainloop()',
          hint: 'غيّري القيم داخل قوسي Canvas: الخلفية bg والعرض width والارتفاع height.',
          goals: [
            { t: 'لون الخلفية coral', f: function (r) { return cvIs(r, '#ff7f50'); } },
            { t: 'العرض 500 والارتفاع 350', f: function (r) { return r.canvas && r.canvas.width === 500 && r.canvas.height === 350; } },
            { t: 'اللوحة مضافة للنافذة (pack) والنافذة مفتوحة (mainloop)', f: function (r) { return r.flags.packed && r.flags.mainloop; } }
          ] }
      ],
      summary: ['GUI: واجهة رسومية تتفاعل معها بالصور والرموز لا بالنص فقط.', 'tkinter نموذج برمجي جاهز في بايثون، والرسم يتم على لوحة <code>Canvas</code>.', 'الأوامر الأساسية: <code>from tkinter import*</code> ثم <code>window=Tk()</code> ثم <code>Canvas(...)</code> ثم <code>canvas.pack()</code> ثم <code>window.mainloop()</code>.']
    },

    /* ====================== 2 ====================== */
    { id: 's2', num: 2, icon: '🎨', title: 'الألوان', pages: [172], badge: '🎨 خبيرة الألوان',
      strategy: 'التجريب والمقارنة',
      blurb: 'أسماء الألوان ونموذج RGB: كيف نصنع أي لون؟',
      steps: [
        { type: 'learn', page: 172, char: 't_explain', title: 'طريقتان لتحديد اللون',
          html: '<p>تتوفر في tkinter جميع الألوان بدرجاتها، وهناك طريقتان لتحديدها:</p>' +
            '<ul><li><b>اسم لون معياري:</b> وهذه الألوان متاحة دائمًا: أبيض، أسود، أحمر، أزرق، أخضر، سماوي، أصفر، أرجواني.</li>' +
            '<li><b>ثلاثة أرقام</b> تحدد نسبة <span class="kw">الأحمر</span> و<span class="kw">الأخضر</span> و<span class="kw">الأزرق</span> في نموذج ألوان <span class="kw">RGB</span>.</li></ul>' +
            '<p>كل عامل (R أو G أو B) يحدد كثافة اللون كعدد صحيح بين <b>0 و 255</b>.</p>' },
        { type: 'widget', id: 'colormix', page: 172, title: 'مختبر RGB' },
        { type: 'match', page: 172, q: 'صلي اسم اللون بقيمته في جدول ألوان RGB:',
          pairs: [['Red', '(255, 0, 0)'], ['Lime', '(0, 255, 0)'], ['Blue', '(0, 0, 255)'], ['Teal', '(0, 128, 128)'], ['Coral', '(255, 127, 80)']] },
        { type: 'mcq', page: 172, q: 'كم رقمًا نحتاج لتحديد لون بنموذج RGB؟',
          opts: ['رقمان', '3 أرقام: الأحمر والأخضر والأزرق', '4 أرقام', 'رقم واحد فقط'], a: 1,
          why: 'نموذج RGB يحدد اللون بثلاثة أرقام: الأحمر والأخضر والأزرق، لكل منها قيمة من 0 إلى 255.' },
        { type: 'lab', page: 172, title: 'لوّني اللوحة',
          task: 'اجعلي <b>خلفية اللوحة olive</b> و<b>لون المستطيل crimson</b> (أسماء من جدول الألوان ص172).',
          starter: BASE + 'canvas=Canvas(bg="teal",width=400,height=300)\ncanvas.pack()\ncanvas.create_rectangle(100,80,300,220,fill="white")\nwindow.mainloop()',
          solution: BASE + 'canvas=Canvas(bg="olive",width=400,height=300)\ncanvas.pack()\ncanvas.create_rectangle(100,80,300,220,fill="crimson")\nwindow.mainloop()',
          hint: 'غيّري bg في سطر Canvas، وغيّري fill في سطر المستطيل. وانتبهي لكتابة اسم اللون بين علامتي اقتباس.',
          goals: [
            { t: 'خلفية اللوحة olive', f: function (r) { return cvIs(r, '#808000'); } },
            { t: 'تعبئة المستطيل crimson', f: function (r) { var q = items(r, 'rect')[0]; return !!q && String(q.fillName).toLowerCase() === 'crimson'; } }
          ] }
      ],
      summary: ['اللون يُحدَّد باسم معياري أو بثلاثة أرقام RGB (من 0 إلى 255).', 'من الجدول: Red (255,0,0) · Lime (0,255,0) · Blue (0,0,255) · Teal (0,128,128) · Coral (255,127,80).', 'اسم اللون يُكتب بين علامتي اقتباس مثل <code>"teal"</code>.']
    },

    /* ====================== 3 ====================== */
    { id: 's3', num: 3, icon: '📐', title: 'الإحداثيات والخطوط', pages: [173, 174], badge: '📐 مهندسة الإحداثيات',
      strategy: 'فكّري – زاوِجي – شاركي',
      blurb: 'نظام إحداثيات اللوحة، ورسم الخطوط بـ create_line، وحلقة for.',
      steps: [
        { type: 'learn', page: 173, char: 't_explain', title: 'نظام الإحداثيات في اللوحة',
          html: '<p>نظام إحداثيات اللوحة <b>يختلف</b> عن النظام الديكارتي الذي تعرفينه في الرياضيات:</p>' +
            '<ul><li>النقطة <span class="kw">(0 , 0)</span> في <b>الزاوية اليسرى العليا</b> من اللوحة.</li>' +
            '<li><b>x</b>: كلما زادت اقتربت النقطة من جهة اليمين.</li>' +
            '<li><b>y</b>: كلما زادت اقتربت النقطة من <b>الأسفل</b> (وليس الأعلى كما في الرياضيات).</li>' +
            '<li>الوحدة هي البكسل، وتُكتب الإحداثيات أعدادًا صحيحة.</li></ul>' },
        { type: 'widget', id: 'coords', page: 173, title: 'صيد الإحداثيات' },
        { type: 'mcq', page: 173, q: 'أين تقع النقطة (0 , 0) على لوحة الرسم؟',
          opts: ['الزاوية اليسرى العليا', 'الزاوية اليمنى العليا', 'الزاوية اليسرى السفلى', 'منتصف اللوحة'], a: 0,
          why: 'نقطة الأصل (0,0) في الزاوية اليسرى العليا من لوحة الرسم.' },
        { type: 'mcq', page: 173, q: 'صح أم خطأ: كلما زادت قيمة y اقتربت النقطة من أسفل اللوحة.',
          opts: ['صح', 'خطأ'], a: 0, fixed: true,
          why: 'في لوحة الرسم تكون قيم y الأكبر في الأسفل، وهذا عكس النظام الديكارتي.' },
        { type: 'learn', page: 173, char: 's_point', title: 'رسم الخط: create_line',
          html: '<pre class="codeblk">canvas.create_line(x-start, y-start, x-end, y-end)</pre>' +
            '<p>الأرقام بين القوسين هي إحداثيات <b>بداية الخط ونهايته</b>: (بداية x، بداية y، نهاية x، نهاية y).</p>' +
            '<p>ويمكنك استخدام العاملين <code>fill</code> و<code>width</code> لتغيير <b>لون القلم</b> و<b>عرضه</b>.</p>' },
        { type: 'mcq', page: 173, q: 'ما ترتيب الأرقام داخل <code>canvas.create_line( … )</code>؟',
          opts: ['بداية x، بداية y، نهاية x، نهاية y', 'بداية x، نهاية x، بداية y، نهاية y', 'العرض، الارتفاع، اللون، السُّمك', 'نهاية x، نهاية y، بداية x، بداية y'], a: 0,
          why: 'نكتب نقطة البداية (x ثم y) ثم نقطة النهاية (x ثم y).' },
        { type: 'lab', page: 174, title: 'خطّان متقاطعان',
          task: 'الخط الأول جاهز. أضيفي <b>الخط الثاني</b>: لونه <b>gold</b> وعرضه <b>3</b> ويبدأ من <b>(10,100)</b> وينتهي عند <b>(100,10)</b>.',
          starter: BASE + 'canvas=Canvas(bg="teal",width=600,height=200)\ncanvas.pack()\ncanvas.create_line(10,10,100,100,width=5,fill="red")\n# اكتبي هنا الخط الثاني\nwindow.mainloop()',
          solution: BASE + 'canvas=Canvas(bg="teal",width=600,height=200)\ncanvas.pack()\ncanvas.create_line(10,10,100,100,width=5,fill="red")\ncanvas.create_line(10,100,100,10,width=3,fill="gold")\nwindow.mainloop()',
          hint: 'انسخي سطر الخط الأول وغيّري الأرقام واللون والعرض.',
          goals: [
            { t: 'خطان على اللوحة', f: function (r) { return items(r, 'line').length === 2; } },
            { t: 'الخط الثاني من (10,100) إلى (100,10)', f: function (r) { var q = items(r, 'line')[1]; return !!q && q.pts.join() === '10,100,100,10'; } },
            { t: 'لونه gold وعرضه 3', f: function (r) { var q = items(r, 'line')[1]; return !!q && String(q.fillName).toLowerCase() === 'gold' && q.width === 3; } }
          ] },
        { type: 'learn', page: 174, char: 't_explain', title: 'الحلقة for: خطوط كثيرة بسطر واحد',
          html: '<p>لنرسم عددًا من الخطوط الأفقية بأحجام مختلفة، نكرر الأمر بحلقة <code>for</code>:</p>' +
            '<pre class="codeblk">for i in range(0,10):\n    canvas.create_line(40, i*15, 500, i*15, width=i, fill="orange")</pre>' +
            '<p>المتغير <code>i</code> يأخذ القيم 0 ثم 1 ثم 2 … حتى 9، فيتغير <b>موضع الخط وعرضه</b> مع كل تكرار. ولاحظي المسافة البادئة قبل أمر الرسم داخل الحلقة.</p>' },
        { type: 'lab', page: 174, title: 'جرّبي الحلقة',
          task: 'شغّلي مثال الكتاب، ثم اجعلي عدد الخطوط <b>5 فقط</b> واجعلي لونها <b>gold</b>.',
          starter: BASE + 'window.title("Lines")\ncanvas=Canvas(bg="darkgreen", width=600, height=200)\ncanvas.pack()\nfor i in range(0,10):\n    canvas.create_line(40, i*15, 500, i*15, width=i,\nfill="orange")\nwindow.mainloop()',
          solution: BASE + 'window.title("Lines")\ncanvas=Canvas(bg="darkgreen", width=600, height=200)\ncanvas.pack()\nfor i in range(0,5):\n    canvas.create_line(40, i*15, 500, i*15, width=i,\nfill="gold")\nwindow.mainloop()',
          hint: 'غيّري الرقم الثاني في range، واستبدلي "orange".',
          goals: [
            { t: 'عدد الخطوط 5', f: function (r) { return items(r, 'line').length === 5; } },
            { t: 'لون كل الخطوط gold', f: function (r) { var a = items(r, 'line'); return a.length > 0 && a.every(function (x) { return String(x.fillName).toLowerCase() === 'gold'; }); } }
          ] },
        { type: 'lab', page: 175, title: 'جرّب بنفسك: الخط المتقطّع (dash)',
          task: 'شغّلي الكود وراقبي الفرق بين <code>dash=100</code> و<code>dash=1</code>. ثم <b>غيّري</b> قيمة dash في أحد الخطين لترين التأثير.',
          starter: BASE + 'canvas=Canvas(bg="teal",width=600,height=600)\ncanvas.pack()\ncanvas.create_line(0,100,400,100,fill="white",\ndash=100)\ncanvas.create_line(0,200,400,200,fill="white",\ndash=1)\nwindow.mainloop()',
          solution: null,
          hint: 'جرّبي dash=20 أو dash=5 وقارني.',
          goals: [
            { t: 'خطّان على اللوحة', f: function (r) { return items(r, 'line').length === 2; } },
            { t: 'غيّرتِ قيمة dash في أحد الخطين', f: function (r) { var a = items(r, 'line'); return a.length === 2 && (a[0].dash !== 100 || a[1].dash !== 1); } }
          ],
          note: 'المحاكي يقرّب شكل التقطّع، أما في بايثون الحقيقية فتقاس القيمة بالبكسل.' },
        { type: 'mcq', page: 175, q: 'ماذا لاحظتِ في مثال dash؟',
          opts: ['dash=100 يعطي أجزاءً طويلة بينها فراغات كبيرة، وdash=1 يعطي نقاطًا دقيقة متقاربة', 'الخطان متصلان تمامًا بلا فراغات', 'dash يغيّر لون الخط إلى الأبيض', 'dash يغيّر مكان بداية الخط'], a: 0,
          why: 'القيمة الأكبر تعطي تقطّعًا بأجزاء أطول، والقيمة الصغيرة تعطي تقطّعًا دقيقًا.' }
      ],
      summary: ['(0,0) في الزاوية اليسرى العليا؛ x يزيد نحو اليمين، و y يزيد نحو <b>الأسفل</b>.', '<code>canvas.create_line(x-start, y-start, x-end, y-end)</code> مع <code>fill</code> للون و <code>width</code> للعرض.', 'الحلقة <code>for i in range(0,10):</code> تكرّر الأمر، و <code>dash</code> يجعل الخط متقطّعًا.']
    },

    /* ====================== 4 ====================== */
    { id: 's4', num: 4, icon: '🖱️', title: 'أحداث الفأرة والمفاتيح', pages: [175, 176], badge: '🖱️ صائدة الأحداث',
      strategy: 'المحاكاة والتجريب',
      blurb: 'ربط الأحداث بالدوال: ماذا يحدث عند الضغط؟',
      steps: [
        { type: 'learn', page: 175, char: 't_explain', title: 'ربط الأحداث بالدوال',
          html: '<p>يمكننا ربط دوال بايثون بكل عنصر في الواجهة بالأحداث، بالصيغة:</p>' +
            '<pre class="codeblk">widget.bind(event, handler)</pre>' +
            '<p>إذا وقع حدث يطابق وصف الحدث في عنصر الواجهة، تُستدعى الدالة المحددة مع كائن يصف الحدث.</p>' },
        { type: 'match', page: 175, q: 'صلي الحدث بوصفه:',
          pairs: [['<Button-1>', 'زر الفأرة الأيسر'], ['<Double-Button-1>', 'الضغط المزدوج على زر الفأرة الأيسر'], ['<Enter>', 'إدخال مؤشر الفأرة إلى نافذة تكينتر'],
            ['<Leave>', 'إخراج مؤشر الفأرة من نافذة تكينتر'], ['<Return>', 'الضغط على مفتاح الإدخال'], ['<Key>', 'الضغط على مفتاح من لوحة المفاتيح مثل الحرف a']] },
        { type: 'learn', page: 176, char: 's_think', title: 'مثال الكتاب: أين ضغطتِ؟',
          html: '<pre class="codeblk">from tkinter import*\nwindow=Tk()\ndef callback(event):\n    print (("clicked at"), event.x, event.y)\ncanvas=Canvas(bg="teal",width=400,height=400)\ncanvas.bind("&lt;Button-1&gt;", callback)\ncanvas.pack()\nwindow.mainloop()</pre>' +
            '<p>عند الضغط داخل النافذة تظهر رسالة تخبرك بإحداثيات النقطة التي ضغطتِ عليها: <code>clicked at 171 220</code>.</p>' +
            '<p>المحاكي لا ينفّذ تعريف الدوال <code>def</code>، لذلك سنجرّب الفكرة في ملعب الأحداث التالي.</p>' },
        { type: 'widget', id: 'clicks', page: 176, title: 'ملعب الأحداث' },
        { type: 'mcq', page: 176, q: 'في السطر <code>canvas.bind("&lt;Button-1&gt;", callback)</code> ماذا تمثل <code>callback</code>؟',
          opts: ['الدالة التي تُستدعى عند وقوع الحدث', 'لون خلفية اللوحة', 'اسم النافذة', 'عدد مرات الضغط'], a: 0,
          why: 'الصيغة widget.bind(event, handler): المعامل الثاني هو الدالة التي تُستدعى عند وقوع الحدث.' },
        { type: 'mcq', page: 176, q: 'أي حدث نستخدمه لتنفيذ أمر عند <b>الضغط المزدوج</b> على زر الفأرة الأيسر؟',
          opts: ['<Button-1>', '<Double-Button-1>', '<Enter>', '<Return>'], a: 1, mono: true,
          why: '<Double-Button-1> هو الضغط المزدوج على زر الفأرة الأيسر.' }
      ],
      summary: ['الصيغة: <code>widget.bind(event, handler)</code>.', 'الأحداث: ' + E('<Button-1>') + ' زر الفأرة الأيسر · ' + E('<Double-Button-1>') + ' ضغط مزدوج · ' + E('<Enter>') + ' دخول المؤشر · ' + E('<Leave>') + ' خروجه · ' + E('<Return>') + ' مفتاح الإدخال · ' + E('<Key>') + ' أي مفتاح.', 'كائن الحدث <code>event</code> يحمل <code>event.x</code> و <code>event.y</code>: إحداثيات الضغط.']
    },

    /* ====================== 5 ====================== */
    { id: 's5', num: 5, icon: '🔺', title: 'رسم الأشكال', pages: [177, 178, 179, 180], badge: '🔺 مصمّمة الأشكال',
      strategy: 'حل المشكلات وتصحيح الأخطاء',
      blurb: 'المثلث والمستطيل والشكل البيضاوي والمضلع، وصيد الأخطاء.',
      steps: [
        { type: 'widget', id: 'shapes', page: 177, title: 'معرض الأشكال' },
        { type: 'mcq', page: 178, q: 'ما النقطتان اللتان نكتب إحداثياتهما في <code>canvas.create_rectangle(x1,y1,x2,y2)</code>؟',
          opts: ['أعلى اليسار وأسفل اليمين', 'أعلى اليمين وأسفل اليسار', 'مركز المستطيل وطول ضلعه', 'منتصف الضلعين الأفقيين'], a: 0,
          why: 'x1,y1 للنقطة العليا اليسرى، و x2,y2 للنقطة السفلى اليمنى.' },
        { type: 'mcq', page: 179, q: 'صح أم خطأ: إذا كانت أبعاد المستطيل الذي يحيط بالشكل البيضاوي تشكل مربعًا، فالشكل الناتج دائرة.',
          opts: ['صح', 'خطأ'], a: 0,
          why: 'الشكل البيضاوي يُرسم داخل مستطيل محدد بالإحداثيات؛ وإذا كان مربعًا فالشكل دائرة.' },
        { type: 'lab', page: 180, title: 'صيّادة الأخطاء 🐞',
          task: 'هذا مثال المضلع من الكتاب لكنه <b>لا يعمل</b>. اقرئي رسالة الخطأ ثم أصلحي البرنامج ليرسم مضلعًا أخضر.',
          starter: BASE + 'canvas=Canvas(bg="white",width=300,height=300)\ncanvas.pack()\npoints=[100,80,180,80,220,150,180,220,100,220,60,150],\ncanvas.create_polygon(poits,fill="green")\nwindow.mainloop()',
          solution: BASE + 'canvas=Canvas(bg="white",width=300,height=300)\ncanvas.pack()\npoints=[100,80,180,80,220,150,180,220,100,220,60,150]\ncanvas.create_polygon(points,fill="green")\nwindow.mainloop()',
          hint: 'قارني اسم المتغير في السطر الذي عرّفتِه فيه مع اسمه داخل create_polygon.',
          goals: [
            { t: 'يعمل البرنامج بلا أخطاء', f: function (r) { return !r.error; } },
            { t: 'مضلع بست نقاط (12 رقمًا)', f: function (r) { var q = items(r, 'polygon')[0]; return !!q && q.pts.length === 12; } },
            { t: 'لون التعبئة green', f: function (r) { var q = items(r, 'polygon')[0]; return !!q && String(q.fillName).toLowerCase() === 'green'; } }
          ] },
        { type: 'lab', page: 180, title: 'جرّب بنفسك: دائرة وشكل بيضاوي',
          task: 'على لوحة خلفيتها <b>teal</b> ارسمي <b>دائرة بيضاء</b> و<b>شكلًا بيضاويًا أصفر</b> (مثل الصورة في الكتاب ص180).',
          starter: BASE + 'canvas=Canvas(bg="teal",width=300,height=300)\ncanvas.pack()\n# ارسمي الدائرة البيضاء ثم الشكل البيضاوي الأصفر\nwindow.mainloop()',
          solution: BASE + 'canvas=Canvas(bg="teal",width=300,height=300)\ncanvas.pack()\ncanvas.create_oval(20,20,120,120,fill="white")\ncanvas.create_oval(160,180,250,230,fill="yellow")\nwindow.mainloop()',
          hint: 'الدائرة: مستطيل محيط مربع الأبعاد (مثل 20,20,120,120). والبيضاوي: العرض يختلف عن الارتفاع. واستخدمي fill للتعبئة.',
          goals: [
            { t: 'خلفية اللوحة teal', f: function (r) { return cvIs(r, '#008080'); } },
            { t: 'دائرة بيضاء (عرضها = ارتفاعها)', f: function (r) { return items(r, 'oval').some(function (o) { return isCircle(o) && fillIs(o, ['white']); }); } },
            { t: 'شكل بيضاوي أصفر (عرضه ≠ ارتفاعه)', f: function (r) { return items(r, 'oval').some(function (o) { return !isCircle(o) && fillIs(o, ['yellow']); }); } }
          ] }
      ],
      summary: ['المثلث: <code>create_line</code> بثلاث نقاط مع العودة لنقطة البداية.', 'المستطيل: <code>create_rectangle(x1,y1,x2,y2)</code> — أعلى اليسار وأسفل اليمين، مع <code>width</code> و <code>outline</code> و <code>fill</code>.', 'البيضاوي: <code>create_oval(x1,y1,x2,y2)</code> داخل مستطيل؛ إن كان مربعًا فالناتج دائرة.', 'المضلع: <code>create_polygon(points, fill=...)</code> وقائمة النقاط <code>points=[...]</code>.']
    },

    /* ====================== 6 ====================== */
    { id: 's6', num: 6, icon: '🏆', title: 'لنطبّق معًا', pages: [181, 182], badge: '🏆 مطبّقة ماهرة',
      strategy: 'التطبيق والإبداع',
      blurb: 'تدريبات الكتاب 1 و2 و3 بطريقة تفاعلية.',
      steps: [
        { type: 'learn', page: 181, char: 's_type', title: 'تدريب 1: نفّذي ثم طابقي',
          html: '<p>نفّذي المقطع البرمجي الآتي ثم طابقي خصائص النموذج البرمجي بالجمل المقابلة:</p>' +
            '<pre class="codeblk">from tkinter import*\nwindow=Tk()\nwindow.title("Graphics Window")\ncanvas=Canvas(bg="cyan", width=300, height=300)\ncanvas.pack()\ncanvas.create_rectangle(70,60,100,150,width=10,fill="green",\noutline="red")</pre>' },
        { type: 'lab', page: 181, title: 'تدريب 1: نفّذي الكود', runOnly: true,
          task: 'شغّلي الكود وراقبي ما يظهر، ثم انتقلي للمطابقة.',
          starter: BASE + 'window.title("Graphics Window")\ncanvas=Canvas(bg="cyan", width=300, height=300)\ncanvas.pack()\ncanvas.create_rectangle(70,60,100,150,width=10,fill="green",\noutline="red")\nwindow.mainloop()',
          solution: null, hint: 'اضغطي زر التشغيل.',
          goals: [{ t: 'ظهرت النافذة ومستطيل أخضر بحدٍّ أحمر', f: function (r) { var q = items(r, 'rect')[0]; return !!q && q.width === 10 && String(q.fillName) === 'green' && String(q.outlineName) === 'red'; } }] },
        { type: 'match', page: 181, q: 'تدريب 1 — طابقي كل سطر برمجي بالجملة المقابلة:',
          pairs: [['window.title("Graphics Window")', 'تحديد عنوان للنافذة.'], ['canvas=Canvas(bg="cyan")', 'اختيار لون خلفية لوحة الرسم القماشية.'],
            ['canvas.create_rectangle', 'إنشاء مستطيل.'], ['outline="red"', 'تحديد لون الحد.'], ['canvas.pack()', 'عرض نافذة الرسومات.'],
            ['fill="green"', 'تعبئة المستطيل باللون الذي تختاره.'], ['width=10', 'تحديد عرض المستطيل.']],
          extra: ['أنشئ مثلثًا.'],
          note: 'جملة «أنشئ مثلثًا» لا يقابلها أي سطر في هذا البرنامج، لأنه يرسم مستطيلًا فقط.' },
        { type: 'lab', page: 182, title: 'تدريب 2: دائرتان على خلفية سوداء',
          task: 'أنشئي مقطعًا برمجيًا يرسم الشكلين في الكتاب: <b>دائرة خضراء</b> و<b>دائرة صفراء</b> بجانبها على لوحة <b>خلفيتها سوداء</b>.',
          starter: BASE + 'canvas=Canvas(bg="white",width=300,height=200)\ncanvas.pack()\n# ارسمي الدائرتين هنا\nwindow.mainloop()',
          solution: BASE + 'canvas=Canvas(bg="black",width=300,height=200)\ncanvas.pack()\ncanvas.create_oval(30,40,130,140,fill="green")\ncanvas.create_oval(150,40,250,140,fill="yellow")\nwindow.mainloop()',
          hint: 'غيّري bg إلى "black". ولرسم الدائرة استخدمي create_oval بمستطيل مربع (مثل 30,40,130,140).',
          goals: [
            { t: 'خلفية اللوحة سوداء', f: function (r) { return cvIs(r, '#000000'); } },
            { t: 'دائرتان (عرض كل منهما = ارتفاعها)', f: function (r) { var o = items(r, 'oval'); return o.length === 2 && o.every(isCircle); } },
            { t: 'الخضراء على اليسار والصفراء بجانبها', f: function (r) { var o = items(r, 'oval'); if (o.length !== 2) return false; var g = o.filter(function (x) { return fillIs(x, ['green', 'forestgreen', 'seagreen', 'limegreen', 'lime']); })[0], y = o.filter(function (x) { return fillIs(x, ['yellow']); })[0]; return !!g && !!y && (g.pts[0] + g.pts[2]) < (y.pts[0] + y.pts[2]); } }
          ] },
        { type: 'task', page: 182, title: 'تدريب 3: تحدّي الإبداع', char: 's_celebrate',
          task: 'أنشئي مقطعًا برمجيًا لرسم <b>خطوط ملونة</b> على لوحة رسومية بحيث <b>تتغير الألوان</b> في كل مرة يتم فيها الضغط داخل اللوحة.',
          tips: ['استخدمي الحدث <code>' + E('<Button-1>') + '</code> مع <code>canvas.bind</code> (ص175–176).', 'اكتبي دالة تستقبل <code>event</code> وتستعمل <code>event.x</code> و <code>event.y</code> (ص176).', 'ارسمي الخط بـ <code>create_line</code> مع <code>fill</code> (ص173)، وغيّري اللون في كل ضغطة.'],
          checks: ['استخدمتُ canvas.bind لربط الضغط باللوحة', 'كتبتُ دالة تستقبل event', 'يرسم البرنامج خطًا عند كل ضغطة', 'يتغير لون الخط من ضغطة لأخرى'],
          note: 'هذا التدريب يُنفَّذ في بايثون الحقيقية (IDLE أو أي بيئة تشغيل)، فالمحاكي هنا لا ينفّذ الدوال.' }
      ],
      summary: ['تدريب 1: تحديد عنوان النافذة، لون الخلفية، إنشاء المستطيل، عرضه، لون الحد، التعبئة، وعرض النافذة بـ <code>pack</code>.', 'تدريب 2: دائرتان بالأمر <code>create_oval</code> على خلفية سوداء.', 'تدريب 3: ربط الضغط على اللوحة بدالة ترسم خطًا بلون يتغير.']
    }
  ];

  /* ======================== التحدّي النهائي ======================== */
  var finalQs = [
    { axis: 's1', page: 171, type: 'mcq', q: 'أي أمر يستورد نموذج tkinter البرمجي؟', opts: ['from tkinter import*', 'window=Tk()', 'canvas.pack()', 'window.mainloop()'], a: 0, mono: true, why: 'الأمر from tkinter import* هو الذي يستورد النموذج.' },
    { axis: 's1', page: 171, type: 'mcq', q: 'ماذا يفعل هذا السطر؟', code: 'canvas=Canvas(bg="teal",width=400,height=400)', opts: ['يضبط لون خلفية لوحة الرسم وحجمها', 'يرسم خطًا أخضر', 'يغلق النافذة', 'يستورد النموذج'], a: 0, why: 'Canvas ينشئ لوحة الرسم، و bg لون الخلفية، و width و height حجمها.' },
    { axis: 's2', page: 172, type: 'mcq', q: 'ما أعلى قيمة لكل عامل (أحمر / أخضر / أزرق) في نموذج RGB؟', opts: ['100', '255', '256', '1000'], a: 1, why: 'كل عامل عدد صحيح بين 0 و 255.' },
    { axis: 's2', page: 172, type: 'mcq', q: 'أي لون قيمته RGB هي (0, 128, 128)؟', opts: ['Teal', 'Olive', 'Purple', 'Coral'], a: 0, mono: true, why: 'من جدول الألوان: Teal = (0,128,128).' },
    { axis: 's3', page: 173, type: 'mcq', q: 'أين تقع النقطة (0 , 0) على لوحة الرسم؟', opts: ['الزاوية اليسرى العليا', 'الزاوية اليمنى العليا', 'الزاوية اليسرى السفلى', 'منتصف اللوحة'], a: 0, why: 'نقطة الأصل في الزاوية اليسرى العليا.' },
    { axis: 's3', page: 173, type: 'mcq', q: 'نقطتان على اللوحة: (100,100) و(100,200). أيهما أقرب إلى <b>أسفل</b> اللوحة؟', opts: ['(100,200) لأن y أكبر', '(100,100) لأن y أصغر', 'كلتاهما على المستوى نفسه', 'لا يمكن التحديد'], a: 0, mono: true, why: 'كلما زادت قيمة y نزلت النقطة إلى أسفل اللوحة.' },
    { axis: 's3', page: 173, type: 'mcq', q: 'ما ترتيب الأرقام في <code>create_line</code>؟', opts: ['بداية x، بداية y، نهاية x، نهاية y', 'بداية x، نهاية x، بداية y، نهاية y', 'اللون، العرض، x، y', 'نهاية y، نهاية x، بداية y، بداية x'], a: 0, why: 'نقطة البداية ثم نقطة النهاية.' },
    { axis: 's3', page: 174, type: 'mcq', q: 'كم خطًا يرسم هذا البرنامج؟', code: 'for i in range(0,10):\n    canvas.create_line(40, i*15, 500, i*15, width=i, fill="orange")', opts: ['9 خطوط', '10 خطوط', '11 خطًا', '15 خطًا'], a: 1, why: 'يأخذ i القيم 0 إلى 9، أي 10 قيم، فيُرسم 10 خطوط.' },
    { axis: 's4', page: 175, type: 'mcq', q: 'أي حدث يمثل <b>الضغط المزدوج</b> على زر الفأرة الأيسر؟', opts: ['<Button-1>', '<Double-Button-1>', '<Enter>', '<Return>'], a: 1, mono: true, why: '<Double-Button-1> هو الضغط المزدوج.' },
    { axis: 's4', page: 176, type: 'mcq', q: 'ما الذي يحدث عند الضغط داخل اللوحة بزر الفأرة الأيسر في هذا الكود؟', code: 'canvas.bind("<Button-1>", callback)', opts: ['تُستدعى الدالة callback', 'تُغلق النافذة', 'يتغير لون الخلفية تلقائيًا', 'لا يحدث شيء'], a: 0, why: 'bind يربط الحدث <Button-1> بالدالة callback.' },
    { axis: 's5', page: 178, type: 'mcq', q: 'ما النقطتان المطلوبتان لرسم مستطيل بالأمر <code>create_rectangle</code>؟', opts: ['أعلى اليسار وأسفل اليمين', 'مركز المستطيل وطوله', 'أعلى اليمين وأعلى اليسار', 'أسفل اليسار وأسفل اليمين'], a: 0, why: 'النقطة العليا اليسرى والنقطة السفلى اليمنى.' },
    { axis: 's5', page: 179, type: 'mcq', q: 'صح أم خطأ: يتحول الشكل البيضاوي إلى دائرة إذا كانت أبعاد المستطيل المحيط به مربعة.', opts: ['صح', 'خطأ'], a: 0, why: 'مستطيل مربع الأبعاد يعطي دائرة.' },
    { axis: 's5', page: 180, type: 'mcq', q: 'لماذا لا يعمل هذا البرنامج؟', code: 'points=[100,80,180,80,220,150,180,220,100,220,60,150]\ncanvas.create_polygon(poits,fill="green")', opts: ['اسم المتغير مكتوب خطأ: poits بدلًا من points', 'لأن اللون green غير موجود', 'لأن المضلع يحتاج 3 أرقام فقط', 'لأن create_polygon غير موجود'], a: 0, mono: true, why: 'عرّفنا المتغير points لكن استخدمنا poits، فلا تجد بايثون هذا الاسم.' },
    /* مرحلة الزعيمات */
    { axis: 's6', page: 181, type: 'lab', boss: true, title: 'زعيمة المرحلة 1',
      task: 'اكتبي برنامجًا يفتح نافذة عنوانها <b>Graphics Window</b> ولوحة خلفيتها <b>cyan</b>، ويرسم <b>مستطيلًا</b> عرض حدّه <b>10</b> وتعبئته <b>green</b> وحدّه <b>red</b> (تدريب 1).',
      starter: BASE + '# أكملي البرنامج هنا\nwindow.mainloop()',
      hint: 'تحتاجين: window.title ثم Canvas(bg=...) ثم canvas.pack() ثم create_rectangle بالعوامل width و fill و outline.',
      goals: [
        { t: 'عنوان النافذة Graphics Window', f: function (r) { return r.title === 'Graphics Window'; } },
        { t: 'خلفية اللوحة cyan', f: function (r) { return cvIs(r, '#00ffff'); } },
        { t: 'مستطيل: عرض الحد 10 · تعبئة green · حد red', f: function (r) { var q = items(r, 'rect')[0]; return !!q && q.width === 10 && String(q.fillName) === 'green' && String(q.outlineName) === 'red'; } },
        { t: 'اللوحة مضافة للنافذة (pack)', f: function (r) { return r.flags.packed; } }
      ] },
    { axis: 's6', page: 182, type: 'lab', boss: true, title: 'زعيمة المرحلة 2',
      task: 'ارسمي <b>دائرة خضراء</b> وبجانبها <b>دائرة صفراء</b> على لوحة <b>سوداء</b> (تدريب 2).',
      starter: BASE + '# اكتبي برنامجك هنا\nwindow.mainloop()',
      hint: 'الدائرة = create_oval بمستطيل محيط مربع الأبعاد.',
      goals: [
        { t: 'خلفية سوداء', f: function (r) { return cvIs(r, '#000000'); } },
        { t: 'دائرتان (عرض = ارتفاع)', f: function (r) { var o = items(r, 'oval'); return o.length === 2 && o.every(isCircle); } },
        { t: 'خضراء ثم صفراء بجانبها', f: function (r) { var o = items(r, 'oval'); if (o.length !== 2) return false; var g = o.filter(function (x) { return fillIs(x, ['green', 'forestgreen', 'seagreen', 'limegreen', 'lime']); })[0], y = o.filter(function (x) { return fillIs(x, ['yellow']); })[0]; return !!g && !!y && (g.pts[0] + g.pts[2]) < (y.pts[0] + y.pts[2]); } },
        { t: 'اللوحة مضافة للنافذة (pack)', f: function (r) { return r.flags.packed; } }
      ] }
  ];

  window.LESSON_DATA = {
    title: 'بناء الواجهات الرسومية بلغة البايثون', stations: stations, finalQs: finalQs, colors: COLORS_TABLE,
    levels: [[0, 'مبتدئة'], [100, 'متدرّبة'], [250, 'رسّامة'], [420, 'مبرمجة'], [600, 'مصمّمة واجهات']],
    firstPage: 171, lastPage: 182,
    badgesFinal: [{ id: 'f_done', t: '🎖️ أنهيتُ التحدي' }, { id: 'f_clean', t: '💖 بلا أخطاء' }, { id: 'f_streak', t: '🔥 سلسلة 5' }, { id: 'f_boss', t: '👑 زعيمة الواجهات' }],
    axisNames: { s1: 'نافذة الرسم', s2: 'الألوان', s3: 'الإحداثيات والخطوط', s4: 'الأحداث', s5: 'رسم الأشكال', s6: 'لنطبّق معًا' }
  };
})();
