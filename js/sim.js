/* محاكي أوامر tkinter المذكورة في الدرس (ص171–182)
   يفسّر مجموعة صغيرة من أوامر بايثون دون تنفيذ أي كود حقيقي (لا eval). */
(function (root) {
  'use strict';

  /* ---------- الألوان (أسماء CSS؛ وهي نفسها قيم جدول الكتاب ص172) ---------- */
  var CSS = 'aliceblue:f0f8ff,antiquewhite:faebd7,aqua:00ffff,aquamarine:7fffd4,azure:f0ffff,beige:f5f5dc,bisque:ffe4c4,black:000000,blanchedalmond:ffebcd,blue:0000ff,blueviolet:8a2be2,brown:a52a2a,burlywood:deb887,cadetblue:5f9ea0,chartreuse:7fff00,chocolate:d2691e,coral:ff7f50,cornflowerblue:6495ed,cornsilk:fff8dc,crimson:dc143c,cyan:00ffff,darkblue:00008b,darkcyan:008b8b,darkgoldenrod:b8860b,darkgray:a9a9a9,darkgreen:006400,darkgrey:a9a9a9,darkkhaki:bdb76b,darkmagenta:8b008b,darkolivegreen:556b2f,darkorange:ff8c00,darkorchid:9932cc,darkred:8b0000,darksalmon:e9967a,darkseagreen:8fbc8f,darkslateblue:483d8b,darkslategray:2f4f4f,darkturquoise:00ced1,darkviolet:9400d3,deeppink:ff1493,deepskyblue:00bfff,dimgray:696969,dodgerblue:1e90ff,firebrick:b22222,floralwhite:fffaf0,forestgreen:228b22,fuchsia:ff00ff,gainsboro:dcdcdc,ghostwhite:f8f8ff,gold:ffd700,goldenrod:daa520,gray:808080,green:008000,greenyellow:adff2f,grey:808080,honeydew:f0fff0,hotpink:ff69b4,indianred:cd5c5c,indigo:4b0082,ivory:fffff0,khaki:f0e68c,lavender:e6e6fa,lavenderblush:fff0f5,lawngreen:7cfc00,lemonchiffon:fffacd,lightblue:add8e6,lightcoral:f08080,lightcyan:e0ffff,lightgoldenrodyellow:fafad2,lightgray:d3d3d3,lightgreen:90ee90,lightgrey:d3d3d3,lightpink:ffb6c1,lightsalmon:ffa07a,lightseagreen:20b2aa,lightskyblue:87cefa,lightslategray:778899,lightsteelblue:b0c4de,lightyellow:ffffe0,lime:00ff00,limegreen:32cd32,linen:faf0e6,magenta:ff00ff,maroon:800000,mediumaquamarine:66cdaa,mediumblue:0000cd,mediumorchid:ba55d3,mediumpurple:9370db,mediumseagreen:3cb371,mediumslateblue:7b68ee,mediumspringgreen:00fa9a,mediumturquoise:48d1cc,mediumvioletred:c71585,midnightblue:191970,mintcream:f5fffa,mistyrose:ffe4e1,moccasin:ffe4b5,navajowhite:ffdead,navy:000080,oldlace:fdf5e6,olive:808000,olivedrab:6b8e23,orange:ffa500,orangered:ff4500,orchid:da70d6,palegoldenrod:eee8aa,palegreen:98fb98,paleturquoise:afeeee,palevioletred:db7093,papayawhip:ffefd5,peachpuff:ffdab9,peru:cd853f,pink:ffc0cb,plum:dda0dd,powderblue:b0e0e6,purple:800080,red:ff0000,rosybrown:bc8f8f,royalblue:4169e1,saddlebrown:8b4513,salmon:fa8072,sandybrown:f4a460,seagreen:2e8b57,seashell:fff5ee,sienna:a0522d,silver:c0c0c0,skyblue:87ceeb,slateblue:6a5acd,slategray:708090,snow:fffafa,springgreen:00ff7f,steelblue:4682b4,tan:d2b48c,teal:008080,thistle:d8bfd8,tomato:ff6347,turquoise:40e0d0,violet:ee82ee,wheat:f5deb3,white:ffffff,whitesmoke:f5f5f5,yellow:ffff00,yellowgreen:9acd32';
  var COLORS = {};
  CSS.split(',').forEach(function (p) { var a = p.split(':'); COLORS[a[0]] = '#' + a[1]; });

  function colorToCss(name) {
    if (name === '' || name == null) return null;
    var n = String(name).toLowerCase();
    if (COLORS[n]) return COLORS[n];
    if (/^#[0-9a-f]{6}$/.test(n)) return n;
    return undefined; // غير معروف
  }

  /* ---------- الأخطاء ---------- */
  function PyErr(line, kind, msg, hint) {
    this.line = line; this.kind = kind; this.msg = msg; this.hint = hint || '';
  }

  /* ---------- 1) تقسيم الشيفرة إلى أسطر منطقية (دمج الأقواس المفتوحة) ---------- */
  function logicalLines(src) {
    var raw = src.replace(/\r/g, '').split('\n');
    var out = [], buf = '', startNo = 0, depth = 0, inStr = null;
    for (var i = 0; i < raw.length; i++) {
      var ln = raw[i], clean = '';
      for (var j = 0; j < ln.length; j++) {
        var c = ln[j];
        if (inStr) { clean += c; if (c === inStr) inStr = null; continue; }
        if (c === '"' || c === "'") { inStr = c; clean += c; continue; }
        if (c === '#') break;
        if ('([{'.indexOf(c) >= 0) depth++;
        if (')]}'.indexOf(c) >= 0) depth--;
        clean += c;
      }
      inStr = null; // السلاسل لا تمتد بين الأسطر هنا
      if (!buf) { startNo = i + 1; buf = clean; } else { buf += ' ' + clean.trim(); }
      if (depth <= 0) {
        if (buf.trim()) {
          var m = buf.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length;
          out.push({ no: startNo, indent: m, text: buf.trim() });
        }
        buf = ''; depth = 0;
      }
    }
    if (buf.trim()) out.push({ no: startNo, indent: 0, text: buf.trim(), unclosed: true });
    return out;
  }

  /* ---------- 2) المُرمِّز والمحلِّل للتعابير ---------- */
  function tokenize(s, line) {
    var t = [], i = 0, m;
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c) && (m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/))) { t.push({ k: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if (c === '"' || c === "'") {
        var j = s.indexOf(c, i + 1);
        if (j < 0) throw new PyErr(line, 'SyntaxError', 'علامة الاقتباس غير مغلقة', 'كل نص يبدأ بعلامة اقتباس " ويجب أن ينتهي بمثلها.');
        t.push({ k: 'str', v: s.slice(i + 1, j) }); i = j + 1; continue;
      }
      if ((m = s.slice(i).match(/^[A-Za-z_][A-Za-z_0-9]*/))) { t.push({ k: 'id', v: m[0] }); i += m[0].length; continue; }
      if ((m = s.slice(i).match(/^(\/\/|\*\*|==|[-+*\/%()\[\],=.:])/))) { t.push({ k: 'op', v: m[0] }); i += m[0].length; continue; }
      throw new PyErr(line, 'SyntaxError', 'رمز غير مفهوم: ' + c, 'راجعي الرموز في هذا السطر.');
    }
    return t;
  }

  function Parser(tokens, line) { this.t = tokens; this.p = 0; this.line = line; }
  Parser.prototype.peek = function () { return this.t[this.p]; };
  Parser.prototype.next = function () { return this.t[this.p++]; };
  Parser.prototype.isOp = function (v) { var x = this.peek(); return x && x.k === 'op' && x.v === v; };
  Parser.prototype.expectOp = function (v) {
    if (!this.isOp(v)) throw new PyErr(this.line, 'SyntaxError', 'متوقَّع الرمز ' + v, 'ربما نقص قوس أو فاصلة في هذا السطر.');
    this.p++;
  };
  Parser.prototype.expr = function () {
    var n = this.term();
    while (this.isOp('+') || this.isOp('-')) { var op = this.next().v; n = { t: 'bin', op: op, a: n, b: this.term() }; }
    return n;
  };
  Parser.prototype.term = function () {
    var n = this.factor();
    while (this.isOp('*') || this.isOp('/') || this.isOp('//') || this.isOp('%')) { var op = this.next().v; n = { t: 'bin', op: op, a: n, b: this.factor() }; }
    return n;
  };
  Parser.prototype.factor = function () {
    if (this.isOp('-')) { this.next(); return { t: 'neg', a: this.factor() }; }
    if (this.isOp('+')) { this.next(); return this.factor(); }
    return this.atom();
  };
  Parser.prototype.atom = function () {
    var x = this.next();
    if (!x) throw new PyErr(this.line, 'SyntaxError', 'السطر ناقص', 'يبدو أن هناك شيئًا ناقصًا في نهاية السطر.');
    if (x.k === 'num') return { t: 'num', v: x.v };
    if (x.k === 'str') return { t: 'str', v: x.v };
    if (x.k === 'op' && x.v === '(') { var e = this.expr(); this.expectOp(')'); return e; }
    if (x.k === 'op' && x.v === '[') {
      var items = [];
      while (!this.isOp(']')) { items.push(this.expr()); if (this.isOp(',')) this.next(); else break; }
      this.expectOp(']'); return { t: 'list', items: items };
    }
    if (x.k === 'id') {
      var base = { t: 'name', v: x.v };
      if (this.isOp('.')) {
        this.next(); var m = this.next();
        if (!m || m.k !== 'id') throw new PyErr(this.line, 'SyntaxError', 'اسم الأمر مفقود بعد النقطة', '');
        base = { t: 'attr', obj: x.v, name: m.v };
      }
      if (this.isOp('(')) { this.next(); var a = this.args(); this.expectOp(')'); return { t: 'call', f: base, args: a.pos, kw: a.kw }; }
      return base;
    }
    throw new PyErr(this.line, 'SyntaxError', 'تعبير غير مفهوم', 'راجعي هذا السطر.');
  };
  Parser.prototype.args = function () {
    var pos = [], kw = [];
    while (!this.isOp(')')) {
      var a = this.peek(), b = this.t[this.p + 1];
      if (a && a.k === 'id' && b && b.k === 'op' && b.v === '=') { this.p += 2; kw.push({ name: a.v, v: this.expr() }); }
      else {
        if (kw.length) throw new PyErr(this.line, 'SyntaxError', 'لا يمكن وضع قيمة عادية بعد خيار مسمّى', 'ضعي الأرقام أولًا ثم الخيارات مثل width=3 و fill="red".');
        pos.push(this.expr());
      }
      if (this.isOp(',')) this.next(); else break;
    }
    return { pos: pos, kw: kw };
  };

  /* ---------- 3) بناء الكتل (for) ---------- */
  function buildBlocks(lines) {
    var i = 0;
    function block(indent) {
      var out = [];
      while (i < lines.length) {
        var L = lines[i];
        if (L.indent < indent) break;
        if (L.indent > indent) throw new PyErr(L.no, 'IndentationError', 'مسافة بادئة غير متوقعة', 'تأكدي أن الأسطر داخل for لها نفس عدد المسافات.');
        i++;
        if (/^for\b/.test(L.text)) {
          var m = L.text.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):\s*$/);
          if (!m) throw new PyErr(L.no, 'SyntaxError', 'صيغة for غير صحيحة', 'الصيغة: for i in range(0,10):  ولا تنسي النقطتين : في آخر السطر.');
          var body = [];
          if (i < lines.length && lines[i].indent > indent) body = block(lines[i].indent);
          else throw new PyErr(L.no, 'IndentationError', 'بعد for يجب كتابة أمر داخلها بمسافة بادئة', 'اتركي 4 مسافات قبل الأوامر التي تتكرر.');
          out.push({ kind: 'for', no: L.no, v: m[1], iter: m[2], body: body });
        } else out.push({ kind: 'simple', no: L.no, text: L.text });
      }
      return out;
    }
    return block(lines.length ? lines[0].indent : 0);
  }

  /* ---------- 4) التنفيذ ---------- */
  var LINE_OPTS = { width: 1, fill: 1, dash: 1 };
  var SHAPE_OPTS = { width: 1, fill: 1, outline: 1 };
  var CANVAS_OPTS = { bg: 1, width: 1, height: 1, background: 1 };

  function run(src, opt) {
    opt = opt || {};
    var res = { items: [], canvas: null, title: 'tk', console: [], error: null, warnings: [],
      flags: { imported: false, window: false, canvas: false, packed: false, mainloop: false } };
    var env = {}, steps = 0;

    function fail(line, kind, msg, hint) { throw new PyErr(line, kind, msg, hint); }

    function evalNode(n, line) {
      switch (n.t) {
        case 'num': return n.v;
        case 'str': return n.v;
        case 'list': return n.items.map(function (x) { return evalNode(x, line); });
        case 'neg': return -evalNum(n.a, line);
        case 'name':
          if (Object.prototype.hasOwnProperty.call(env, n.v)) return env[n.v];
          return fail(line, 'NameError', 'الاسم «' + n.v + '» غير معرَّف',
            (n.v === 'Tk' || n.v === 'Canvas') && !res.flags.imported ? 'هل نسيتِ السطر الأول: from tkinter import* ؟' :
            'تأكدي من كتابة الاسم كما عرّفتِه، ومن أنك عرّفتِه قبل استخدامه.');
        case 'bin': {
          var a = evalNum(n.a, line), b = evalNum(n.b, line);
          if (n.op === '+') return a + b;
          if (n.op === '-') return a - b;
          if (n.op === '*') return a * b;
          if (n.op === '/') { if (b === 0) fail(line, 'ZeroDivisionError', 'لا يمكن القسمة على صفر', ''); return a / b; }
          if (n.op === '//') { if (b === 0) fail(line, 'ZeroDivisionError', 'لا يمكن القسمة على صفر', ''); return Math.floor(a / b); }
          if (n.op === '%') return a % b;
          break;
        }
        case 'call': return evalCall(n, line);
        case 'attr': fail(line, 'AttributeError', 'الأمر «' + n.obj + '.' + n.name + '» يحتاج إلى قوسين ()', 'أضيفي () في نهايته.'); break;
      }
      return fail(line, 'SyntaxError', 'تعبير غير مفهوم', '');
    }
    function evalNum(n, line) {
      var v = evalNode(n, line);
      if (typeof v !== 'number') fail(line, 'TypeError', 'هنا يلزم رقم وليس نصًّا أو قائمة', 'النصوص تُكتب بين علامتي اقتباس، أما الأرقام فبدون اقتباس.');
      return v;
    }
    function flatten(arr, line, out) {
      out = out || [];
      arr.forEach(function (x) {
        if (Array.isArray(x)) flatten(x, line, out);
        else if (typeof x === 'number') out.push(x);
        else fail(line, 'TypeError', 'الإحداثيات يجب أن تكون أرقامًا', 'تأكدي أن كل قيمة بين القوسين رقم.');
      });
      return out;
    }
    function kwObj(n, allowed, line, where) {
      var o = {};
      n.kw.forEach(function (k) {
        if (!allowed[k.name]) fail(line, 'TypeError', 'الأمر ' + where + ' لا يعرف الخيار «' + k.name + '»',
          'الخيارات المتاحة هنا: ' + Object.keys(allowed).join('، '));
        o[k.name] = evalNode(k.v, line);
      });
      return o;
    }
    function checkColor(v, line, opt) {
      if (v === '' || v == null) return null;
      if (typeof v !== 'string') fail(line, 'TypeError', 'اللون يُكتب نصًّا بين علامتي اقتباس مثل "red"', '');
      var css = colorToCss(v);
      if (css === undefined) fail(line, 'TclError', 'اسم اللون «' + v + '» غير معروف',
        'تأكدي من الكتابة الصحيحة، مثل: "red" أو "teal" أو "coral". راجعي جدول الألوان في ص172.');
      return css;
    }
    function needCanvas(name, line) {
      var o = Object.prototype.hasOwnProperty.call(env, name) ? env[name] : undefined;
      if (!o) fail(line, 'NameError', 'الاسم «' + name + '» غير معرَّف',
        'أنشئي لوحة الرسم أولًا بالأمر Canvas، مثل: canvas=Canvas(bg="teal",width=400,height=400)');
      return o;
    }

    function evalCall(n, line) {
      var f = n.f;
      if (f.t === 'name') {
        var nm = f.v;
        if (nm === 'range') {
          var a = n.args.map(function (x) { return evalNum(x, line); });
          var s = 0, e, st = 1;
          if (a.length === 1) e = a[0]; else if (a.length >= 2) { s = a[0]; e = a[1]; if (a.length > 2) st = a[2]; } else fail(line, 'TypeError', 'range يحتاج رقمًا واحدًا على الأقل', '');
          if (st === 0) fail(line, 'ValueError', 'خطوة range لا يمكن أن تكون صفرًا', '');
          var r = []; if ((e - s) / st > 5000) fail(line, 'ValueError', 'عدد التكرارات كبير جدًّا', '');
          for (var v = s; st > 0 ? v < e : v > e; v += st) r.push(v);
          return r;
        }
        if (nm === 'int') return Math.trunc(evalNum(n.args[0], line));
        if (nm === 'abs') return Math.abs(evalNum(n.args[0], line));
        if (nm === 'Tk' || nm === 'Canvas') {
          if (!res.flags.imported) fail(line, 'NameError', 'الاسم «' + nm + '» غير معرَّف', 'هل نسيتِ السطر الأول: from tkinter import* ؟');
          if (nm === 'Tk') { if (n.args.length || n.kw.length) fail(line, 'TypeError', 'Tk() لا تحتاج إلى قيم بين القوسين', ''); res.flags.window = true; return { type: 'Tk' }; }
          var o = kwObj(n, CANVAS_OPTS, line, 'Canvas');
          if (!res.flags.window) fail(line, 'RuntimeError', 'أنشئي النافذة أولًا بالأمر window=Tk()', 'اللوحة توضع داخل نافذة، لذا يأتي Tk() قبل Canvas.');
          var bgv = o.bg !== undefined ? o.bg : o.background;
          var bg = bgv === undefined ? '#d9d9d9' : checkColor(bgv, line);
          var w = o.width === undefined ? 378 : o.width, h = o.height === undefined ? 265 : o.height;
          if (typeof w !== 'number' || typeof h !== 'number' || w <= 0 || h <= 0) fail(line, 'TclError', 'عرض اللوحة وارتفاعها يجب أن يكونا رقمين موجبين', '');
          if (w > 1600 || h > 1200) res.warnings.push('أبعاد اللوحة كبيرة جدًّا، سيعرضها المحاكي مصغَّرة.');
          res.canvas = { bg: bg || '#d9d9d9', width: w, height: h };
          res.flags.canvas = true;
          return { type: 'Canvas' };
        }
        return fail(line, 'NameError', 'الأمر «' + nm + '» غير معروف في هذا المحاكي', 'الأوامر المتاحة: Tk, Canvas, create_line, create_rectangle, create_oval, create_polygon, pack, title, mainloop.');
      }
      if (f.t === 'attr') {
        var obj = f.obj, m = f.name;
        var target = Object.prototype.hasOwnProperty.call(env, obj) ? env[obj] : undefined;
        if (!target) {
          fail(line, 'NameError', 'الاسم «' + obj + '» غير معرَّف',
            (m.indexOf('create_') === 0 || m === 'pack') ? 'أنشئي اللوحة أولًا: canvas=Canvas(bg="teal",width=400,height=400)' : 'عرِّفي الاسم قبل استخدامه.');
        }
        if (target.type === 'Tk') {
          if (m === 'title') { var tt = evalNode(n.args[0] || { t: 'str', v: '' }, line); if (typeof tt !== 'string') fail(line, 'TypeError', 'عنوان النافذة نص بين علامتي اقتباس', ''); res.title = tt; return null; }
          if (m === 'mainloop') { res.flags.mainloop = true; return null; }
          return fail(line, 'AttributeError', 'النافذة لا تملك الأمر «' + m + '» في هذا المحاكي', 'الأوامر المتاحة للنافذة: title و mainloop.');
        }
        if (target.type === 'Canvas') {
          if (m === 'pack') { res.flags.packed = true; return null; }
          if (m === 'create_line') {
            var cl = flatten(n.args.map(function (x) { return evalNode(x, line); }), line);
            if (cl.length < 4 || cl.length % 2) fail(line, 'TclError', 'create_line يحتاج إحداثيات x و y لنقطتين على الأقل (4 أرقام)', 'مثال: canvas.create_line(10,10,100,100)');
            var lo = kwObj(n, LINE_OPTS, line, 'create_line');
            res.items.push({ type: 'line', pts: cl, width: lo.width === undefined ? 1 : lo.width,
              color: lo.fill === undefined ? '#000000' : checkColor(lo.fill, line) || '#000000', fillName: lo.fill === undefined ? 'black' : lo.fill, dash: lo.dash || 0, line: line });
            return null;
          }
          if (m === 'create_rectangle' || m === 'create_oval') {
            var cr = flatten(n.args.map(function (x) { return evalNode(x, line); }), line);
            if (cr.length !== 4) fail(line, 'TclError', m + ' يحتاج 4 أرقام: x1,y1,x2,y2', 'النقطة الأولى هي الزاوية العلوية اليسرى، والثانية هي الزاوية السفلية اليمنى.');
            var so = kwObj(n, SHAPE_OPTS, line, m);
            res.items.push({ type: m === 'create_oval' ? 'oval' : 'rect', pts: cr, width: so.width === undefined ? 1 : so.width,
              fill: so.fill === undefined ? null : checkColor(so.fill, line), fillName: so.fill === undefined ? '' : so.fill,
              outline: so.outline === undefined ? '#000000' : checkColor(so.outline, line), outlineName: so.outline === undefined ? 'black' : so.outline, line: line });
            return null;
          }
          if (m === 'create_polygon') {
            var cp = flatten(n.args.map(function (x) { return evalNode(x, line); }), line);
            if (cp.length < 6 || cp.length % 2) fail(line, 'TclError', 'create_polygon يحتاج 3 نقاط على الأقل (6 أرقام)', 'مثال: points=[100,80,180,80,220,150]');
            var po = kwObj(n, SHAPE_OPTS, line, 'create_polygon');
            res.items.push({ type: 'polygon', pts: cp, width: po.width === undefined ? 1 : po.width,
              fill: po.fill === undefined ? '#000000' : checkColor(po.fill, line), fillName: po.fill === undefined ? 'black' : po.fill,
              outline: po.outline === undefined ? null : checkColor(po.outline, line), outlineName: po.outline === undefined ? '' : po.outline, line: line });
            return null;
          }
          if (m === 'bind') return fail(line, 'NotInSim', 'ربط الأحداث له محور خاص (المحور 4)', 'جرّبيه في محور «الأحداث».');
          return fail(line, 'AttributeError', 'اللوحة لا تملك الأمر «' + m + '» في هذا المحاكي', 'الأوامر المتاحة: create_line, create_rectangle, create_oval, create_polygon, pack.');
        }
      }
      return fail(line, 'SyntaxError', 'أمر غير مفهوم', '');
    }

    function execSimple(st) {
      if (++steps > 20000) fail(st.no, 'RuntimeError', 'عدد الخطوات كبير جدًّا', '');
      var s = st.text, m;
      if ((m = s.match(/^from\s+tkinter\s+import\s*\*\s*$/))) { res.flags.imported = true; return; }
      if (/^import\s+tkinter\b/.test(s) || /^from\s+tkinter\s+import\b/.test(s)) fail(st.no, 'SyntaxError', 'في هذا الدرس نستورد النموذج هكذا: from tkinter import*', '');
      if (/^(def|class|while|if|import|from)\b/.test(s)) fail(st.no, 'NotInSim', 'هذا النوع من الأوامر خارج نطاق المحاكي في هذا الدرس', 'المحاكي يدعم أوامر الدرس: النافذة واللوحة والخطوط والأشكال وحلقة for.');
      var tokens = tokenize(s, st.no), p = new Parser(tokens, st.no);
      // إسناد: name = expr [,]
      if (tokens.length > 2 && tokens[0].k === 'id' && tokens[1].k === 'op' && tokens[1].v === '=') {
        p.p = 2;
        var first = p.expr(), vals = [first];
        while (p.isOp(',')) { p.next(); if (p.peek()) vals.push(p.expr()); }
        if (p.peek()) fail(st.no, 'SyntaxError', 'نهاية السطر غير متوقعة', 'راجعي الأقواس والفواصل.');
        var v = vals.length === 1 ? evalNode(first, st.no) : vals.map(function (x) { return evalNode(x, st.no); });
        var name = tokens[0].v;
        if (v && v.type === 'Canvas') { env[name] = v; res.canvasVar = name; }
        else env[name] = v;
        return;
      }
      var e = p.expr();
      if (p.peek()) fail(st.no, 'SyntaxError', 'نهاية السطر غير متوقعة', 'راجعي الأقواس والفواصل.');
      evalNode(e, st.no);
    }

    function execBlock(b) {
      for (var i = 0; i < b.length; i++) {
        var st = b[i];
        if (st.kind === 'simple') execSimple(st);
        else {
          var toks = tokenize(st.iter, st.no), p = new Parser(toks, st.no), e = p.expr();
          if (p.peek()) fail(st.no, 'SyntaxError', 'صيغة for غير صحيحة', '');
          var seq = evalNode(e, st.no);
          if (!Array.isArray(seq)) fail(st.no, 'TypeError', 'for تحتاج range(...) مثل: for i in range(0,10):', '');
          for (var k = 0; k < seq.length; k++) { env[st.v] = seq[k]; execBlock(st.body); }
        }
      }
    }

    try {
      var lines = logicalLines(src);
      if (lines.length && lines[lines.length - 1].unclosed) fail(lines[lines.length - 1].no, 'SyntaxError', 'قوس مفتوح لم يُغلق', 'تأكدي أن كل قوس ( أو [ له قوس إغلاق.');
      execBlock(buildBlocks(lines));
    } catch (e) {
      if (e instanceof PyErr) res.error = { line: e.line, kind: e.kind, msg: e.msg, hint: e.hint };
      else throw e;
    }
    if (!res.error) {
      if (!res.flags.imported) res.warnings.push('لا يوجد السطر الأول from tkinter import* ');
      if (res.flags.canvas && !res.flags.packed) res.warnings.push('لم تظهر اللوحة لأنك لم تكتبي canvas.pack()');
      if (res.flags.canvas && !res.flags.mainloop) res.warnings.push('أضيفي window.mainloop() في آخر البرنامج لتبقى النافذة مفتوحة.');
    }
    return res;
  }

  /* ---------- 5) الرسم على Canvas ---------- */
  function draw(canvasEl, res, opts) {
    opts = opts || {};
    var ctx = canvasEl.getContext('2d');
    var cv = res.canvas || { bg: '#d9d9d9', width: 400, height: 300 };
    var W = cv.width, H = cv.height;
    var maxW = opts.maxWidth || W, maxH = opts.maxHeight || H;
    var sc = Math.min(1, maxW / W, maxH / H);
    var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    canvasEl.width = Math.round(W * sc * dpr); canvasEl.height = Math.round(H * sc * dpr);
    canvasEl.style.width = Math.round(W * sc) + 'px'; canvasEl.style.height = Math.round(H * sc) + 'px';
    ctx.setTransform(sc * dpr, 0, 0, sc * dpr, 0, 0);
    ctx.fillStyle = cv.bg; ctx.fillRect(0, 0, W, H);
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    res.items.forEach(function (it) {
      ctx.save();
      var p = it.pts;
      if (it.type === 'line') {
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
        ctx.strokeStyle = it.color; ctx.lineWidth = Math.max(1, it.width);
        if (it.dash > 0) ctx.setLineDash([it.dash, it.dash]);
        ctx.stroke();
      } else if (it.type === 'rect') {
        var x = Math.min(p[0], p[2]), y = Math.min(p[1], p[3]), w = Math.abs(p[2] - p[0]), h = Math.abs(p[3] - p[1]);
        if (it.fill) { ctx.fillStyle = it.fill; ctx.fillRect(x, y, w, h); }
        if (it.width > 0 && it.outline) { ctx.strokeStyle = it.outline; ctx.lineWidth = it.width; ctx.strokeRect(x, y, w, h); }
      } else if (it.type === 'oval') {
        var cx = (p[0] + p[2]) / 2, cy = (p[1] + p[3]) / 2, rx = Math.abs(p[2] - p[0]) / 2, ry = Math.abs(p[3] - p[1]) / 2;
        ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(rx, 0.01), Math.max(ry, 0.01), 0, 0, Math.PI * 2);
        if (it.fill) { ctx.fillStyle = it.fill; ctx.fill(); }
        if (it.width > 0 && it.outline) { ctx.strokeStyle = it.outline; ctx.lineWidth = it.width; ctx.stroke(); }
      } else if (it.type === 'polygon') {
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        for (var j = 2; j < p.length; j += 2) ctx.lineTo(p[j], p[j + 1]);
        ctx.closePath();
        if (it.fill) { ctx.fillStyle = it.fill; ctx.fill(); }
        if (it.outline && it.width > 0) { ctx.strokeStyle = it.outline; ctx.lineWidth = it.width; ctx.stroke(); }
      }
      ctx.restore();
    });
    return sc;
  }

  var api = { run: run, draw: draw, colors: COLORS, colorToCss: colorToCss };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);
