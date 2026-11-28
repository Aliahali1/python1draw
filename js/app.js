/* رحلة الرسّامة — محرك التجربة */
(function () {
  'use strict';
  var D = window.LESSON_DATA, CFG = window.LESSON_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var qs = new URLSearchParams(location.search);

  /* ---------------- الحالة والتخزين ---------------- */
  var KEY = 'tkLesson_v1';
  var S = { name: '', cls: '', xp: 0, earned: {}, done: {}, badges: {}, final: null, sound: true, attempts: 0 };
  function load() { try { var j = localStorage.getItem(KEY); if (j) { var o = JSON.parse(j); for (var k in o) S[k] = o[k]; } } catch (e) { } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function total() { return S.xp + (S.final ? S.final.xp : 0); }
  function stationsDone() { return D.stations.filter(function (s) { return S.done[s.id]; }).length; }
  function finalUnlocked() { return stationsDone() === D.stations.length || CFG.unlockFinal || qs.get('unlock') === '1'; }

  /* ---------------- الصوت والاحتفال ---------------- */
  var AC = null;
  var SEQ = { ok: [[660, 0, .1], [880, .09, .14]], bad: [[220, 0, .16], [170, .12, .2]], win: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .28]], click: [[520, 0, .05]], lose: [[300, 0, .2], [240, .18, .2], [180, .36, .3]], pop: [[760, 0, .06]] };
  function sfx(k) {
    if (!S.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var n = AC.currentTime;
      (SEQ[k] || []).forEach(function (s) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = (k === 'bad' || k === 'lose') ? 'sawtooth' : 'triangle'; o.frequency.value = s[0];
        g.gain.setValueAtTime(.0001, n + s[1]); g.gain.exponentialRampToValueAtTime(.14, n + s[1] + .02); g.gain.exponentialRampToValueAtTime(.0001, n + s[1] + s[2]);
        o.connect(g); g.connect(AC.destination); o.start(n + s[1]); o.stop(n + s[1] + s[2] + .05);
      });
    } catch (e) { }
  }
  function confetti(n) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = $('#fx'), ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    var cols = ['#8AB79C', '#D4A94A', '#FF7F50', '#008080', '#1F2A44', '#ffffff'], P = [];
    for (var i = 0; i < (n || 120); i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * 240, y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 12 - 3, s: 6 + Math.random() * 7, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - .5) * .4 });
    var t0 = performance.now();
    (function f(t) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      P.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); ctx.restore(); });
      if (t - t0 < 2300) requestAnimationFrame(f); else ctx.clearRect(0, 0, cv.width, cv.height);
    })(t0);
  }
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200); }
  function floatXp(n, near) {
    if (!n) return; var r = near ? near.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    var f = el('div', 'xpfloat', '+' + n + ' ✨'); f.style.left = (r.left + r.width / 2 - 30) + 'px'; f.style.top = (r.top - 10) + 'px'; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1200);
  }
  function addXp(key, n, near) {
    if (key) { if (S.earned[key]) return 0; S.earned[key] = 1; }
    S.xp += n; save(); hud(); floatXp(n, near); return n;
  }

  /* ---------------- الشريط العلوي ---------------- */
  function level() {
    var x = total(), L = D.levels, i = 0; for (var k = 0; k < L.length; k++) if (x >= L[k][0]) i = k;
    return { i: i, name: L[i][1], base: L[i][0], next: L[i + 1] ? L[i + 1][0] : null };
  }
  var shown = {};
  function countUp(node, to, suffix, ms) {
    var from = shown[node.id || 'n'] || 0; shown[node.id || 'n'] = to;
    if (from === to || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { node.textContent = to + suffix; return; }
    var t0 = performance.now(); ms = ms || 600; if (to > from) { node.classList.remove('hud-pop'); void node.offsetWidth; node.classList.add('hud-pop'); }
    (function f(t) { var k = Math.min(1, (t - t0) / ms); node.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function hud() {
    var lv = level(), x = total();
    $('#hudName').textContent = S.name || '—'; $('#hudLvl').textContent = 'المستوى ' + (lv.i + 1) + ' · ' + lv.name + (S.cls ? ' · ' + S.cls : '');
    countUp($('#xpTxt'), x, ' نقطة'); $('#xpNext').textContent = lv.next ? 'التالي: ' + lv.next : 'أعلى مستوى 🌟';
    $('#xpFill').style.width = (lv.next ? Math.round((x - lv.base) / (lv.next - lv.base) * 100) : 100) + '%';
    $('#btnSnd').textContent = S.sound ? '🔊' : '🔇';
  }

  /* ---------------- الكتاب والملخص ---------------- */
  var bk = { page: D.firstPage, zoom: false, chips: [] };
  function goPage(p) {
    p = Math.max(D.firstPage, Math.min(D.lastPage, p)); bk.page = p;
    var im = $('#bImg'); im.src = 'assets/book/p' + p + '.webp'; $('#bPg').textContent = 'ص ' + p; $('#bWrap').scrollTop = 0;
    $$('#bChips button').forEach(function (b) { b.classList.toggle('on', +b.dataset.p === p); });
    $('#bPrev').disabled = p <= D.firstPage; $('#bNext').disabled = p >= D.lastPage;
  }
  function setChips(pages) {
    var c = $('#bChips'); c.innerHTML = '';
    (pages || []).forEach(function (p) { var b = el('button', '', 'ص' + p); b.dataset.p = p; b.onclick = function () { goPage(p); }; c.appendChild(b); });
    goPage(bk.page);
  }
  function openBook(p) { if (p) goPage(p); selectTab('book'); $('#book').classList.add('open'); }
  function selectTab(t) {
    $$('.btab').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    $('#bookPane').hidden = t !== 'book'; $('#bookPane').style.display = t === 'book' ? 'flex' : 'none'; $('#sumPane').hidden = t !== 'sum';
  }
  function buildSummary() {
    var h = '<h3 style="margin-top:0">📝 ملخص الدرس: ' + D.title + '</h3><p class="hlp">اضغطي رقم الصفحة لفتحها في الكتاب.</p>';
    D.stations.forEach(function (s) {
      h += '<h3>' + s.icon + ' ' + s.num + '. ' + s.title + ' <small>' + s.pages.map(function (p) { return '<a href="#" class="gopg" data-p="' + p + '">ص' + p + '</a>'; }).join('') + '</small></h3><ul>' + s.summary.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    });
    var p = $('#sumPane'); p.innerHTML = h; hlAll(p);
    $$('.gopg', p).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); selectTab('book'); goPage(+a.dataset.p); }; });
  }

  /* ---------------- تلوين الشيفرة ---------------- */
  function hl(text) {
    var re = /("[^"\n]*"|'[^'\n]*')|(#[^\n]*)|\b(from|import|for|in|def|print)\b|\b(Tk|Canvas|range)\b/g, out = '', last = 0, m;
    while ((m = re.exec(text))) {
      out += esc(text.slice(last, m.index));
      var cls = m[1] ? 's' : m[2] ? 'c' : m[3] ? 'k' : 'n';
      out += '<span class="' + cls + '">' + esc(m[0]) + '</span>'; last = m.index + m[0].length;
    }
    return out + esc(text.slice(last));
  }
  function hlAll(root) { $$('pre.codeblk', root).forEach(function (p) { if (p.dataset.h) return; p.dataset.h = 1; p.innerHTML = hl(p.textContent); }); }
  function nextBtn(host, label, fn) {
    var r = el('div', 'row'); var b = el('button', 'btn', label || 'التالي ←'); b.onclick = function () { sfx('click'); b.disabled = true; fn(); };
    r.appendChild(b); host.appendChild(r); return r;
  }

  /* ================= المُنشئات المشتركة للأسئلة ================= */
  var Q = {};

  Q.mcq = function (q, host, o) {
    var fixed = q.fixed || (q.opts.length === 2 && q.opts[0] === 'صح');
    var order = q.opts.map(function (_, i) { return i; }); if (!fixed) order = shuffle(order);
    host.innerHTML = '<div class="say"><img src="assets/chars/s_think.webp" alt="" style="width:78px"><div style="flex:1;min-width:0"><div class="q">' + q.q + '</div>' +
      (q.code ? '<pre class="codeblk">' + esc(q.code) + '</pre>' : '') + '<div class="opts"></div><div class="fba"></div></div></div>';
    hlAll(host);
    var box = $('.opts', host), fb = $('.fba', host), tries = 0, locked = false, btns = [];
    function finish(correct) { locked = true; nextBtn(fb, 'التالي ←', function () { o.done({ correct: correct, first: tries === 0 && correct }); }); }
    order.forEach(function (oi) {
      var b = el('button', 'opt' + (q.mono ? ' ltr' : '')); b.textContent = q.opts[oi]; b.dataset.i = oi; box.appendChild(b); btns.push(b);
      b.onclick = function () {
        if (locked || b.classList.contains('off')) return;
        var ok = oi === q.a;
        if (ok) { sfx('ok'); b.classList.add('ok'); fb.insertAdjacentHTML('afterbegin', '<div class="fb ok">✓ أحسنتِ! ' + q.why + '</div>'); if (o.mode !== 'exam') confetti(40); finish(true); }
        else {
          tries++; sfx('bad'); b.classList.add('no', 'shake');
          if (o.mode === 'exam') {
            btns.forEach(function (x) { if (+x.dataset.i === q.a) x.classList.add('ok'); }); fb.insertAdjacentHTML('afterbegin', '<div class="fb no">✗ الإجابة الصحيحة موضّحة بالأخضر. ' + q.why + '</div>'); finish(false);
          } else { b.disabled = true; $('.fb', fb) && $('.fb', fb).remove(); fb.insertAdjacentHTML('afterbegin', '<div class="fb tip">حاولي مرة أخرى 💪 ' + (q.hint || 'ارجعي إلى صفحة الكتاب المعروضة على اليسار.') + '</div>'); }
        }
      };
    });
    return { fifty: function () { var wrong = btns.filter(function (x) { return +x.dataset.i !== q.a && !x.classList.contains('off'); }); shuffle(wrong).slice(0, Math.max(0, wrong.length - 1) > 1 ? 2 : 1).forEach(function (x) { x.classList.add('off'); }); } };
  };

  Q.order = function (q, host, o) {
    host.innerHTML = '<div class="q">' + q.q + '</div><div class="hlp">اضغطي السطر لإضافته إلى الترتيب، واضغطيه في الأسفل لإزالته.</div><div class="pool"></div><div class="slots"></div><div class="row"><button class="btn gold sm chk" disabled>تحقّق ✓</button><button class="btn ghost sm rst">إعادة</button></div><div class="fba"></div>';
    var pool = $('.pool', host), slots = $('.slots', host), chk = $('.chk', host), fb = $('.fba', host), tries = 0, done = false;
    var idx = shuffle(q.items.map(function (_, i) { return i; })), placed = [];
    function draw() {
      pool.innerHTML = ''; slots.innerHTML = '';
      idx.forEach(function (i) { if (placed.indexOf(i) >= 0) return; var b = el('button', 'chip'); b.textContent = q.items[i]; b.onclick = function () { if (done) return; sfx('pop'); placed.push(i); draw(); }; pool.appendChild(b); });
      placed.forEach(function (i, k) { var r = el('div', 'slot', '<b>' + (k + 1) + '</b>'); var b = el('button', 'chip'); b.textContent = q.items[i]; b.dataset.k = k; b.onclick = function () { if (done) return; placed.splice(k, 1); draw(); }; r.appendChild(b); slots.appendChild(r); });
      chk.disabled = placed.length !== q.items.length;
    }
    chk.onclick = function () {
      var all = true; $$('.slot .chip', slots).forEach(function (b, k) { var ok = q.items[placed[k]] === q.items[k]; b.classList.add(ok ? 'ok' : 'no'); if (!ok) all = false; });
      if (all) { done = true; sfx('ok'); confetti(40); fb.innerHTML = '<div class="fb ok">✓ ترتيب صحيح! ' + q.why + '</div>'; chk.disabled = true; nextBtn(fb, 'التالي ←', function () { o.done({ correct: true, first: tries === 0 }); }); }
      else { tries++; sfx('bad'); fb.innerHTML = '<div class="fb tip">بعض الأسطر ليست في مكانها (الأحمر). ' + (q.hint || 'فكّري: ماذا يجب أن يأتي أولًا؟') + '</div>'; }
    };
    $('.rst', host).onclick = function () { if (done) return; placed = []; fb.innerHTML = ''; draw(); };
    draw();
  };

  Q.match = function (q, host, o) {
    var ltr = /^[A-Za-z<(]/;
    host.innerHTML = '<div class="q">' + q.q + '</div><div class="hlp">اضغطي عنصرًا من العمود الأيمن ثم ما يناسبه من العمود الأيسر.</div><div class="match"><div class="col L"></div><div class="col R"></div></div><div class="fba"></div>';
    var L = $('.L', host), R = $('.R', host), fb = $('.fba', host), sel = null, got = 0, mistakes = 0;
    q.pairs.forEach(function (p, i) { var b = el('button', 'mi' + (ltr.test(p[0]) ? ' ltr' : '')); b.textContent = p[0]; b.dataset.i = i; L.appendChild(b); b.onclick = function () { if (b.classList.contains('ok')) return; $$('.mi', L).forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); sel = b; sfx('pop'); }; });
    shuffle(q.pairs.map(function (p) { return p[1]; }).concat(q.extra || [])).forEach(function (t) {
      var b = el('button', 'mi' + (ltr.test(t) ? ' ltr' : '')); b.textContent = t; R.appendChild(b);
      b.onclick = function () {
        if (!sel || b.classList.contains('ok')) { if (!sel) toast('اختاري عنصرًا من العمود الأيمن أولًا'); return; }
        if (q.pairs[+sel.dataset.i][1] === t) { sel.classList.remove('sel'); sel.classList.add('ok'); b.classList.add('ok'); sel = null; got++; sfx('ok'); if (got === q.pairs.length) end(); }
        else { mistakes++; sfx('bad'); b.classList.add('no', 'shake'); sel.classList.add('shake'); var bb = b, ss = sel; setTimeout(function () { bb.classList.remove('no', 'shake'); ss.classList.remove('shake'); }, 450); }
      };
    });
    function end() { confetti(40); fb.innerHTML = '<div class="fb ok">✓ أحسنتِ! طابقتِ كل العناصر' + (mistakes ? ' (محاولات خاطئة: ' + mistakes + ')' : ' من أول مرة 🌟') + '.' + (q.note ? '<br>' + q.note : '') + '</div>'; nextBtn(fb, 'التالي ←', function () { o.done({ correct: true, first: mistakes === 0 }); }); }
  };

  /* ---------- المختبر البرمجي ---------- */
  Q.lab = function (step, host, o) {
    var exam = o.mode === 'exam';
    host.innerHTML = '<div class="say"><img src="assets/chars/s_type.webp" alt="" style="width:84px"><div style="flex:1;min-width:0"><h3 style="margin:0 0 4px;color:var(--dsage)">' + (step.boss ? '👑 ' : '💻 ') + step.title + '</h3><div>' + step.task + '</div>' + (step.note ? '<div class="fb tip" style="margin-top:6px">' + step.note + '</div>' : '') + '</div></div>' +
      '<div class="lab-grid" style="margin-top:10px"><div><div class="edtools"><button class="btn sm run">▶ تشغيل</button><button class="btn ghost sm rst">↺ البداية</button><button class="btn ghost sm hnt">💡 تلميح</button>' + (exam ? '<button class="btn ghost sm giv">🏳️ تسليم</button>' : '<button class="btn ghost sm sol" disabled title="يُفتح بعد محاولتين">👁️ الحل</button>') + '</div>' +
      '<div class="edwrap"><div class="gutter"></div><textarea class="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="محرر الشيفرة"></textarea></div><div class="hlp">Ctrl+Enter للتشغيل · Tab لمسافة بادئة</div></div>' +
      '<div><div class="outbox"><div class="ph">👈 شغّلي البرنامج لتظهر النافذة هنا</div><div class="winframe" hidden><div class="titlebar"><span class="wt">tk</span><span>— ▢ ✕</span></div><canvas></canvas></div><div class="con"></div></div></div></div><ul class="goals"></ul><div class="fba"></div>';
    var ta = $('textarea', host), gut = $('.gutter', host), cv = $('canvas', host), frame = $('.winframe', host), ph = $('.ph', host), con = $('.con', host), ul = $('.goals', host), fb = $('.fba', host), outbox = $('.outbox', host);
    var runs = 0, hintUsed = false, solUsed = false, finished = false, errLine = 0;
    ta.value = step.starter;
    step.goals.forEach(function (g) { ul.appendChild(el('li', '', g.t)); });
    function gutter() { var n = ta.value.split('\n').length, h = ''; for (var i = 1; i <= n; i++) h += (i === errLine ? '<span class="er">' + i + '</span>' : i + '\n').replace(/\n$/, '\n'); gut.innerHTML = h.replace(/<\/span>/g, '</span>'); gut.scrollTop = ta.scrollTop; }
    ta.addEventListener('input', function () { errLine = 0; gutter(); });
    ta.addEventListener('scroll', function () { gut.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { e.preventDefault(); var s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 4; ta.dispatchEvent(new Event('input')); }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(true); }
    });
    function run(user) {
      var res = Sim.run(ta.value); if (user) runs++;
      errLine = res.error ? res.error.line : 0; gutter();
      var c = '';
      if (res.error) {
        frame.hidden = true; ph.hidden = false; ph.textContent = '⛔ لم تظهر النافذة بسبب الخطأ';
        c += '<div class="e">⛔ السطر ' + res.error.line + ' — ' + esc(res.error.kind) + ': ' + esc(res.error.msg) + '</div>' + (res.error.hint ? '<div class="h">💡 ' + esc(res.error.hint) + '</div>' : '');
        if (user) sfx('bad');
      } else {
        var win = res.flags.window;
        if (win && res.canvas && res.flags.packed) { ph.hidden = true; frame.hidden = false; Sim.draw(cv, res, { maxWidth: Math.max(200, outbox.clientWidth - 24), maxHeight: 320 }); }
        else if (win) { ph.hidden = true; frame.hidden = false; res = res; var empty = { canvas: { bg: '#f0f0f0', width: 280, height: 120 }, items: [] }; Sim.draw(cv, empty, { maxWidth: 300 }); }
        else { frame.hidden = true; ph.hidden = false; ph.textContent = 'لم يُنشأ شيء بعد: ابدئي بإنشاء النافذة window=Tk()'; }
        $('.wt', host).textContent = res.title || 'tk';
        c += '<div class="g">✓ تم تشغيل البرنامج بلا أخطاء</div>'; res.warnings.forEach(function (w) { c += '<div class="w">⚠️ ' + esc(w) + '</div>'; });
      }
      con.innerHTML = c;
      var all = true; $$('li', ul).forEach(function (li, i) { var ok = false; try { ok = !res.error && !!step.goals[i].f(res); } catch (e) { ok = false; } li.classList.toggle('ok', ok); if (!ok) all = false; });
      if (user && !res.error) {
        var sol = $('.sol', host); if (sol && runs >= 2) { sol.disabled = false; sol.title = 'عرض الحل'; }
      }
      if (user && all && !finished) complete();
      if (user && !all && !res.error) sfx('pop');
    }
    function complete() {
      finished = true; sfx('ok'); confetti(60);
      fb.innerHTML = '<div class="fb ok">🎉 أحسنتِ! أنجزتِ جميع الأهداف' + (solUsed ? ' (باستخدام الحل، لا نقاط إضافية)' : '') + '.</div>';
      nextBtn(fb, 'التالي ←', function () { o.done({ correct: true, first: !solUsed && !hintUsed, solUsed: solUsed, hintUsed: hintUsed }); });
    }
    $('.run', host).onclick = function () { run(true); };
    $('.rst', host).onclick = function () { ta.value = step.starter; errLine = 0; gutter(); run(false); };
    $('.hnt', host).onclick = function () { hintUsed = true; fb.querySelectorAll('.fb.tip').forEach(function (x) { x.remove(); }); fb.insertAdjacentHTML('afterbegin', '<div class="fb tip">💡 ' + (step.hint || 'راجعي الصفحة في الكتاب.') + '</div>'); };
    var sol = $('.sol', host); if (sol) sol.onclick = function () { if (!step.solution) { toast('هذا النشاط للتجريب ولا يوجد له حل ثابت'); return; } solUsed = true; ta.value = step.solution; errLine = 0; gutter(); fb.insertAdjacentHTML('afterbegin', '<div class="fb tip">هذا هو الحل. شغّليه وانظري كيف يحقق الأهداف.</div>'); };
    var giv = $('.giv', host); if (giv) giv.onclick = function () { if (finished) return; finished = true; sfx('lose'); o.done({ correct: false }); };
    gutter(); run(false);
  };

  /* ================= الأدوات التفاعلية ================= */
  var W = {};
  function card(stage, title) { var c = el('div', 'card'); if (title) c.appendChild(el('h3', '', title)); stage.appendChild(c); return c; }

  W.colormix = function (step, stage, ctx) {
    var c = card(stage, '🎛️ ' + step.title);
    c.insertAdjacentHTML('beforeend', '<div class="mission"></div><div class="lab-grid"><div class="sliders"><label><span style="color:#c0392b">R أحمر</span><input type="range" min="0" max="255" value="128" data-k="r"><b class="ltr">128</b></label><label><span style="color:#1e8449">G أخضر</span><input type="range" min="0" max="255" value="128" data-k="g"><b class="ltr">128</b></label><label><span style="color:#2e5fd3">B أزرق</span><input type="range" min="0" max="255" value="128" data-k="b"><b class="ltr">128</b></label></div><div><div class="swatch"></div><div class="readout ltr" style="text-align:center;margin-top:6px"></div></div></div><div class="hlp" style="margin-top:8px">من جدول ألوان RGB في الكتاب (اضغطي لاسم لتري قيمه):</div><div class="cchips"></div><div class="fba"></div>');
    var v = { r: 128, g: 128, b: 128 }, targets = [['Yellow', 255, 255, 0], ['Purple', 128, 0, 128], ['Coral', 255, 127, 80]], ti = 0, finished = false;
    var sw = $('.swatch', c), ro = $('.readout', c), ms = $('.mission', c), fb = $('.fba', c);
    function upd(fromUser) {
      sw.style.background = 'rgb(' + v.r + ',' + v.g + ',' + v.b + ')';
      var nm = D.colors.filter(function (x) { return x[1] === v.r && x[2] === v.g && x[3] === v.b; })[0];
      ro.textContent = '(' + v.r + ', ' + v.g + ', ' + v.b + ')' + (nm ? '  =  ' + nm[0] : '');
      if (ti < targets.length) { var t = targets[ti]; ms.innerHTML = 'مهمة ' + (ti + 1) + ' من 3: حرّكي المزالج لتصنعي اللون <b class="ltr">' + t[0] + '</b> <span class="hlp">(انظري قيمته في الجدول ص172)</span>'; }
      if (fromUser && ti < targets.length) {
        var t2 = targets[ti]; if (Math.abs(v.r - t2[1]) <= 6 && Math.abs(v.g - t2[2]) <= 6 && Math.abs(v.b - t2[3]) <= 6) { ti++; sfx('ok'); confetti(30); toast('✓ صنعتِ ' + t2[0] + '!'); if (ti >= targets.length) end(); else upd(false); }
      }
    }
    function end() { finished = true; ms.innerHTML = '🎉 صنعتِ الألوان الثلاثة! أنتِ الآن تفهمين RGB.'; nextBtn(fb, 'التالي ←', function () { ctx.done({ correct: true, first: true }); }); }
    $$('input', c).forEach(function (i) { i.oninput = function () { v[i.dataset.k] = +i.value; i.nextElementSibling.textContent = i.value; upd(true); }; });
    D.colors.forEach(function (x) { var b = el('button', '', '<span class="sw" style="background:rgb(' + x[1] + ',' + x[2] + ',' + x[3] + ')"></span>' + x[0]); b.onclick = function () { v.r = x[1]; v.g = x[2]; v.b = x[3]; $$('input', c).forEach(function (i) { i.value = v[i.dataset.k]; i.nextElementSibling.textContent = i.value; }); upd(false); sfx('pop'); }; $('.cchips', c).appendChild(b); });
    upd(false);
  };

  W.coords = function (step, stage, ctx) {
    var c = card(stage, '🎯 ' + step.title);
    c.insertAdjacentHTML('beforeend', '<div class="mission"></div><canvas class="gamecv" width="400" height="260"></canvas><div class="readout ltr" style="text-align:center"></div><div class="fba"></div>');
    var cv = $('canvas', c), g = cv.getContext('2d'), ro = $('.readout', c), ms = $('.mission', c), fb = $('.fba', c);
    var targets = [[100, 200], [300, 60], [50, 20]], ti = 0, found = [], mouse = null, pts = [], finished = false;
    function draw() {
      g.direction = 'ltr'; g.textAlign = 'left'; g.clearRect(0, 0, 400, 260); g.fillStyle = '#fffdf7'; g.fillRect(0, 0, 400, 260);
      g.strokeStyle = '#e4dcc6'; g.lineWidth = 1; g.font = '11px sans-serif'; g.fillStyle = '#6a748a';
      for (var x = 0; x <= 400; x += 50) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, 260); g.stroke(); if (x) g.fillText(x, x + 2, 11); }
      for (var y = 0; y <= 260; y += 50) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(400, y + .5); g.stroke(); if (y) g.fillText(y, 2, y - 3); }
      g.fillStyle = '#1F2A44'; g.font = 'bold 12px sans-serif'; g.fillText('(0,0)', 10, 24); g.fillText('x →', 368, 252); g.fillText('y ↓', 372, 28);
      g.fillStyle = '#4F7A62'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
      found.forEach(function (p) { g.fillStyle = '#2e8b57'; g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); g.fillStyle = '#14502c'; g.font = 'bold 12px sans-serif'; g.fillText('(' + p[0] + ',' + p[1] + ')', p[0] + 9, p[1] - 6); });
      if (pts.length >= 2) { g.strokeStyle = '#FF7F50'; g.lineWidth = 3; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.stroke(); }
      pts.forEach(function (p) { g.fillStyle = '#FF7F50'; g.beginPath(); g.arc(p[0], p[1], 4, 0, 7); g.fill(); });
      if (mouse) { g.strokeStyle = '#D4A94A'; g.lineWidth = 1; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(mouse[0], 0); g.lineTo(mouse[0], 260); g.moveTo(0, mouse[1]); g.lineTo(400, mouse[1]); g.stroke(); g.setLineDash([]); }
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 400 / r.width), Math.round((e.clientY - r.top) * 260 / r.height)]; }
    function mission() { ms.innerHTML = ti < targets.length ? 'المهمة ' + (ti + 1) + ' من 3: اضغطي على النقطة <b class="ltr">(x=' + targets[ti][0] + ' ، y=' + targets[ti][1] + ')</b>' : '🎉 أحسنتِ! الآن اضغطي نقطتين لرسم خط ومعرفة الأمر الذي يرسمه.'; }
    cv.onpointermove = function (e) { mouse = pos(e); ro.textContent = 'x = ' + mouse[0] + '  ،  y = ' + mouse[1]; draw(); };
    cv.onpointerleave = function () { mouse = null; draw(); };
    cv.onpointerdown = function (e) {
      var p = pos(e); mouse = p; ro.textContent = 'x = ' + p[0] + '  ،  y = ' + p[1];
      if (ti < targets.length) {
        var t = targets[ti];
        if (Math.abs(p[0] - t[0]) <= 14 && Math.abs(p[1] - t[1]) <= 14) { found.push(t); ti++; sfx('ok'); confetti(25); if (ti >= targets.length) { finished = true; nextBtn(fb, 'التالي ←', function () { ctx.done({ correct: true, first: true }); }); } mission(); }
        else { sfx('bad'); var h = []; h.push(p[0] < t[0] - 14 ? 'يمينًا (x أكبر)' : p[0] > t[0] + 14 ? 'يسارًا (x أصغر)' : ''); h.push(p[1] < t[1] - 14 ? 'للأسفل (y أكبر)' : p[1] > t[1] + 14 ? 'للأعلى (y أصغر)' : ''); toast('تحرّكي ' + h.filter(Boolean).join(' و')); }
      } else { if (pts.length >= 2) pts = []; pts.push(p); if (pts.length === 2) { var m = $('.codeln', c); if (!m) { m = el('pre', 'codeblk codeln'); c.insertBefore(m, fb); } m.dataset.h = ''; m.textContent = 'canvas.create_line(' + pts[0][0] + ',' + pts[0][1] + ',' + pts[1][0] + ',' + pts[1][1] + ')'; hlAll(c); } }
      draw();
    };
    mission(); draw();
  };

  W.clicks = function (step, stage, ctx) {
    var c = card(stage, '🖱️ ' + step.title);
    c.insertAdjacentHTML('beforeend', '<div class="mission"></div><div class="tabsm"><button class="on" data-e="click">&lt;Button-1&gt;</button><button data-e="dbl">&lt;Double-Button-1&gt;</button><button class="tg" style="margin-inline-start:auto">🌈 ألوان الخطوط عند كل ضغطة: <b>إيقاف</b></button></div><pre class="codeblk cd"></pre><div class="lab-grid"><div><canvas class="gamecv" width="400" height="300" style="background:#008080"></canvas></div><div><div class="con ltrcon" style="max-height:260px;min-height:200px"></div></div></div><div class="fba"></div>');
    var cv = $('canvas', c), g = cv.getContext('2d'), con = $('.con', c), ms = $('.mission', c), cd = $('.cd', c), fb = $('.fba', c);
    var ev = 'click', cntS = 0, cntD = 0, rainbow = false, last = null, ci = 0, cols = ['red', 'gold', 'white', 'coral', 'lime', 'violet'], finished = false;
    function code() { cd.dataset.h = ''; cd.textContent = 'canvas.bind("' + (ev === 'click' ? '<Button-1>' : '<Double-Button-1>') + '", callback)'; hlAll(c); }
    function mission() { ms.innerHTML = 'الهدف: اضغطي <b>3 مرات</b> بالحدث <span class="ltr">&lt;Button-1&gt;</span> (' + Math.min(cntS, 3) + '/3)، ثم بدّلي إلى <span class="ltr">&lt;Double-Button-1&gt;</span> وانقري <b>نقرًا مزدوجًا</b> (' + Math.min(cntD, 1) + '/1)'; }
    function bg() { g.fillStyle = '#008080'; g.fillRect(0, 0, 400, 300); }
    function pos(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 400 / r.width), Math.round((e.clientY - r.top) * 300 / r.height)]; }
    function handle(e, name) {
      if (ev !== name) return; var p = pos(e);
      con.insertAdjacentHTML('beforeend', '<div class="g">clicked at ' + p[0] + ' ' + p[1] + '</div>'); con.scrollTop = 99999;
      if (rainbow && last) { g.strokeStyle = cols[ci++ % cols.length]; g.lineWidth = 3; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); }
      last = p; g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0], p[1], 3, 0, 7); g.fill();
      if (name === 'click') cntS++; else cntD++; sfx('pop'); mission();
      if (!finished && cntS >= 3 && cntD >= 1) { finished = true; ms.innerHTML = '🎉 ممتاز! أصبحتِ تعرفين كيف تتفاعل الواجهة مع الفأرة.'; confetti(50); sfx('ok'); nextBtn(fb, 'التالي ←', function () { ctx.done({ correct: true, first: true }); }); }
    }
    cv.addEventListener('click', function (e) { handle(e, 'click'); }); cv.addEventListener('dblclick', function (e) { handle(e, 'dbl'); });
    $$('.tabsm button[data-e]', c).forEach(function (b) { b.onclick = function () { ev = b.dataset.e; $$('.tabsm button[data-e]', c).forEach(function (x) { x.classList.toggle('on', x === b); }); code(); sfx('click'); }; });
    $('.tg', c).onclick = function () { rainbow = !rainbow; last = null; $('.tg b', c).textContent = rainbow ? 'تشغيل' : 'إيقاف'; if (rainbow) toast('اضغطي عدة مرات: يُرسم خط بلون جديد بين كل ضغطتين (فكرة تدريب 3)'); };
    bg(); code(); mission(); con.innerHTML = '<div class="h"># callback messages will appear here</div>';
  };

  W.shapes = function (step, stage, ctx) {
    var HEAD = 'from tkinter import*\nwindow=Tk()\n';
    var SH = [
      { k: 'مثلث', p: 177, why: 'نرسم المثلث بدالة <code>create_line</code>: ثلاث نقاط ثم نعود إلى نقطة البداية لإغلاق الشكل.', code: HEAD + 'canvas=Canvas(bg="teal",width=600,height=400)\ncanvas.pack()\ncanvas.create_line(240,20,160,100,320,100,240,20)\nwindow.mainloop()' },
      { k: 'مستطيل', p: 178, why: 'نحدد نقطتين: <b>أعلى اليسار</b> (x1,y1) و<b>أسفل اليمين</b> (x2,y2). و <code>fill</code> للتعبئة و <code>outline</code> للحد و <code>width</code> لعرضه.', code: HEAD + 'canvas=Canvas(bg="teal",width=600,height=400)\ncanvas.pack()\ncanvas.create_rectangle(100,150,400,250,width=3,outline="coral",fill="white")\nwindow.mainloop()', box: true },
      { k: 'بيضاوي', p: 179, why: 'الشكل البيضاوي يُرسم <b>داخل مستطيل</b> تحدده النقطتان (x1,y1) و (x2,y2). (مثال توضيحي بأرقام مختلفة عن الكتاب.)', code: HEAD + 'canvas=Canvas(bg="teal",width=600,height=300)\ncanvas.pack()\ncanvas.create_oval(50,80,350,220,width=3)\nwindow.mainloop()', box: true },
      { k: 'دائرة', p: 179, why: 'إذا كانت أبعاد المستطيل المحيط <b>مربعة</b> (العرض = الارتفاع) فالشكل الناتج <b>دائرة</b>. هذا مثال الكتاب.', code: HEAD + 'canvas=Canvas(bg="teal",width=600,height=300)\ncanvas.pack()\ncanvas.create_oval(50,50,300,300,width=3)\nwindow.mainloop()', box: true },
      { k: 'مضلع', p: 180, why: 'المضلع شكل مغلق تصفه عدة خطوط مستقيمة متصلة. نضع النقاط في قائمة <code>points</code> ونمررها إلى <code>create_polygon</code>.', code: HEAD + 'canvas=Canvas(bg="white",width=300,height=300)\ncanvas.pack()\npoints=[100,80,180,80,220,150,180,220,100,220,60,150]\ncanvas.create_polygon(points,fill="green")\nwindow.mainloop()' }
    ];
    var c = card(stage, '🔺 ' + step.title), seen = {}, finished = false;
    c.insertAdjacentHTML('beforeend', '<div class="mission">افتحي الأشكال الخمسة كلها وراقبي نقاط الإحداثيات (' + 0 + '/5)</div><div class="tabsm"></div><pre class="codeblk cd"></pre><div class="fb tip why"></div><div class="outbox" style="margin-top:10px"><div class="winframe"><div class="titlebar"><span>tk</span><span>— ▢ ✕</span></div><canvas></canvas></div></div><div class="fba"></div>');
    var tabs = $('.tabsm', c), cd = $('.cd', c), why = $('.why', c), cv = $('canvas', c), ms = $('.mission', c), fb = $('.fba', c), outbox = $('.outbox', c);
    function show(i) {
      var s = SH[i]; goPage(s.p); $$('button', tabs).forEach(function (b, j) { b.classList.toggle('on', j === i); });
      seen[i] = 1; $$('button', tabs)[i].classList.add('seen'); cd.dataset.h = ''; cd.textContent = s.code; hlAll(c); why.innerHTML = s.why;
      var res = Sim.run(s.code), sc = Sim.draw(cv, res, { maxWidth: Math.max(200, Math.min(560, outbox.clientWidth - 24)), maxHeight: 340 }), g = cv.getContext('2d'), it = res.items[0]; g.direction = 'ltr'; g.textAlign = 'left';
      if (it) {
        var P = it.pts, pairs = []; for (var k = 0; k < P.length; k += 2) pairs.push([P[k], P[k + 1]]);
        if (s.box) { g.strokeStyle = '#ffffffaa'; g.setLineDash([6, 5]); g.lineWidth = 1.2; g.strokeRect(P[0], P[1], P[2] - P[0], P[3] - P[1]); g.setLineDash([]); }
        pairs.forEach(function (p, k2) { if (s.k === 'مثلث' && k2 === pairs.length - 1) return; g.fillStyle = '#FFD24D'; g.strokeStyle = '#1F2A44'; g.lineWidth = 1.5; g.beginPath(); g.arc(p[0], p[1], 5 / sc, 0, 7); g.fill(); g.stroke(); g.font = 'bold ' + (13 / sc) + 'px sans-serif'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3 / sc; var t = '(' + p[0] + ',' + p[1] + ')'; var tx = p[0] + 8 / sc, ty = p[1] - 8 / sc; if (tx > res.canvas.width - 70 / sc) tx = p[0] - 70 / sc; if (ty < 14 / sc) ty = p[1] + 18 / sc; g.strokeText(t, tx, ty); g.fillText(t, tx, ty); });
      }
      var n = Object.keys(seen).length; ms.innerHTML = 'افتحي الأشكال الخمسة كلها وراقبي نقاط الإحداثيات (' + n + '/5)'; sfx('pop');
      if (n === SH.length && !finished) { finished = true; ms.innerHTML = '🎉 شاهدتِ الأشكال الخمسة!'; nextBtn(fb, 'التالي ←', function () { ctx.done({ correct: true, first: true }); }); }
    }
    SH.forEach(function (s, i) { var b = el('button', '', s.k); b.onclick = function () { show(i); }; tabs.appendChild(b); });
    show(0);
  };

  /* ---------- تدريب الإبداع (مهمة خارج المحاكي) ---------- */
  Q.task = function (step, host, o) {
    host.innerHTML = '<div class="say"><img src="assets/chars/' + (step.char || 's_celebrate') + '.webp" alt=""><div class="bubble"><h3>🌟 ' + step.title + '</h3><p>' + step.task + '</p><p><b>أفكار تساعدك:</b></p><ul>' + step.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + (step.note ? '<div class="fb tip">' + step.note + '</div>' : '') + '</div></div><div class="checks"></div><div class="fba"></div>';
    var box = $('.checks', host), fb = $('.fba', host), done = false;
    step.checks.forEach(function (t) { var l = el('label', '', '<input type="checkbox"> <span>' + t + '</span>'); box.appendChild(l); $('input', l).onchange = function () { sfx('pop'); var all = $$('input', box).every(function (x) { return x.checked; }); if (all && !done) { done = true; confetti(80); sfx('win'); nextBtn(fb, 'أنهيتُ التدريب ✓', function () { o.done({ correct: true, first: true }); }); } }; });
  };

  Q.learn = function (step, host, o) {
    host.innerHTML = '<div class="say"><img src="assets/chars/' + (step.char || 't_explain') + '.webp" alt=""><div class="bubble"><h3>' + step.title + '</h3>' + step.html + '</div></div><div class="fba"></div>'; hlAll(host);
    nextBtn($('.fba', host), 'فهمت، التالي ←', function () { o.done({}); });
  };

  /* ================= الانتقالات ================= */
  var busy = false, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(fn, icon) {
    if (reduce) { fn(); return; }
    if (busy) return; busy = true;
    var w = $('#wipe'), r = $('#main').getBoundingClientRect();
    w.style.left = r.left + 'px'; w.style.top = r.top + 'px'; w.style.width = r.width + 'px'; w.style.height = r.height + 'px';
    w.innerHTML = '<span>' + (icon || '✨') + '</span>'; w.className = 'in'; sfx('pop');
    setTimeout(function () { try { fn(); } finally { w.className = 'out'; setTimeout(function () { w.className = ''; busy = false; }, 340); } }, 330);
  }
  function splash(st) {
    var v = view(), w = el('div', 'splash');
    w.innerHTML = '<div class="big">' + st.icon + '</div><div class="n">المحطة ' + st.num + ' من 6</div><h2>' + st.title + '</h2><div class="mi2">🎯 مهمتك: ' + st.blurb + '</div><div><button class="btn gold" id="goSt">هيا نبدأ! ←</button></div>';
    v.appendChild(w); var started = false;
    function begin() { if (started) return; started = true; sfx('click'); stepRender(); }
    $('#goSt', w).onclick = begin; $('#goSt', w).focus(); setTimeout(function () { if (!reduce) begin(); }, 2600);
  }

  /* ================= العروض ================= */
  var cur = null, F = null;
  function view() { var v = $('#view'); v.innerHTML = ''; $('#main').scrollTo({ top: 0 }); return v; }

  function showMap() { go(drawMap, '🗺️'); }
  function drawMap() {
    cur = null; F = null; var v = view(); setChips([D.firstPage]); goPage(D.firstPage);
    var w = el('div', 'fade');
    w.innerHTML = '<div class="mapH"><img src="assets/chars/t_stand.webp" alt=""><div><h2>خريطة الرحلة 🗺️</h2><p>مرحبًا ' + esc(S.name) + '! أنجزتِ <b>' + stationsDone() + '</b> من 6 محطات. افتحي أي محطة، والكتاب يرافقك على اليسار. بعد المحطات الست يُفتح <b>تحدّي الرسّامة</b> النهائي.</p></div></div><div class="track"></div><div class="stations"></div><div class="badges"></div>';
    var tr = $('.track', w), nd = stationsDone(), curIdx = Math.min(nd, 6), fu0 = finalUnlocked();
    tr.insertAdjacentHTML('beforeend', '<div class="fill" style="width:0"></div>');
    D.stations.forEach(function (s, i) { var d = S.done[s.id], first = !d && D.stations.filter(function (x) { return !S.done[x.id]; })[0] === s; var n = el('button', 'tn' + (d ? ' done' : first ? ' cur' : ''), d ? '✓' : s.icon); n.title = s.title; n.setAttribute('aria-label', 'المحطة ' + s.num + ': ' + s.title); if (first) n.insertAdjacentHTML('afterbegin', '<img class="av" src="assets/chars/s_point.webp" alt="">'); n.onclick = function () { openStation(s.id); }; tr.appendChild(n); });
    var fn = el('button', 'tn fin' + (fu0 ? (nd === 6 ? ' cur' : '') : ' lock'), '🎮'); fn.title = 'التحدي النهائي'; fn.onclick = function () { if (fu0) startFinal(); else { toast('أنهي المحطات أو تجاوزيها أولًا 🔒'); sfx('bad'); } }; if (nd === 6) fn.insertAdjacentHTML('afterbegin', '<img class="av" src="assets/chars/s_point.webp" alt="">'); tr.appendChild(fn);
    setTimeout(function () { var f = $('.fill', tr); if (f) f.style.width = 'calc((100% - 40px) * ' + (nd / 6) + ')'; }, 250);
    var g = $('.stations', w);
    D.stations.forEach(function (s, si) {
      var b = el('button', 'stn' + (S.done[s.id] ? ' done' : '')); b.style.setProperty('--i', si); b.innerHTML = '<span class="num">' + s.num + '</span><span class="ic">' + s.icon + '</span><h3>' + s.title + '</h3><p>' + s.blurb + '</p><div class="tags"><span class="tag">' + s.strategy + '</span><span class="tag pg">ص' + s.pages[0] + (s.pages.length > 1 ? '–' + s.pages[s.pages.length - 1] : '') + '</span></div>';
      b.onclick = function () { sfx('click'); openStation(s.id); }; g.appendChild(b);
    });
    var fu = finalUnlocked(), fb = el('button', 'stn final' + (fu ? '' : ' locked'));
    fb.innerHTML = '<span class="num">★</span><span class="ic">🎮</span><h3>تحدّي الرسّامة (التقييم النهائي)</h3><p>15 سؤالًا ومهمتان برمجيتان، 3 قلوب ❤️ وسلسلة نقاط 🔥 ومساعدات وشارات.</p>' + (S.final ? '<div class="tags"><span class="tag">أفضل نتيجة: ' + S.final.correct + '/' + D.finalQs.length + '</span></div>' : '') + (fu ? '' : '<div class="lockmsg">🔒 يُفتح بعد إنهاء المحطات الست</div>');
    fb.style.setProperty('--i', 6); fb.onclick = function () { if (!fu) { toast('أنهي المحطات الست أولًا 🔒'); sfx('bad'); return; } sfx('click'); startFinal(); }; g.appendChild(fb);
    var bd = $('.badges', w); D.stations.forEach(function (s) { bd.appendChild(el('span', 'badge' + (S.badges[s.id] ? ' on' : ''), s.badge)); }); D.badgesFinal.forEach(function (b) { bd.appendChild(el('span', 'badge' + (S.badges[b.id] ? ' on' : ''), b.t)); });
    w.appendChild(el('div', 'foot', 'إعداد: عالية اليامي — تعليم مكة المكرمة · المحتوى من كتاب الطالب (ص171–182)'));
    v.appendChild(w); hud();
  }

  function openStation(id) {
    var st = D.stations.filter(function (s) { return s.id === id; })[0];
    go(function () { cur = { st: st, i: 0 }; setChips(st.pages); goPage(st.pages[0]); splash(st); }, st.icon);
  }
  function stepRender() {
    var st = cur.st, step = st.steps[cur.i], v = view(), w = el('div', 'slide');
    w.innerHTML = '<div class="sthead"><button class="hbtn" id="back">🗺️</button><h2>' + st.icon + ' المحطة ' + st.num + ': ' + st.title + '</h2><span class="tag">' + st.strategy + '</span><button class="btn ghost sm" id="skipStep" title="الانتقال للخطوة التالية بدون حل (بلا نقاط)">⏭ تجاوز الخطوة</button><button class="btn ghost sm" id="skipSt" title="إنهاء المحطة بدون حل">⏩ تجاوز المحطة</button></div><div class="dots">' + st.steps.map(function (_, i) { return '<i class="' + (i < cur.i ? 'on' : i === cur.i ? 'cur' : '') + '"></i>'; }).join('') + '</div><div id="stage"></div>';
    v.appendChild(w); $('#back', w).onclick = showMap;
    $('#skipStep', w).onclick = function () { sfx('click'); cur.i++; if (cur.i >= st.steps.length) { S.done[st.id] = true; save(); toast('تم تجاوز آخر خطوة'); showMap(); } else stepRender(); };
    $('#skipSt', w).onclick = function () { sfx('click'); S.done[st.id] = true; S.skipped = S.skipped || {}; S.skipped[st.id] = 1; save(); toast('تم تجاوز المحطة ' + st.num + ' (بدون نقاط أو شارة)'); showMap(); };
    var stage = $('#stage', w), key = st.id + ':' + cur.i; goPage(step.page || st.pages[0]);
    var c = step.type === 'widget' ? stage : el('div', 'card' + (step.boss ? ' boss' : '')); if (step.type !== 'widget') stage.appendChild(c);
    function done(res) {
      var n = 0; res = res || {};
      if (step.type === 'lab') n = res.solUsed ? 0 : (res.hintUsed ? 12 : 20); else if (step.type === 'widget' || step.type === 'task') n = 15; else if (step.type !== 'learn') n = res.first ? 10 : 4;
      if (n) addXp(key, n); cur.i++; if (cur.i >= st.steps.length) finishStation(); else stepRender();
    }
    var o = { mode: 'practice', done: done };
    if (step.type !== 'learn') {
      var sk = el('button', 'btn ghost sm', '⏭️ تجاوز هذه الخطوة'); sk.title = 'الانتقال دون حل (بلا نقاط)'; sk.style.marginTop = '4px';
      sk.onclick = function () { sfx('click'); sk.disabled = true; cur.i++; if (cur.i >= st.steps.length) finishStation(); else stepRender(); };
      var hr = el('div', 'row'); hr.style.justifyContent = 'flex-start'; hr.appendChild(sk); w.appendChild(hr);
    }
    if (step.type === 'widget') W[step.id](step, stage, o); else Q[step.type](step, c, o);
  }
  function finishStation() {
    var st = cur.st, first = !S.done[st.id]; S.done[st.id] = true; S.badges[st.id] = true; if (first) { S.xp += 20; } save(); hud(); sfx('win'); confetti(150);
    var idx = D.stations.indexOf(st), nxt = D.stations[idx + 1], v = view(), w = el('div', 'fade card say');
    w.innerHTML = '<img src="assets/chars/s_celebrate.webp" alt="" style="width:130px"><div class="bubble"><h3>🎉 أنهيتِ المحطة ' + st.num + ': ' + st.title + '!</h3><p>حصلتِ على الشارة: <span class="badge on stamp">' + st.badge + '</span>' + (first ? ' و<b>+20 نقطة</b>' : '') + '</p><p><b>ملخص المحور:</b></p><ul>' + st.summary.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div class="row"></div></div>';
    hlAll(w); var r = $('.row', w);
    if (nxt) { var b = el('button', 'btn gold', 'المحطة التالية: ' + nxt.title + ' ←'); b.onclick = function () { openStation(nxt.id); }; r.appendChild(b); }
    else { var b2 = el('button', 'btn gold', finalUnlocked() ? '🎮 إلى تحدّي الرسّامة' : 'الخريطة'); b2.onclick = function () { finalUnlocked() ? startFinal() : showMap(); }; r.appendChild(b2); }
    var b3 = el('button', 'btn ghost', '🗺️ الخريطة'); b3.onclick = showMap; r.appendChild(b3);
    v.appendChild(w);
  }

  /* ================= التحدّي النهائي ================= */
  function startFinal() { go(startFinal2, '🎮'); }
  function startFinal2() {
    F = { i: 0, hearts: 3, streak: 0, best: 0, xp: 0, correct: 0, clean: true, res: [], fifty: 2, skip: 1, book: 3, t0: Date.now(), bossOk: 0 };
    S.attempts++; save(); var v = view(); setChips([D.firstPage, 175, 178, 181]);
    var w = el('div', 'fade card say');
    w.innerHTML = '<img src="assets/chars/t_toolbox.webp" alt="" style="width:130px"><div class="bubble"><h3>🎮 تحدّي الرسّامة</h3><p>' + D.finalQs.length + ' مهمة: أسئلة سريعة ثم <b>مرحلة الزعيمتين</b> (برمجة حقيقية).</p><ul><li>لديك <b>3 قلوب ❤️</b>: كل إجابة خاطئة تأخذ قلبًا.</li><li>كل إجابة صحيحة متتالية تبني <b>سلسلة 🔥</b> وتمنحك نقاطًا إضافية.</li><li>مساعدات: <b>٥٠/٥٠</b> (مرتان) · <b>تخطٍّ</b> (مرة) · <b>افتحي الكتاب</b> (3 مرات).</li><li>إن انتهت القلوب فلا بأس: راجعي وابدئي جولة جديدة.</li></ul><div class="row"></div></div>';
    var b = el('button', 'btn gold', '🚀 هيا نبدأ!'); b.onclick = function () { sfx('click'); finalQ(); }; $('.row', w).appendChild(b); v.appendChild(w);
  }
  function finalQ() {
    var q = D.finalQs[F.i], n = D.finalQs.length, v = view(), w = el('div', 'slide');
    w.innerHTML = '<div class="fh"><span class="pill">السؤال ' + (F.i + 1) + ' / ' + n + '</span><span class="hearts">' + [0, 1, 2].map(function (i) { return '<span class="hb' + (i === F.hearts && F.justLost ? ' brk' : '') + '">' + (i < F.hearts ? '❤️' : '🖤') + '</span>'; }).join('') + '</span><span class="streak' + (F.streak >= 3 ? ' hot' : '') + '">🔥 ' + F.streak + '</span><span class="spacer"></span><span class="pill">✨ ' + F.xp + '</span></div><div class="fbar">' + D.finalQs.map(function (_, i) { var r = F.res[i]; return '<i class="' + (r ? (r.correct ? 'ok' : 'no') : i === F.i ? 'cur' : '') + '"></i>'; }).join('') + '</div><div class="pw"></div><div class="card' + (q.boss ? ' boss' : '') + '" id="fq" style="margin-top:10px"></div>';
    v.appendChild(w); goPage(q.page);
    var pw = $('.pw', w), api = null;
    var bF = el('button', '', '🧪 ٥٠/٥٠ (' + F.fifty + ')'), bS = el('button', '', '⏭️ تخطٍّ (' + F.skip + ')'), bB = el('button', '', '📖 افتحي الكتاب (' + F.book + ')');
    bF.disabled = !(q.type === 'mcq' && q.opts.length > 2) || F.fifty <= 0; bS.disabled = F.skip <= 0; bB.disabled = F.book <= 0;
    bF.onclick = function () { if (api && api.fifty) { api.fifty(); F.fifty--; bF.textContent = '🧪 ٥٠/٥٠ (' + F.fifty + ')'; bF.disabled = true; sfx('pop'); } };
    bS.onclick = function () { F.skip--; sfx('click'); after({ skipped: true, correct: false }); };
    bB.onclick = function () { F.book--; bB.textContent = '📖 افتحي الكتاب (' + F.book + ')'; if (F.book <= 0) bB.disabled = true; openBook(q.page); };
    [bF, bS, bB].forEach(function (b) { pw.appendChild(b); });
    function after(res) {
      var lost = false, gain = 0;
      if (res.correct) { F.streak++; F.best = Math.max(F.best, F.streak); F.correct++; gain = q.type === 'lab' ? 40 : 10; if (F.streak >= 3) gain += 5; if (res.hintUsed) gain = Math.max(0, gain - 8); F.xp += gain; if (q.boss) F.bossOk++; sfx('ok'); }
      else if (res.skipped) { F.streak = 0; }
      else { F.streak = 0; F.hearts--; F.clean = false; lost = true; sfx('lose'); }
      F.justLost = lost;
      F.res[F.i] = { axis: q.axis, correct: !!res.correct, skipped: !!res.skipped }; if (gain) floatXp(gain);
      if (F.hearts <= 0) return gameOver();
      F.i++; if (F.i >= n) finishFinal(); else finalQ();
    }
    api = Q[q.type](q, $('#fq', w), { mode: 'exam', done: after });
  }
  function gameOver() {
    sfx('lose'); var v = view(), missed = {}; F.res.forEach(function (r) { if (r && !r.correct) missed[r.axis] = 1; }); var cq = D.finalQs[F.i]; if (cq) missed[cq.axis] = 1;
    var w = el('div', 'fade card say'); w.innerHTML = '<img src="assets/chars/s_think.webp" alt="" style="width:120px"><div class="bubble"><h3>انتهت القلوب 🖤 — لا بأس!</h3><p>هذه الجولة فرصة للتعلّم. وصلتِ إلى السؤال ' + (F.i + 1) + ' وجمعتِ ' + F.correct + ' إجابات صحيحة. المحاور التي تستحق مراجعة سريعة:</p><div class="row mm"></div><div class="row"></div></div>';
    Object.keys(missed).forEach(function (a) { var b = el('button', 'btn ghost sm', '↩ ' + D.axisNames[a]); b.onclick = function () { openStation(a); }; $('.mm', w).appendChild(b); });
    var b = el('button', 'btn gold', '🔄 جولة جديدة بقلوب جديدة'); b.onclick = startFinal; var b2 = el('button', 'btn ghost', '🗺️ الخريطة'); b2.onclick = showMap; var r = w.querySelectorAll('.row')[1]; r.appendChild(b); r.appendChild(b2); v.appendChild(w);
  }
  function stars(p) { return p >= .9 ? 3 : p >= .7 ? 2 : p >= .4 ? 1 : 0; }
  function finishFinal() {
    var n = D.finalQs.length, pct = F.correct / n, st = stars(pct), secs = Math.round((Date.now() - F.t0) / 1000);
    var prev = S.final; if (!prev || F.correct > prev.correct || (F.correct === prev.correct && F.xp > prev.xp)) S.final = { correct: F.correct, xp: F.xp, stars: st };
    S.badges.f_done = true; if (F.clean) S.badges.f_clean = true; if (F.best >= 5) S.badges.f_streak = true; if (F.bossOk >= 2) S.badges.f_boss = true; save(); hud();
    var axes = {}; F.res.forEach(function (r, i) { var a = D.finalQs[i].axis; axes[a] = axes[a] || [0, 0]; axes[a][1]++; if (r && r.correct) axes[a][0]++; });
    var payload = { name: S.name, cls: S.cls, total: n, correct: F.correct, stars: st, xp: total(), bestStreak: F.best, seconds: secs, stations: stationsDone(), axes: {}, attempt: S.attempts };
    Object.keys(axes).forEach(function (a) { payload.axes[D.axisNames[a]] = axes[a][0] + '/' + axes[a][1]; });
    sfx('win'); confetti(220);
    var v = view(), w = el('div', 'fade card res');
    w.innerHTML = '<img src="assets/chars/' + (st >= 2 ? 's_celebrate' : 's_amazed') + '.webp" alt="" style="height:150px"><div class="stars">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < st ? '' : 'off') + '">⭐</span>'; }).join('') + '</div><div class="big"><span id="cnt">0</span> / ' + n + '</div><p><b>' + esc(S.name) + '</b> · ' + (st === 3 ? 'رسّامة متقنة! 🎨' : st === 2 ? 'أداء رائع! 👏' : st === 1 ? 'بداية جيدة، راجعي المحاور الحمراء 💪' : 'جرّبي مرة أخرى بعد المراجعة 🌱') + '</p><p>النقاط في هذه الجولة: <b>' + F.xp + '</b> · أفضل سلسلة: <b>' + F.best + '</b> 🔥 · المستوى الآن: <b>' + level().name + '</b></p><div class="mast"></div><div class="badges" style="justify-content:center"></div><div class="bridge">🚀 الخطوة التالية: جرّبي تدريب 3 في بايثون الحقيقية (IDLE) — ارسمي خطوطًا تتغير ألوانها عند كل ضغطة!</div><div class="codebox rc"></div><div class="row" style="justify-content:center"></div><div class="sendst"></div>';
    (function () { var c = $('#cnt', w), k = 0, tgt = F.correct; if (reduce || !tgt) { c.textContent = tgt; return; } var iv = setInterval(function () { k++; c.textContent = k; sfx('pop'); if (k >= tgt) clearInterval(iv); }, 110); })();
    var mast = $('.mast', w); Object.keys(axes).forEach(function (a) { var p = Math.round(axes[a][0] / axes[a][1] * 100); mast.appendChild(el('div', '', '<span>' + D.axisNames[a] + '</span><span class="bar"><i class="' + (p < 60 ? 'low' : '') + '" style="width:' + p + '%"></i></span><b>' + axes[a][0] + '/' + axes[a][1] + '</b>')); });
    var bd = $('.badges', w); D.stations.forEach(function (s) { if (S.badges[s.id]) bd.appendChild(el('span', 'badge on stamp', s.badge)); }); D.badgesFinal.forEach(function (b) { bd.appendChild(el('span', 'badge' + (S.badges[b.id] ? ' on' : ''), b.t)); });
    var code = 'TK-G3 | ' + S.name + ' | ' + S.cls + ' | ' + F.correct + '/' + n + ' | XP ' + total() + ' | ' + new Date().toISOString().slice(0, 10); $('.rc', w).textContent = code;
    var r = $('.row', w);
    var low = Object.keys(axes).filter(function (a) { return axes[a][0] / axes[a][1] < .6; });
    low.forEach(function (a) { var b = el('button', 'btn ghost sm', '↩ راجعي: ' + D.axisNames[a]); b.onclick = function () { openStation(a); }; r.appendChild(b); });
    var bAg = el('button', 'btn gold', '🔄 جولة جديدة'); bAg.onclick = startFinal; var bC = el('button', 'btn ghost', '📋 نسخ رمز النتيجة'); bC.onclick = function () { try { navigator.clipboard.writeText(code).then(function () { toast('تم النسخ ✓'); }); } catch (e) { toast('انسخي الرمز يدويًا'); } };
    var bP = el('button', 'btn ghost', '🖼️ بطاقة الإنجاز'); bP.onclick = function () { cardPng(st); }; var bM = el('button', 'btn ghost', '🗺️ الخريطة'); bM.onclick = showMap;
    [bAg, bC, bP, bM].forEach(function (b) { r.appendChild(b); });
    v.appendChild(w);
    var ss = $('.sendst', w);
    if (CFG.endpoint) {
      ss.textContent = 'جارٍ إرسال النتيجة إلى المعلمة…';
      try { fetch(CFG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }).then(function () { ss.textContent = '✓ أُرسلت النتيجة إلى المعلمة.'; }).catch(function () { ss.textContent = 'تعذّر الإرسال، انسخي الرمز وأرسليه للمعلمة.'; }); } catch (e) { ss.textContent = 'تعذّر الإرسال، انسخي الرمز وأرسليه للمعلمة.'; }
    } else ss.textContent = 'لا يتم إرسال أي بيانات: انسخي رمز النتيجة أو صوّري البطاقة وأرسليها للمعلمة.';
  }
  function cardPng(st) {
    var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 675; var g = cv.getContext('2d');
    function draw() {
      g.direction = 'rtl'; g.textAlign = 'center';
      var gr = g.createLinearGradient(0, 0, 1200, 675); gr.addColorStop(0, '#FAF6EC'); gr.addColorStop(1, '#e5f0e8'); g.fillStyle = gr; g.fillRect(0, 0, 1200, 675);
      g.strokeStyle = '#D4A94A'; g.lineWidth = 10; g.strokeRect(24, 24, 1152, 627);
      g.fillStyle = '#1F2A44'; g.font = '700 54px "IBM Plex Sans Arabic",sans-serif'; g.fillText('بطاقة إنجاز: رحلة الرسّامة', 600, 120);
      g.font = '500 30px "IBM Plex Sans Arabic",sans-serif'; g.fillStyle = '#4F7A62'; g.fillText('بناء الواجهات الرسومية بلغة البايثون — tkinter', 600, 170);
      g.fillStyle = '#1F2A44'; g.font = '700 60px "IBM Plex Sans Arabic",sans-serif'; g.fillText(S.name, 600, 270);
      g.font = '500 30px "IBM Plex Sans Arabic",sans-serif'; g.fillText(S.cls + ' · المستوى: ' + level().name, 600, 322);
      g.font = '700 110px "IBM Plex Sans Arabic",sans-serif'; g.fillStyle = '#4F7A62'; g.fillText(S.final.correct + ' / ' + D.finalQs.length, 600, 450);
      g.font = '70px sans-serif'; g.fillText('⭐'.repeat(S.final.stars) || '🌱', 600, 530);
      g.font = '500 28px "IBM Plex Sans Arabic",sans-serif'; g.fillStyle = '#1F2A44'; g.fillText('النقاط: ' + total() + ' · الشارات: ' + Object.keys(S.badges).length, 600, 585);
      g.font = '400 22px "IBM Plex Sans Arabic",sans-serif'; g.fillStyle = '#6a748a'; g.fillText('إعداد: عالية اليامي — تعليم مكة المكرمة', 600, 628);
      var a = document.createElement('a'); a.download = 'بطاقة-الإنجاز.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); toast('تم تنزيل البطاقة 🖼️');
    }
    (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "IBM Plex Sans Arabic"'), document.fonts.load('500 30px "IBM Plex Sans Arabic"'), document.fonts.load('400 22px "IBM Plex Sans Arabic"')]) : Promise.resolve()).then(draw, draw);
  }

  /* ================= البداية ================= */
  function enter() {
    $('#intro').hidden = true; $('#app').hidden = false; try { $('#introVid').pause(); } catch (e) { }
    buildSummary(); selectTab('book'); hud(); showMap(); window.scrollTo(0, 0);
  }
  function init() {
    load(); $('#bPrev').onclick = function () { goPage(bk.page - 1); }; $('#bNext').onclick = function () { goPage(bk.page + 1); };
    $('#bZoom').onclick = function () { bk.zoom = !bk.zoom; $('#bWrap').classList.toggle('zoom', bk.zoom); };
    $('#bImg').onclick = function () { $('#bZoom').click(); };
    $('#bClose').onclick = function () { $('#book').classList.remove('open'); };
    $('#btnBook').onclick = function () { $('#book').classList.toggle('open'); };
    $$('.btab').forEach(function (b) { b.onclick = function () { selectTab(b.dataset.tab); }; });
    $('#btnMap').onclick = function () { sfx('click'); showMap(); };
    $('#btnSnd').onclick = function () { S.sound = !S.sound; save(); hud(); if (S.sound) sfx('ok'); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#book').classList.remove('open'); });
    var fl = el('div'); fl.id = 'floaters'; var shapes = [['○', 60], ['△', 54], ['□', 48], ['{ }', 38], ['( )', 34], ['#FF7F50', 22], ['x,y', 30], ['◇', 56], ['</>', 34], ['▭', 58], ['⬭', 60], ['255', 30]], cols = ['#4F7A62', '#D4A94A', '#FF7F50', '#008080', '#1F2A44'];
    shapes.forEach(function (sh, i) { var e = el('i', '', sh[0]); e.style.cssText = 'font-size:' + sh[1] + 'px;color:' + cols[i % 5] + ';right:' + (Math.round((i * 37) % 92)) + '%;top:' + (Math.round((i * 53) % 85) + 4) + 'vh;--d:' + (14 + (i * 3) % 12) + 's;--dx:' + ((i % 2 ? 1 : -1) * (30 + i * 6)) + 'px;--dy:' + (-30 - i * 9) + 'px;--r:' + (i * 25 - 120) + 'deg;animation-delay:-' + (i * 2) + 's'; fl.appendChild(e); });
    $('#main').insertBefore(fl, $('#view')); var wp = el('div'); wp.id = 'wipe'; document.body.appendChild(wp);
    document.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('.btn,.opt,.mi,.chip'); if (!t || reduce) return; var r = t.getBoundingClientRect(), d = Math.max(r.width, r.height), sp = el('span', 'rip'); sp.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px'; t.appendChild(sp); setTimeout(function () { sp.remove(); }, 600); });
    document.addEventListener('keydown', function (e) { if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { var o = $$('#view .opt')[+e.key - 1]; if (o && !o.disabled) o.click(); } });
    var nm = $('#inName'), cl = $('#inCls'), note = $('#resumeNote');
    if (S.name) { nm.value = S.name; cl.value = S.cls || 'ثالث/1'; note.hidden = false; note.textContent = '👋 مرحبًا بعودتك يا ' + S.name + '! تقدّمك محفوظ على هذا الجهاز (' + stationsDone() + ' من 6 محطات).'; }
    $('#startForm').onsubmit = function (e) {
      e.preventDefault(); var name = nm.value.trim(); if (!name) return;
      if (name !== S.name || cl.value !== S.cls) { var snd = S.sound; S = { name: name, cls: cl.value, xp: 0, earned: {}, done: {}, badges: {}, final: null, sound: snd, attempts: 0 }; }
      save(); sfx('win'); enter();
    };
    if (qs.get('test') === '1') { nm.value = 'اختبار'; $('#startForm').dispatchEvent(new Event('submit', { cancelable: true })); }
  }
  window.__lesson = { S: function () { return S; }, open: openStation, final: startFinal, map: showMap, F: function () { return F; }, D: D };
  init();
})();
