/* =====================================================================
   空き家の管理人 ― 画面の動き

   1. スマートフォンのメニュー
   2. 言語の切り替え（選んだ言語を覚えておく）
   3. 物件の絞り込み
   4. 写真のスライド
   5. 動画（押したときだけ読み込む）
   6. 相談フォームの送信
   7. 円とベトナムドン（最新のレートの読み込みと計算機）

   文言はこのファイルに書きません。ページから受け取った window.AKIYA.text を使います。
   ===================================================================== */
(function () {
  'use strict';

  var A = window.AKIYA || { lang: 'vi', text: {} };
  var T = A.text || {};

  /* 選んだ言語を覚えておく入れ物。
     ブラウザの設定によっては使えないので、失敗してもページは普通に動くようにしています */
  var KEY = 'akiya-lang';
  function saveLang(code) {
    try { window.localStorage.setItem(KEY, code); } catch (e) { /* 使えなくても構いません */ }
  }

  /* ------------------------------------------------------------------
     1. スマートフォンのメニュー
     ------------------------------------------------------------------ */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('gnav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------
     2. 言語の切り替え
        押した言語を覚えておき、次にトップへ来たときもその言語で開きます
     ------------------------------------------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (a) {
    a.addEventListener('click', function () { saveLang(a.getAttribute('data-lang')); });
  });
  /* いま見ている言語も覚えておきます（リンクから直接来た人のため） */
  saveLang(A.lang);

  /* ------------------------------------------------------------------
     3. 物件の絞り込み
     ------------------------------------------------------------------ */
  var grid = document.getElementById('pgrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.pcard'));
    var hits = document.getElementById('hits');
    var empty = document.getElementById('pempty');
    /* いま選んでいる条件。空文字は「すべて」 */
    var sel = { grade: '', area: '', type: '', tag: '', price: null, yield: '' };

    function match(c) {
      if (sel.grade && c.getAttribute('data-grade') !== sel.grade) return false;
      if (sel.area && c.getAttribute('data-area') !== sel.area) return false;
      if (sel.type && c.getAttribute('data-type') !== sel.type) return false;
      if (sel.tag && (',' + c.getAttribute('data-tags') + ',').indexOf(',' + sel.tag + ',') < 0) return false;
      if (sel.price) {
        /* 価格帯の区切りは、ボタンに書いてある金額（data/settings.json の priceBands）を使います */
        /* 価格を伏せている物件（価格応相談）は data-price が空です。価格帯を選んだときは出しません */
        var raw = c.getAttribute('data-price');
        if (raw === '' || raw === null) return false;
        var p = Number(raw);
        if (p < sel.price.min) return false;
        if (sel.price.max !== null && p > sel.price.max) return false;
      }
      if (sel.yield && !(Number(c.getAttribute('data-yield')) >= Number(sel.yield))) return false;
      return true;
    }
    function apply() {
      var n = 0;
      cards.forEach(function (c) {
        var ok = match(c);
        c.hidden = !ok;
        if (ok) n++;
      });
      if (hits) hits.textContent = n;
      if (empty) empty.hidden = n !== 0;
    }
    /* ボタンを選んだ状態にして、条件に反映します */
    function choose(row, b) {
      var g = row.getAttribute('data-group');
      Array.prototype.forEach.call(row.querySelectorAll('[data-v]'), function (x) {
        x.classList.remove('is-on');
        if (x.hasAttribute('aria-selected')) x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-on');
      if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', 'true');
      var v = b.getAttribute('data-v') || '';
      if (g === 'price') {
        var mx = b.getAttribute('data-max');
        sel.price = v ? { min: Number(b.getAttribute('data-min') || 0), max: mx === '' || mx === null ? null : Number(mx) } : null;
      } else {
        sel[g] = v;
      }
    }
    /* 絞り込みの行と、3つの区分のタブ */
    Array.prototype.forEach.call(document.querySelectorAll('.frow, .gtabs'), function (row) {
      row.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-v]') : null;
        if (!b || !row.contains(b)) return;
        choose(row, b);
        /* 区分を選んだら、URLの最後を #neo などにします。そのURLを送れば、同じ区分が開きます */
        if (row.getAttribute('data-group') === 'grade' && window.history && history.replaceState) {
          history.replaceState(null, '', location.pathname + location.search + (sel.grade ? '#' + sel.grade : ''));
        }
        apply();
      });
    });
    /* #neo #easy #re 付きのURLで来たら、その区分を開きます */
    var gtabs = document.querySelector('.gtabs');
    function fromHash() {
      if (!gtabs) return;
      var h = (location.hash || '').replace('#', '');
      var b = gtabs.querySelector('[data-v="' + (/^(neo|easy|re)$/.test(h) ? h : '') + '"]');
      if (b) { choose(gtabs, b); apply(); }
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* ------------------------------------------------------------------
     4. 写真のスライド
        指で横に動かすこともできます
     ------------------------------------------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('[data-slider]'), function (s) {
    var track = s.querySelector('.slider__track');
    var now = s.querySelector('[data-slider-now]');
    var items = track.children.length;
    function go(dir) {
      track.scrollBy({ left: dir * track.clientWidth, behavior: 'smooth' });
    }
    s.querySelector('.slider__btn--prev').addEventListener('click', function () { go(-1); });
    s.querySelector('.slider__btn--next').addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () {
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (now) now.textContent = Math.min(items, i + 1);
    }, { passive: true });
  });

  /* ------------------------------------------------------------------
     5. 動画
        最初から読み込むとページが重くなるので、押したときに差し替えます
     ------------------------------------------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('.vid[data-video]'), function (v) {
    v.addEventListener('click', function () {
      var id = v.getAttribute('data-video');
      var box = document.createElement('div');
      box.className = 'vid-frame';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = T.playVideo || 'video';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      box.appendChild(f);
      v.parentNode.replaceChild(box, v);
    });
  });

  /* ------------------------------------------------------------------
     6. 相談フォーム
        会社サイトと同じ受け口へ送ります。Gmail と Lark に届きます
     ------------------------------------------------------------------ */
  var form = document.getElementById('cform');
  if (form) {
    var box = document.getElementById('fMsgBox');
    var send = document.getElementById('fSend');
    var msg = document.getElementById('fMsg');

    /* 物件の詳細から来たときは、どの物件の相談かを最初から書いておきます */
    try {
      var p = new URLSearchParams(location.search).get('p');
      if (p && msg && !msg.value) msg.value = (T.propertyPrefix || 'ID') + ': ' + p + '\n\n';
    } catch (e) { /* 古いブラウザでは何もしません */ }

    function show(text, ok) {
      box.textContent = text;
      box.className = 'fmsg ' + (ok ? 'ok' : 'ng');
      box.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = String(v).trim(); });

      if (!data.name || !data.email || !data.message) { show(T.missing, false); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) { show(T.badEmail, false); return; }

      send.disabled = true;
      send.textContent = T.sending;
      box.hidden = true;

      fetch(A.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
        .then(function (d) {
          if (d && d.ok) { form.reset(); show(T.ok, true); }
          else { show(T.ng, false); }
        })
        .catch(function () { show(T.ng, false); })
        .finally(function () { send.disabled = false; send.textContent = T.send; });
    });
  }

  /* ------------------------------------------------------------------
     7. 円とベトナムドン
        ページを開いたときに最新のレート（1日1回更新の無料データ）を読み込み、
        物件の価格の下のドン表示と、計算機の両方に使います。
        読み込めないときは、data/settings.json の控えの値のまま表示します。
        読み込んだレートは6時間ブラウザに覚えておき、毎回は取りに行きません
     ------------------------------------------------------------------ */
  var FX = A.fx;
  if (FX && FX.rate) {
    var FT = T.fx || {};
    var LOC = { vi: 'vi-VN', ja: 'ja-JP', en: 'en-US' }[A.lang] || 'en-US';
    var rate = Number(FX.rate);
    var liveDate = null;              /* 最新のレートの更新日。null のあいだは控えの値 */
    var fxState = 'loading';          /* loading → live か fallback */

    var fnum = function (n, frac) {
      return Number(n).toLocaleString(LOC, { minimumFractionDigits: frac || 0, maximumFractionDigits: frac || 2 });
    };
    var tpl = function (s, o) {
      return String(s || '').replace(/\{(\w)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : ''; });
    };
    var escHtml = function (s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var fmtDate = function (d) {
      if (!d || isNaN(d.getTime())) return '';
      var o = { year: 'numeric', day: 'numeric', timeZone: 'Asia/Tokyo' };
      o.month = A.lang === 'ja' ? 'long' : (A.lang === 'en' ? 'short' : '2-digit');
      if (A.lang === 'vi') o.day = '2-digit';
      return d.toLocaleDateString(LOC, o);
    };
    var asOfDate = FX.asOf ? new Date(FX.asOf + 'T00:00:00+09:00') : null;

    /* 物件の価格の下に出す短い表示。build.js の fmtVnd と同じ書き方です */
    var vndShort = function (jpy) {
      var v = jpy * rate, pre = T.vndPrefix || '';
      if (A.lang === 'vi') return pre + ' ' + fnum(Math.round(v / 1e6)) + ' triệu đồng';
      if (A.lang === 'ja') return v >= 1e8 ? pre + fnum(Math.round(v / 1e7) / 10, 1) + '億ドン' : pre + fnum(Math.round(v / 1e4)) + '万ドン';
      return pre + ' ' + fnum(Math.round(v / 1e6)) + ' million VND';
    };
    /* 計算機の下に出す、読みやすい言い方 */
    var jpyWords = function (n) {
      if (A.lang === 'ja') return n >= 1e8 ? fnum(Math.round(n / 1e6) / 100) + '億円' : (n >= 1e4 ? fnum(Math.round(n / 1e2) / 100) + '万円' : fnum(n) + '円');
      if (A.lang === 'vi') return fnum(n) + ' yên';
      return '¥' + fnum(n);
    };
    var vndWords = function (v) {
      if (A.lang === 'ja') return v >= 1e8 ? fnum(Math.round(v / 1e6) / 100) + '億ドン' : (v >= 1e4 ? fnum(Math.round(v / 1e4)) + '万ドン' : fnum(v) + 'ドン');
      if (A.lang === 'vi') return v >= 1e9 ? fnum(Math.round(v / 1e7) / 100) + ' tỷ đồng' : (v >= 1e6 ? fnum(Math.round(v / 1e5) / 10) + ' triệu đồng' : fnum(v) + ' đồng');
      return v >= 1e9 ? fnum(Math.round(v / 1e7) / 100) + ' billion VND' : (v >= 1e6 ? fnum(Math.round(v / 1e5) / 10) + ' million VND' : fnum(v) + ' VND');
    };

    var inJ = document.getElementById('fxJpy');
    var inV = document.getElementById('fxVnd');
    var outW = document.getElementById('fxWords');
    var outR = document.getElementById('fxRate');
    var outS = document.getElementById('fxSrc');
    var lastSide = 'jpy';             /* 最後に入力したほう。レートが変わったら、こちらを基準に計算し直します */

    /* 数字以外（桁区切りの , や .）を取り除いて読みます */
    var parse = function (s) { var d = String(s || '').replace(/[^0-9]/g, ''); return d ? Number(d) : 0; };
    var fxShow = function (n) { return n ? fnum(n) : ''; };

    var calc = function (from) {
      if (!inJ || !inV) return;
      lastSide = from;
      var j, v;
      if (from === 'jpy') { j = parse(inJ.value); v = Math.round(j * rate); if (document.activeElement !== inV) inV.value = fxShow(v); }
      else { v = parse(inV.value); j = Math.round(v / rate); if (document.activeElement !== inJ) inJ.value = fxShow(j); }
      var pre = T.vndPrefix || '';
      var sep = A.lang === 'ja' ? ' ＝ ' : ' = ';
      var space = A.lang === 'ja' ? '' : ' ';
      outW.textContent = j && v ? (from === 'jpy'
        ? jpyWords(j) + sep + pre + space + vndWords(v)
        : vndWords(v) + sep + pre + space + jpyWords(j)) : '';
    };

    var refresh = function () {
      /* 物件の価格の下のドン表示 */
      Array.prototype.forEach.call(document.querySelectorAll('[data-jpy]'), function (el) {
        var n = Number(el.getAttribute('data-jpy'));
        if (n > 0) el.textContent = vndShort(n);
      });
      /* 「ドンでの金額は参考値です（日付）」の日付 */
      Array.prototype.forEach.call(document.querySelectorAll('[data-fx-asof]'), function (el) {
        el.textContent = fmtDate(liveDate || asOfDate) || FX.asOf;
      });
      if (!inJ) return;
      outR.textContent = tpl(FT.rateTpl, { r: rate.toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
      if (fxState === 'live') {
        var link = FX.providerUrl
          ? '<a href="' + escHtml(FX.providerUrl) + '" target="_blank" rel="noopener">' + escHtml(FX.provider) + '</a>'
          : escHtml(FX.provider);
        outS.innerHTML = tpl(escHtml(FT.sourceLive), { p: link, d: escHtml(fmtDate(liveDate)) });
      } else if (fxState === 'fallback') {
        outS.textContent = tpl(FT.sourceFallback, { d: fmtDate(asOfDate) || FX.asOf });
      } else {
        outS.textContent = FT.loading || '';
      }
      calc(lastSide);
    };

    if (inJ && inV) {
      inJ.value = fxShow(1000000);
      inJ.addEventListener('input', function () { calc('jpy'); });
      inV.addEventListener('input', function () { calc('vnd'); });
      /* 入力を終えたら、桁区切りを付けて見やすくします */
      inJ.addEventListener('blur', function () { inJ.value = fxShow(parse(inJ.value)); });
      inV.addEventListener('blur', function () { inV.value = fxShow(parse(inV.value)); });
      inJ.addEventListener('change', function () { inJ.value = fxShow(parse(inJ.value)); });
      inV.addEventListener('change', function () { inV.value = fxShow(parse(inV.value)); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-fx-preset]'), function (b) {
        b.addEventListener('click', function () { inJ.value = fxShow(Number(b.getAttribute('data-fx-preset'))); calc('jpy'); });
      });
    }

    var useLive = function (r, unixTime) {
      rate = r; liveDate = new Date(unixTime * 1000); fxState = 'live'; refresh();
    };
    var fallback = function () { if (fxState !== 'live') { fxState = 'fallback'; refresh(); } };

    refresh();

    var CK = 'akiya-fx', cached = null;
    try { cached = JSON.parse(window.localStorage.getItem(CK) || 'null'); } catch (e) { cached = null; }
    /* おかしな値（読み込みの失敗など）は使いません */
    var sane = function (r) { return typeof r === 'number' && r > 30 && r < 1000; };
    if (cached && sane(cached.r) && Date.now() - cached.f < 6 * 3600 * 1000) {
      useLive(cached.r, cached.t);
    } else if (FX.liveUrl && window.fetch) {
      fetch(FX.liveUrl)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var r = d && d.result === 'success' && d.rates ? Number(d.rates.VND) : 0;
          if (!sane(r)) { fallback(); return; }
          try { window.localStorage.setItem(CK, JSON.stringify({ r: r, t: d.time_last_update_unix, f: Date.now() })); } catch (e) { /* 覚えられなくても構いません */ }
          useLive(r, d.time_last_update_unix);
        })
        .catch(fallback);
    } else {
      fallback();
    }
  }
})();
