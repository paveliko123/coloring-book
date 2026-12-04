/* My Coloring Book: the engine (state, saving, screens, palette, sounds, PNG export).
   Books come from CB.books (js/books/*.js). Nothing here talks to the network. */
(function () {
  'use strict';
  var CB = window.CB || (window.CB = { books: [] });
  var NS = 'http://www.w3.org/2000/svg', PAPER = '#fffdf7', KEY = 'myColoringBook.web.v1', SKEY = 'myColoringBook.web.v1.styles';
  var $ = function (s) { return document.querySelector(s); };
  var HEX = /^#[0-9a-fA-F]{6}$/;

  /* ---------- colors: the 18 of the first version, then 18 more ---------- */
  var PALETTE = [
    ['#f6d6d6', 'blush'], ['#e8a0a0', 'rose'], ['#d9705f', 'coral'], ['#f2c38b', 'peach'], ['#f7e3a1', 'butter'], ['#e9c46a', 'honey'],
    ['#bfe3c0', 'mint'], ['#8fb996', 'sage'], ['#5f8f6e', 'fern'], ['#bfe0ee', 'sky'], ['#7fb3d5', 'blue'], ['#4f6d9a', 'deep blue'],
    ['#d7c4ec', 'lilac'], ['#a58bd1', 'lavender'], ['#c9a27e', 'tan'], ['#8a5a44', 'cocoa'], ['#ffffff', 'white'], ['#4a4a55', 'charcoal'],
    ['#e53935', 'bright red'], ['#fb8c00', 'bright orange'], ['#fdd835', 'bright yellow'], ['#43a047', 'bright green'], ['#26c6da', 'turquoise'], ['#1e88e5', 'bright blue'],
    ['#ec407a', 'hot pink'], ['#f4a6c8', 'bubblegum'], ['#ab47bc', 'magenta'], ['#7e57c2', 'violet'],
    ['#6d4c41', 'chestnut'], ['#4e342e', 'dark brown'],
    ['#fde0c5', 'light skin'], ['#e8b88f', 'medium skin'], ['#c68642', 'warm skin'], ['#8d5524', 'deep skin'],
    ['#9e9e9e', 'gray'], ['#1a1a1a', 'black']
  ];
  var COLORS = PALETTE.map(function (p) { return p[0]; });
  var FILLS = CB.fills;   /* rainbow and patterns: js/fills.js */
  var DB = CB.drawbook;   /* the drawing book: js/drawbook.js */

  /* ---------- books ---------- */
  function okPic(p) { return p && typeof p.id === 'string' && typeof p.draw === 'function'; }
  var BOOKS = [], PICS = {};
  (CB.books || []).forEach(function (b) {
    if (!b || typeof b.id !== 'string' || typeof b.name !== 'string') return;
    var nb = { id: b.id, name: b.name, color: b.color || '#9fc4a6', pics: [], bonus: null };
    (b.pics || []).forEach(function (p) {
      if (okPic(p) && !PICS[p.id]) { nb.pics.push(p); PICS[p.id] = { pic: p, book: nb }; }
    });
    if (okPic(b.bonus) && !PICS[b.bonus.id]) { nb.bonus = b.bonus; PICS[b.bonus.id] = { pic: b.bonus, book: nb }; }
    BOOKS.push(nb);
  });
  /* My Drawings (D-12): first on the shelf, open from the start, 10 pages draw-1 to draw-10, no bonus. Its pages are not
     pictures: they have no parts, and what is drawn on them lives in IndexedDB (drawbook.js). */
  var DRAWBOOK = { id: 'drawings', name: 'My Drawings', color: '#e0a07c', pics: [], bonus: null, drawing: true };
  for (var dn = 1; dn <= DB.PAGES; dn++) {
    var dp = { id: 'draw-' + dn, name: 'Drawing ' + dn, draw: function () { return []; }, isDraw: true };
    DRAWBOOK.pics.push(dp); PICS[dp.id] = { pic: dp, book: DRAWBOOK };
  }
  BOOKS.unshift(DRAWBOOK);
  var pagesOf = function (b) { return b.bonus ? b.pics.concat([b.bonus]) : b.pics; };

  var shapeCache = {};
  function shapesOf(pic) {
    if (shapeCache[pic.id]) return shapeCache[pic.id];
    var s = [];
    try { s = CB.shapes(pic); } catch (e) { s = []; }
    return (shapeCache[pic.id] = s);
  }

  /* ---------- state and saving ---------- */
  var fresh = function () { return { fills: {}, styles: {}, done: {}, seen: {}, color: '#7fb3d5', plain: null, mute: false, reset: 0 }; };
  var state = fresh();
  var pattern = null;          /* the chosen pattern name, or null; not saved (A-31) */
  var lastPlain = '#7fb3d5';   /* the last plain color, which a pattern chosen while the rainbow is on switches back to */
  var undoStacks = {};
  var touched = {};   /* pictures this session changed and has not saved yet: { all: whole picture, p: { part: true } } */
  function touch(id, i) {
    var t = touched[id] || (touched[id] = { all: false, p: {} });
    if (i === undefined) t.all = true; else t.p[i] = true;
  }
  var isObj = function (o) { return o && typeof o === 'object' && !Array.isArray(o); };
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var badKey = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
  var known = function (id) { return has(PICS, id); };

  /* turns saved text into a clean state; broken or odd values are dropped */
  function parse(raw, rawS) {
    return parseStyles(parseMain(raw, fresh()), rawS);
  }
  /* fill styles (A-33): { v, reset, styles: { pictureId: { part: code } } }. A code this version does not know is kept as
     it is; styles stamped with another erase-all stamp than the plain key's are ignored. */
  function parseStyles(out, rawS) {
    try {
      var t = JSON.parse(rawS || 'null');
      if (!isObj(t) || t.reset !== out.reset || !isObj(t.styles)) return out;
      Object.keys(t.styles).forEach(function (id) {
        if (badKey(id) || !isObj(t.styles[id])) return;
        var f = {}, n = known(id) ? shapesOf(PICS[id].pic).length : Infinity;
        Object.keys(t.styles[id]).forEach(function (i) {
          var c = t.styles[id][i];
          if (/^\d+$/.test(i) && String(Number(i)) === i && +i < n && typeof c === 'string' && c.length > 0 && c.length <= 200) f[i] = c;
        });
        out.styles[id] = f;
      });
    } catch (e) { /* unreadable styles read as none */ }
    return out;
  }
  function parseMain(raw, out) {
    var s = JSON.parse(raw || 'null');
    if (!isObj(s)) return out;
    if (isObj(s.fills)) {
      Object.keys(s.fills).forEach(function (id) {
        if (badKey(id) || !isObj(s.fills[id])) return;
        var f = {}, n = known(id) ? shapesOf(PICS[id].pic).length : Infinity;
        Object.keys(s.fills[id]).forEach(function (i) {
          var c = s.fills[id][i];
          if (/^\d+$/.test(i) && String(Number(i)) === i && +i < n && typeof c === 'string' && HEX.test(c)) f[i] = c;
        });
        out.fills[id] = f;
      });
    }
    if (isObj(s.done)) Object.keys(s.done).forEach(function (id) { if (!badKey(id) && s.done[id] === true) out.done[id] = true; });
    if (isObj(s.seen)) Object.keys(s.seen).forEach(function (id) { if (!badKey(id) && s.seen[id] === true) out.seen[id] = true; });
    if (typeof s.color === 'string' && (COLORS.indexOf(s.color) >= 0 || s.color === 'rainbow')) out.color = s.color;
    if (typeof s.plain === 'string' && COLORS.indexOf(s.plain) >= 0) out.plain = s.plain;
    if (s.mute === true) out.mute = true;
    if (typeof s.reset === 'number' && isFinite(s.reset)) out.reset = s.reset;
    return out;
  }
  function load() {
    try { state = parse(localStorage.getItem(KEY), localStorage.getItem(SKEY)); } catch (e) { state = fresh(); }
    /* the last plain color is saved with the plain key, so a rainbow chosen before a reload still goes back to it (A-31) */
    lastPlain = COLORS.indexOf(state.color) >= 0 ? state.color : (COLORS.indexOf(state.plain) >= 0 ? state.plain : '#7fb3d5');
  }
  var saveFailed = false;
  var FAIL_MSG = "Oops! This tablet can't save your colors right now.";
  /* Re-reads storage first so a second open copy of the app is not overwritten: for a picture this session changed, its
     changed parts win and the other parts come from storage; done and seen are joined; other pictures come from storage.
     whole = true (Erase all) skips the merge. A stored value that cannot be read counts as empty and is written over.
     If another copy has erased everything since this copy loaded (the reset stamp differs), this copy takes the stored
     state in instead of writing its old one. */
  function save(whole) {
    var s = state;
    try {
      var raw = localStorage.getItem(KEY), rawS = localStorage.getItem(SKEY), theirs = null;
      if (!whole) { try { theirs = parse(raw, rawS); } catch (e) { theirs = null; } }
      if (theirs && raw !== null && theirs.reset !== s.reset) { touched = {}; adopt(theirs); return true; }
      if (theirs) {
        var mine = s.fills, mineS = s.styles; s.fills = theirs.fills; s.styles = theirs.styles;
        Object.keys(touched).forEach(function (id) {
          var t = touched[id], m = mine[id] || {}, ms = mineS[id] || {};
          if (t.all) { s.fills[id] = m; s.styles[id] = ms; return; }
          var f = s.fills[id] || (s.fills[id] = {}), st = s.styles[id] || (s.styles[id] = {});
          Object.keys(t.p).forEach(function (i) {
            if (has(m, i)) f[i] = m[i]; else delete f[i];
            if (has(ms, i)) st[i] = ms[i]; else delete st[i];
          });
        });
        Object.keys(theirs.done).forEach(function (id) { s.done[id] = true; });
        Object.keys(theirs.seen).forEach(function (id) { s.seen[id] = true; });
      }
      var plain = JSON.stringify({ v: 1, fills: s.fills, done: s.done, seen: s.seen, color: s.color, plain: lastPlain, mute: s.mute, reset: s.reset });
      /* the styles key is written only once a style exists or the key does, so a copy that never styles anything leaves storage as it was */
      var withStyles = whole || rawS !== null || Object.keys(s.styles).some(function (id) { return Object.keys(s.styles[id]).length; });
      var styled = JSON.stringify({ v: 1, reset: s.reset, styles: s.styles });
      if (whole) {
        /* Erase all: the plain key with the new stamp is the erase; styles with the old stamp are ignored, so a refused styles write changes nothing */
        localStorage.setItem(KEY, plain);
        if (withStyles) { try { localStorage.setItem(SKEY, styled); } catch (e) { /* the erase has taken */ } }
      } else {
        /* three writes, so a refused one leaves the old look or the new, never paper: styles with the new codes added and the
           removed codes kept, then the plain key, then the styles with the removals (skipped when nothing was removed) */
        if (withStyles) {
          var kept = parseStyles({ reset: s.reset, styles: {} }, rawS).styles, union = {};
          Object.keys(kept).forEach(function (id) { union[id] = {}; Object.keys(kept[id]).forEach(function (i) { union[id][i] = kept[id][i]; }); });
          Object.keys(s.styles).forEach(function (id) {
            var u = union[id] || (union[id] = {});
            Object.keys(s.styles[id]).forEach(function (i) { u[i] = s.styles[id][i]; });
          });
          var widest = JSON.stringify({ v: 1, reset: s.reset, styles: union });
          localStorage.setItem(SKEY, widest);
          localStorage.setItem(KEY, plain);
          if (widest !== styled) localStorage.setItem(SKEY, styled);
        } else localStorage.setItem(KEY, plain);
      }
      touched = {};
      return true;
    } catch (e) {
      if (!saveFailed) { saveFailed = true; toast(FAIL_MSG); }
      return false;
    }
  }
  /* another open copy saved something: take it in and redraw what is on screen */
  function resync() {
    var theirs;
    try { theirs = parse(localStorage.getItem(KEY), localStorage.getItem(SKEY)); } catch (e) { return; }
    if (Object.keys(touched).length) return;   /* our own unsaved change comes first */
    adopt(theirs);
  }
  function adopt(theirs) {
    theirs.color = state.color; theirs.mute = state.mute;
    var erased = theirs.reset !== state.reset;
    if (erased) undoStacks = {};
    state = theirs;
    if (erased && drawing) DB.restamped();   /* an open drawing is reloaded from the database, where the erased records are gone */
    var on = function (id) { return $('#' + id).classList.contains('on'); };
    if (on('sShelf')) renderShelf();
    else if (on('sBook')) renderPage();
    else if (on('sMine')) renderMine();
    else if (on('sColor') && cur.pic && bigSvg) {
      bigSvg.querySelectorAll('.sh').forEach(function (el) { applyFill(bigSvg, el, cur.pic, +el.getAttribute('data-i')); });
      updBtns();
    }
  }
  var isDone = function (id) { return known(id) && state.done[id] === true; };
  /* what a part shows: a plain color (#rrggbb), a style code the app knows, or null (paper; an unknown code reads as paper) */
  function partFill(id, i) {
    var st = state.styles[id];
    if (st && has(st, i)) return FILLS.parseCode(st[i]) ? st[i] : null;
    var f = state.fills[id];
    return (f && f[i]) || null;
  }
  /* a styled part counts as colored, as a plain one does */
  var filledCount = function (id) {
    if (!known(id)) return 0;
    var n = shapesOf(PICS[id].pic).length, c = 0;
    for (var i = 0; i < n; i++) if (partFill(id, i)) c++;
    return c;
  };
  var bonusOpen = function (b) { return !!b.bonus && b.pics.length >= 9 && b.pics.every(function (p) { return isDone(p.id); }); };
  var bookDone = function (b) { return b.pics.length >= 9 && b.pics.every(function (p) { return isDone(p.id); }); };

  /* ---------- sounds (Web Audio only, no files) ---------- */
  var ac = null;
  function audio() {
    if (state.mute) return null;
    try {
      if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function tone(freq, at, dur, type, vol, slide) {
    var a = audio(); if (!a) return;
    try {
      var t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* sound is optional */ }
  }
  var sfx = {
    pop: function () { tone(520 + Math.random() * 140, 0, 0.13, 'sine', 0.14, 260); },
    rub: function () { tone(220, 0, 0.09, 'triangle', 0.08, 140); },
    chime: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.13, 0.55, 'sine', 0.11); }); },
    sparkle: function () { for (var i = 0; i < 7; i++) tone(1200 + Math.random() * 1400, i * 0.09, 0.3, 'triangle', 0.06); }
  };

  /* ---------- drawing ---------- */
  /* the visible-area box of each part, measured once per picture (A-36) */
  var boxCache = {};
  function boxesOf(pic) {
    if (boxCache[pic.id]) return boxCache[pic.id];
    return (boxCache[pic.id] = FILLS.measure(shapesOf(pic), pic.sw || 2.6));
  }
  var svgSeq = 0;
  /* shows part i of pic in svg as plain color, rainbow, pattern or paper; a rainbow or pattern gets its own
     gradient or pattern element in the svg's defs, sized to the part's visible-area box */
  function applyFill(svg, el, pic, i) {
    var v = partFill(pic.id, i), pre = svg.getAttribute('data-pre'), did = pre + i;
    var old = svg.querySelector('[id="' + did + '"]'); if (old) old.remove();
    if (v && v.charAt(0) !== '#') {
      var b = boxesOf(pic)[i], defs = svg.querySelector('defs');
      if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.insertBefore(defs, svg.firstChild); }
      var g = document.createElementNS(NS, 'g'); g.innerHTML = FILLS.svgDef(v, did, b, b.inv);
      while (g.firstChild) defs.appendChild(g.firstChild);
      el.style.fill = 'url(#' + did + ')';
    } else el.style.fill = v || PAPER;
  }
  function makeSvg(pic, big) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 400 400');
    svg.setAttribute('class', 'pic' + (big ? ' big' : ''));
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-pre', 'cbf' + (++svgSeq) + '-');
    var sw = pic.sw || 2.6;
    shapesOf(pic).forEach(function (s, i) {
      var el = document.createElementNS(NS, s.t);
      for (var k in s.a) if (s.a[k] !== undefined) el.setAttribute(k, s.a[k]);
      el.setAttribute('class', 'sh');
      el.setAttribute('data-i', i);
      el.setAttribute('stroke-width', sw);
      svg.appendChild(el);
      applyFill(svg, el, pic, i);
    });
    return svg;
  }

  /* ---------- screens, toast, confetti, confirm ---------- */
  var SCREENS = ['sShelf', 'sBook', 'sColor', 'sMine'];
  function show(name) { SCREENS.forEach(function (s) { $('#' + s).classList.toggle('on', s === name); }); }
  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var fx = $('#fx');
    for (var i = 0; i < 46; i++) {
      var c = document.createElement('span'); c.className = 'cf';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = COLORS[(i * 5) % COLORS.length];
      c.style.animationDelay = Math.random() * 0.6 + 's';
      c.style.animationDuration = 1.6 + Math.random() * 1.2 + 's';
      fx.appendChild(c);
      (function (n) { setTimeout(function () { n.remove(); }, 3600); })(c);
    }
  }
  var askResolve = null;
  function ask(text, yes, no) {
    return new Promise(function (resolve) {
      if (askResolve) askResolve(false);
      askResolve = resolve;
      $('#modalText').textContent = text;
      $('#modalYes').textContent = yes || 'Yes';
      $('#modalNo').textContent = no || 'No';
      $('#modal').classList.add('on');
      $('#modalNo').focus();
    });
  }
  function answer(v) {
    $('#modal').classList.remove('on');
    var r = askResolve; askResolve = null;
    if (r) r(v);
  }

  function paintMute() {
    document.querySelectorAll('.muteBtn').forEach(function (b) {
      b.setAttribute('aria-pressed', state.mute ? 'true' : 'false');
      b.setAttribute('aria-label', state.mute ? 'Sound is off. Tap to turn on' : 'Sound is on. Tap to turn off');
      b.innerHTML = state.mute
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
    });
  }

  /* ---------- shelf ---------- */
  var PENCIL = '<svg viewBox="0 0 400 400" aria-hidden="true"><g transform="rotate(-38 200 200)" stroke="#3a2e28" stroke-width="8" stroke-linejoin="round"><rect x="62" y="168" width="38" height="64" rx="8" fill="#e8a0a0"/><rect x="100" y="168" width="170" height="64" fill="#f2c38b"/><path d="M270 168L346 200L270 232Z" fill="#f7e3a1"/><path d="M322 189L346 200L322 211Z" fill="#3a2e28"/></g><path d="M70 330q40-36 80-6t80-6 90 4" fill="none" stroke="#7fb3d5" stroke-width="9" stroke-linecap="round"/></svg>';
  /* what a page shows: a picture's SVG, or a canvas painted from the saved drawing */
  function thumbOf(pic) {
    if (!pic.isDraw) return makeSvg(pic);
    var cv = document.createElement('canvas'); cv.className = 'pic dcv'; cv.setAttribute('aria-hidden', 'true');
    DB.paintThumb(cv, pic.id);
    return cv;
  }
  var STICKER = '<svg viewBox="0 0 48 48"><path class="sf" stroke="#3a2e28" stroke-width="2.4" stroke-linejoin="round" d="M24 3l5.2 11 12 1.6-8.8 8.3 2.2 11.9L24 29.9 13.4 35.8l2.2-11.9L6.8 15.6l12-1.6z"/></svg>';
  function renderShelf() {
    var row = $('#books'); row.innerHTML = '';
    BOOKS.forEach(function (b, bi) {
      var slot = document.createElement('div'); slot.className = 'slot';
      var btn = document.createElement('button');
      btn.className = 'book'; btn.setAttribute('data-book', b.id);
      btn.style.setProperty('--c', b.color);
      btn.style.animationDelay = bi * 70 + 'ms';
      btn.setAttribute('aria-label', b.name);
      var dots = '';
      for (var i = 0; i < Math.max(9, b.pics.length); i++) dots += '<i class="' + (b.pics[i] && isDone(b.pics[i].id) ? 'on' : '') + '"></i>';
      if (!b.drawing) dots += '<i class="sec' + (b.bonus && isDone(b.bonus.id) ? ' on' : '') + '"></i>';   /* My Drawings has no bonus page */
      btn.innerHTML = '<span class="bt"></span><span class="win' + (b.pics.length ? '' : ' empty') + '"></span><span class="prog">' + dots + '</span>';
      btn.querySelector('.bt').textContent = b.name;
      /* the cover: page 1's drawing, or a pencil picture while page 1 is blank */
      if (b.drawing) {
        var win = btn.querySelector('.win');
        if (DB.has(b.pics[0].id)) win.appendChild(thumbOf(b.pics[0])); else win.innerHTML = PENCIL;
      } else if (b.pics.length) btn.querySelector('.win').appendChild(makeSvg(b.pics[0]));
      if (bookDone(b)) {
        var gold = !!b.bonus && isDone(b.bonus.id);
        var st = document.createElement('span');
        st.className = 'sticker' + (gold ? ' gold' : '');
        st.innerHTML = STICKER;
        btn.appendChild(st);
      }
      btn.addEventListener('click', function () {
        btn.classList.add('pull'); setTimeout(function () { openBook(bi); }, 380);
      });
      slot.appendChild(btn); row.appendChild(slot);
    });
    var total = 0, done = 0;
    BOOKS.forEach(function (b) { pagesOf(b).forEach(function (p) { total++; if (isDone(p.id)) done++; }); });
    $('#count').textContent = done ? 'Finished pictures: ' + done + ' of ' + total : 'Pick any book and start coloring.';
  }

  /* ---------- open book ---------- */
  var cur = { book: 0, page: 0, pic: null, from: 'book' };
  function openBook(bi) {
    cur.book = bi; cur.page = 0;
    var b = BOOKS[bi];
    $('#open').style.setProperty('--c', b.color);
    $('#bTitle').textContent = b.name;
    renderPage();
    show('sBook');
    var o = $('#open'); o.classList.remove('opening'); void o.offsetWidth; o.classList.add('opening');
  }
  var MYSTERY = '<svg viewBox="0 0 400 400" aria-hidden="true"><rect x="22" y="22" width="356" height="356" rx="30" fill="#f6ecd8" stroke="#d8c3a0" stroke-width="6" stroke-dasharray="18 14"/><path d="M200 72 l32 64 70 10 -51 50 12 70 -63 -33 -63 33 12 -70 -51 -50 70 -10z" fill="#f7e3a1" stroke="#c9a27e" stroke-width="7" stroke-linejoin="round"/><text x="200" y="240" text-anchor="middle" font-size="96" font-weight="800" font-family="Trebuchet MS,sans-serif" fill="#b0654a">?</text></svg>';
  function sparkSvg(c) { return '<svg viewBox="0 0 20 20"><path d="M10 0Q11.5 8.5 20 10Q11.5 11.5 10 20Q8.5 11.5 0 10Q8.5 8.5 10 0Z" fill="' + c + '"/></svg>'; }
  function reveal(th) {
    th.classList.remove('reveal'); void th.offsetWidth; th.classList.add('reveal');
    sfx.sparkle();
    var host = $('#pR'), cols = ['#f2c38b', '#fff3b0', '#e8a0a0', '#bfe0ee', '#d7c4ec'];
    for (var i = 0; i < 28; i++) {
      var s = document.createElement('span'); s.className = 'spk';
      var sz = 10 + Math.random() * 24;
      s.style.cssText = 'left:' + (4 + Math.random() * 88) + '%;top:' + (4 + Math.random() * 88) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + Math.random().toFixed(2) + 's';
      s.innerHTML = sparkSvg(cols[i % cols.length]);
      host.appendChild(s);
      (function (n) { setTimeout(function () { n.remove(); }, 2800); })(s);
    }
  }
  function renderPage(dir) {
    var b = BOOKS[cur.book], pg = pagesOf(b), n = pg.length, pic = pg[cur.page];
    var th = $('#thumb'); th.innerHTML = ''; th.classList.remove('reveal');
    var st = $('#pStat');
    if (!pic) {
      $('#pNum').textContent = ''; $('#pName').textContent = 'Coming soon';
      st.className = 'stat'; st.textContent = 'No pictures here yet';
      $('#colorIt').disabled = true; $('#pDots').innerHTML = '';
      $('#prev').disabled = true; $('#next').disabled = true; th.classList.add('hid'); th.innerHTML = MYSTERY;
      th.setAttribute('aria-label', 'No picture yet');
      return;
    }
    var isBonus = b.bonus === pic, hidden = isBonus && !bonusOpen(b);
    $('#pNum').textContent = isBonus ? 'Secret page' : 'Page ' + (cur.page + 1) + ' of ' + b.pics.length;
    $('#pName').textContent = hidden ? 'Secret picture' : pic.name;
    var filled = pic.isDraw ? (DB.has(pic.id) ? 1 : 0) : filledCount(pic.id);
    st.className = 'stat' + (isDone(pic.id) ? ' ok' : '') + (hidden ? ' sec' : '');
    st.textContent = hidden ? 'Finish all ' + Math.max(9, b.pics.length) + ' pictures to see it'
      : isDone(pic.id) ? '✓ Finished' : filled ? (pic.isDraw ? 'Drawn a bit' : 'Colored a bit') : isBonus ? '✨ You found it!' : 'Blank page';
    $('#colorIt').disabled = hidden;
    $('#colorTxt').textContent = b.drawing ? 'Draw on this page' : 'Color this page';
    $('#pDots').innerHTML = pg.map(function (p, i) { return '<i class="' + (i === cur.page ? 'on' : '') + (p === b.bonus ? ' sec' : '') + '"></i>'; }).join('');
    th.classList.toggle('hid', hidden);
    if (hidden) th.innerHTML = MYSTERY; else th.appendChild(thumbOf(pic));
    th.setAttribute('aria-label', hidden ? 'Secret picture, still hidden' : b.drawing ? 'Draw on this page' : 'Color this picture');
    $('#prev').disabled = cur.page === 0;
    $('#next').disabled = cur.page === n - 1;
    if (dir) {
      var pr = $('#pR'), pl = $('#pL');
      [pr, pl].forEach(function (e) { e.classList.remove('turnN', 'turnP', 'fadeIn'); }); void pr.offsetWidth;
      pr.classList.add(dir > 0 ? 'turnN' : 'turnP'); pl.classList.add('fadeIn');
    }
    if (isBonus && !hidden && !state.seen[pic.id]) { state.seen[pic.id] = true; save(); reveal(th); }
  }
  function flip(d) {
    var n = pagesOf(BOOKS[cur.book]).length, p = cur.page + d;
    if (p < 0 || p >= n) return;
    cur.page = p; renderPage(d);
  }

  /* ---------- coloring ---------- */
  var bigSvg = null, tool = 'paint';
  var drawing = false;   /* the coloring screen is showing a drawing page (a canvas, not a picture) */
  /* the screen as a drawing page needs it, or as a picture does: tool row on or off, colors back in place of the sticker tray, no eraser swatch on drawings */
  function drawMode(on) {
    drawing = on;
    $('#sColor').classList.toggle('draw', on);
    $('#sw .eraser').hidden = on;
    paintNow();
    if (!on) { $('#sw').hidden = false; $('#pat').hidden = false; $('#tray').hidden = true; $('#sizes').hidden = true; }
  }
  function openDraw(pic, bi, page, from) {
    cur.book = bi; cur.page = page; cur.pic = pic; cur.from = from || 'book';
    $('#cTitle').textContent = pic.name;
    $('#backTxt').textContent = cur.from === 'mine' ? 'Back' : 'Book';
    bigSvg = null; drawMode(true);
    var sh = $('#sheet'); sh.style.animation = 'none'; void sh.offsetWidth; sh.style.animation = '';
    setTool('paint');
    show('sColor'); fitPalette();
    DB.open(pic);
    updBtns();
  }
  function openColor(pic, bi, page, from) {
    if (!pic) return;
    if (pic.isDraw) { openDraw(pic, bi, page, from); return; }
    var b = BOOKS[bi];
    if (b.bonus === pic && !bonusOpen(b) && !isDone(pic.id)) { toast('Finish all pictures in this book to see the secret'); return; }
    cur.book = bi; cur.page = page; cur.pic = pic; cur.from = from || 'book';
    $('#cTitle').textContent = pic.name;
    $('#backTxt').textContent = cur.from === 'mine' ? 'Back' : 'Book';
    drawMode(false);
    var sh = $('#sheet'); sh.innerHTML = '';
    bigSvg = makeSvg(pic, true);
    bigSvg.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('.sh') : null;
      if (el) fillShape(+el.getAttribute('data-i'), el);
    });
    sh.appendChild(bigSvg);
    sh.style.animation = 'none'; void sh.offsetWidth; sh.style.animation = '';
    setTool('paint');
    updBtns();
    show('sColor'); fitPalette();
  }
  function popEl(el) { el.classList.remove('pop'); void el.getBoundingClientRect(); el.classList.add('pop'); }
  /* what a tap with the current tool sets on a part: c = plain color, s = style code (never both) */
  function wanted() {
    if (tool === 'erase') return { c: null, s: null };
    if (state.color === 'rainbow') return { c: null, s: 'rainbow' };
    if (pattern) return { c: null, s: 'p:' + pattern + ':' + state.color };
    return { c: state.color, s: null };
  }
  function setPart(id, i, c, s) {
    var f = state.fills[id] || (state.fills[id] = {}), st = state.styles[id] || (state.styles[id] = {});
    if (c) f[i] = c; else delete f[i];
    if (s) st[i] = s; else delete st[i];
  }
  function fillShape(i, el) {
    var id = cur.pic.id;
    var f = state.fills[id] || (state.fills[id] = {}), st = state.styles[id] || (state.styles[id] = {});
    var prev = { i: i, c: f[i] || null, s: has(st, i) ? st[i] : null }, w = wanted();
    if (tool === 'erase' ? (prev.c === null && prev.s === null) : (prev.c === w.c && prev.s === w.s)) return;
    touch(id, i);
    (undoStacks[id] || (undoStacks[id] = [])).push(prev);
    setPart(id, i, w.c, w.s);
    applyFill(bigSvg, el, cur.pic, i); popEl(el);
    if (tool === 'erase') sfx.rub(); else sfx.pop();
    save(); updBtns();
  }
  function doUndo() {
    if (drawing) { DB.undo(); updBtns(); return; }
    if (!cur.pic || !bigSvg) return;
    var id = cur.pic.id, st = undoStacks[id];
    if (!st || !st.length) return;
    var u = st.pop();
    touch(id, u.i);
    setPart(id, u.i, u.c, u.s);
    var el = bigSvg.querySelector('[data-i="' + u.i + '"]');
    if (el) { applyFill(bigSvg, el, cur.pic, u.i); popEl(el); }
    save(); updBtns();
  }
  /* Done on a drawing: any line, sticker or fill counts (A-32); the finished mark is written only after the page's images are saved (A-34) */
  async function doDrawDone() {
    var pic = cur.pic, id = pic.id, b = BOOKS[cur.book];
    if (isDone(id) || !DB.hasContent(true)) return;
    var wasBook = bookDone(b), ok = await DB.flush();
    if (!drawing || cur.pic !== pic) return;
    if (!ok) { if (!DB.savedOk()) toast(FAIL_MSG); updBtns(); return; }
    state.done[id] = true;
    var saved = save(); updBtns();
    if (!saved) { delete state.done[id]; updBtns(); toast(FAIL_MSG); return; }
    if (!isDone(id)) return;   /* another copy had erased everything: this copy took that in */
    confetti(); sfx.chime();
    toast(!wasBook && bookDone(b) ? 'Book finished! Beautiful!' : 'Drawing finished. Lovely work!');
  }
  function doDone() {
    if (drawing) { doDrawDone(); return; }
    var pic = cur.pic, id = pic.id, b = BOOKS[cur.book];
    if (isDone(id) || !filledCount(id)) return;
    var wasBonus = bonusOpen(b), wasBook = bookDone(b);
    state.done[id] = true;
    var saved = save(); updBtns();
    if (!saved) { toast(FAIL_MSG); return; }
    if (!isDone(id)) return;   /* another copy had erased everything: this copy took that in */
    confetti(); sfx.chime();
    if (b.bonus === pic) toast('Secret picture finished. Beautiful!');
    else if (!wasBook && bookDone(b)) toast(b.bonus && !wasBonus ? 'Book finished! A secret picture appeared at the end.' : 'Book finished! Beautiful!');
    else toast('Picture finished. Lovely work!');
  }
  async function doStartOver() {
    if (drawing) {   /* asks first; a finished drawing stays finished (A-8) */
      if (!DB.hasContent(true)) return;
      var go = await ask('Start this drawing over? Everything on this page will be cleared.', 'Yes, start over', 'No, keep it');
      if (!go || !drawing) return;
      await DB.startOver(); updBtns();
      return;
    }
    if (!cur.pic || !filledCount(cur.pic.id)) return;
    var yes = await ask('Start this picture over? All its colors will be cleared.', 'Yes, start over', 'No, keep it');
    if (!yes) return;
    var id = cur.pic.id;
    state.fills[id] = {}; state.styles[id] = {}; undoStacks[id] = []; touch(id);
    if (bigSvg) bigSvg.querySelectorAll('.sh').forEach(function (el) { applyFill(bigSvg, el, cur.pic, +el.getAttribute('data-i')); });
    save(); updBtns();
  }
  function updBtns() {
    if (drawing) {
      var has = DB.hasContent(), dfin = isDone(cur.pic.id), dd = $('#done');
      $('#undo').disabled = !DB.canUndo();
      $('#startOver').disabled = !has;
      dd.disabled = dfin || !has;
      dd.classList.toggle('finished', dfin); dd.classList.toggle('main', !dfin);
      $('#doneTxt').textContent = dfin ? 'Finished' : 'Done';
      return;
    }
    var id = cur.pic.id, st = undoStacks[id];
    $('#undo').disabled = !st || !st.length;
    $('#startOver').disabled = !filledCount(id);
    var d = $('#done'), fin = isDone(id);
    d.disabled = fin || !filledCount(id);
    d.classList.toggle('finished', fin); d.classList.toggle('main', !fin);
    $('#doneTxt').textContent = fin ? 'Finished' : 'Done';
  }

  /* ---------- save picture as PNG (drawn here, nothing is sent anywhere) ---------- */
  /* the picture as a 1200 by 1200 SVG text: plain colors, rainbows and patterns as they look on screen */
  function exportSvg(pic) {
    var sw = pic.sw || 2.6, body = '', defs = '';
    shapesOf(pic).forEach(function (s, i) {
      var at = '', v = partFill(pic.id, i), fill = v || PAPER;
      for (var k in s.a) if (s.a[k] !== undefined) at += ' ' + k + '="' + String(s.a[k]).replace(/"/g, '') + '"';
      if (v && v.charAt(0) !== '#') { var b = boxesOf(pic)[i]; defs += FILLS.svgDef(v, 'e' + i, b, b.inv); fill = 'url(#e' + i + ')'; }
      body += '<' + s.t + at + ' fill="' + fill + '" stroke="#3a2e28" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"/>';
    });
    return '<svg xmlns="' + NS + '" width="1200" height="1200" viewBox="0 0 400 400"><defs>' + defs + '</defs><rect width="400" height="400" fill="' + PAPER + '"/>' + body + '</svg>';
  }
  CB.app = {   /* for the checks */
    exportSvg: function (id) { return known(id) ? exportSvg(PICS[id].pic) : ''; },
    books: function () { return BOOKS.map(function (b) { return { id: b.id, name: b.name, pics: b.pics.map(function (p) { return p.id; }), bonus: b.bonus ? b.bonus.id : null }; }); }
  };
  function savePng() {
    var pic = cur.pic; if (!pic) return;
    if (drawing) {   /* paper, color, then lines and stickers, from the page's two layers */
      DB.png().then(function (blob) {
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = pic.name.replace(/[^A-Za-z0-9 _-]/g, '') + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('Picture saved');
      }, function () { toast('Could not save the picture'); });
      return;
    }
    var svg = exportSvg(pic);
    var img = new Image();
    img.onload = function () {
      try {
        var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 1200;
        var cx = cv.getContext('2d'); cx.fillStyle = PAPER; cx.fillRect(0, 0, 1200, 1200); cx.drawImage(img, 0, 0, 1200, 1200);
        cv.toBlob(function (blob) {
          if (!blob) { toast('Could not save the picture'); return; }
          var url = URL.createObjectURL(blob), a = document.createElement('a');
          a.href = url; a.download = pic.name.replace(/[^A-Za-z0-9 _-]/g, '') + '.png';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          toast('Picture saved');
        }, 'image/png');
      } catch (e) { toast('Could not save the picture'); }
    };
    img.onerror = function () { toast('Could not save the picture'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ---------- palette ---------- */
  function setTool(t) {
    tool = t;
    var sel = t === 'erase' ? 'eraser' : state.color;
    document.querySelectorAll('#sw .swatch').forEach(function (s) { s.classList.toggle('sel', s.getAttribute('data-c') === sel); });
    document.querySelectorAll('#pat .swatch').forEach(function (s) { s.classList.toggle('sel', (s.getAttribute('data-p') || null) === pattern); });
    paintNow();
  }
  function paintNow() {
    var n = $('#nowSw'), plain = state.color === 'rainbow' ? lastPlain : state.color;
    /* the Plain button is a solid sample of the color a plain tap would use */
    var pb = document.querySelector('#pat .pbtn[data-p=""] i');
    if (pb) pb.innerHTML = FILLS.iconSvg('', plain);
    n.innerHTML = '';
    /* on a drawing page the display shows what the next tap applies: stickers and the eraser show no color, the pencil a plain sample, the bucket the pattern */
    var dt = drawing ? DB.tool() : null;
    n.parentNode.style.visibility = dt === 'sticker' || dt === 'eraser' ? 'hidden' : '';
    if (tool === 'erase') { n.style.background = PAPER; $('#nowLbl').textContent = 'Eraser'; return; }
    $('#nowLbl').textContent = 'Your color';
    n.style.background = state.color === 'rainbow' ? 'conic-gradient(#e84a4a,#f59a3c,#f6d84a,#6fc46f,#4aa3e0,#6c6ccf,#a96bd1,#e84a4a)' : state.color;
    /* a chosen pattern shows in the display as it will paint */
    if (pattern && state.color !== 'rainbow' && (!drawing || dt === 'bucket')) n.innerHTML = FILLS.iconSvg(pattern, state.color);
  }
  function renderPalette() {
    var w = $('#sw'); w.innerHTML = '';
    function add(key, label, cls, bg, onTap) {
      var b = document.createElement('button');
      b.className = 'swatch' + (cls ? ' ' + cls : '');
      b.setAttribute('data-c', key); b.setAttribute('aria-label', label);
      var i = document.createElement('i'); if (bg) i.style.background = bg; b.appendChild(i);
      b.addEventListener('click', onTap);
      w.appendChild(b);
    }
    PALETTE.forEach(function (p) {
      add(p[0], p[1], '', p[0], function () { state.color = lastPlain = p[0]; save(); setTool('paint'); if (drawing) DB.picked('color'); });
    });
    /* the rainbow clears a chosen pattern (A-29) */
    add('rainbow', 'rainbow', 'rainbow', '', function () { state.color = 'rainbow'; pattern = null; save(); setTool('paint'); if (drawing) DB.picked('color'); });
    add('eraser', 'eraser', 'eraser', '', function () { setTool('erase'); });
    /* the pattern row under the colors (D-13): plain, then the six patterns; a pattern stays chosen until plain (A-29) */
    var pr = $('#pat'); pr.innerHTML = '';
    [''].concat(FILLS.PATTERNS).forEach(function (name) {
      var b = document.createElement('button');
      b.className = 'swatch pbtn'; b.setAttribute('data-p', name);
      b.setAttribute('aria-label', name ? name + ' pattern' : 'plain, no pattern');
      var i = document.createElement('i'); i.innerHTML = FILLS.iconSvg(name); b.appendChild(i);
      b.addEventListener('click', function () {
        pattern = name || null;
        /* a pattern chosen while the rainbow is on switches back to the last plain color (A-31) */
        if (pattern && state.color === 'rainbow') { state.color = lastPlain; save(); }
        setTool('paint');
        if (drawing && pattern) DB.picked('pattern');
      });
      pr.appendChild(b);
    });
    setTool('paint');
  }


  /* ---------- palette fit: all 38 swatches and the pattern row visible, never scrolling ---------- */
  var SHORT = window.matchMedia('(orientation:landscape) and (max-height:500px) and (min-width:640px)');   /* a phone on its side */
  var NARROW = window.matchMedia('(max-width:760px) and (not ((orientation:landscape) and (max-height:500px) and (min-width:640px))),(orientation:portrait) and (max-width:1100px)');
  function fitPalette() {
    var cm = document.querySelector('.cmain'), pal = document.querySelector('.palette'), sw = $('#sw');
    if (!cm || !pal || !sw || !cm.clientWidth) return;
    var N = sw.children.length || 38, narrow = NARROW.matches, best = null;
    var short = SHORT.matches, Wc = cm.clientWidth, Hc = cm.clientHeight, padX = narrow ? 16 : 20, padY = short ? 12 : 16;
    var Hp = 0, other = 0;
    if (narrow) { other = $('.cbar').offsetHeight + $('.acts').offsetHeight + 30; }
    else {
      var now = $('.now'); Hp = pal.clientHeight - padY - (now.offsetHeight ? now.offsetHeight + 6 : 0);
    }
    /* at very short heights (no layout leaves the picture at 55% of the height) the picture floor gives way so the palette fits */
    [0.55, 0].some(function (floor) {
      for (var c = 4; c <= 14; c++) {
        var r = Math.ceil(N / c);
        for (var s = 48; s >= 36; s--) {
          var g = s >= 48 ? 8 : Math.max(4, Math.min(8, Math.round(s / 6)));
          /* the pattern row (7 buttons the size of a swatch) sits under the grid; a drawing page adds the tool row (5 buttons) above it.
             The sticker tray (20 stickers in the same columns) and its size row (3) take the place of the grid and the pattern row, so they never need more */
          var gw = Math.max(c * s + (c - 1) * g, 7 * s + 6 * g), gh = r * s + (r - 1) * g + 6 + s + (drawing ? 6 + s : 0), sheet, ok;
          if (narrow) { ok = gw <= Wc - padX; sheet = Math.min(Wc, Hc - other - gh - padY); }
          else {
            var side = Math.max(340, gw + padX);
            ok = gh <= Hp; sheet = Math.min(Hc, Wc - (short ? 12 : 16) - side);
            if (short && sheet < Hc * floor) ok = false;   /* keep the picture a fair size */
          }
          if (!ok) continue;
          var score = sheet + (s >= 44 ? 6 * (s - 44) : -(narrow ? 15 : drawing ? 120 : 60) * (44 - s)) + (narrow ? c * 0.01 : -c * 0.01);
          if (!best || score > best.score) best = { score: score, c: c, s: s, g: g, gw: gw };
        }
      }
      return !!best;
    });
    if (!best) best = { c: 7, s: 36, g: 4, gw: 7 * 36 + 24 };
    pal.style.setProperty('--cols', best.c); pal.style.setProperty('--sz', best.s + 'px'); pal.style.setProperty('--gap', best.g + 'px');
    $('#sColor .side').style.setProperty('--sideW', Math.max(340, best.gw + padX) + 'px');
  }
  window.addEventListener('resize', fitPalette);
  if (window.ResizeObserver) { try { new ResizeObserver(fitPalette).observe(document.querySelector('.cmain')); } catch (e) { /* optional */ } }

  /* ---------- my pictures ---------- */
  function renderMine() {
    var wall = $('#wall'); wall.innerHTML = '';
    var n = 0;
    /* the colored pictures first, then the finished drawings (A-25) */
    BOOKS.filter(function (b) { return !b.drawing; }).concat(BOOKS.filter(function (b) { return b.drawing; })).forEach(function (b) {
      var bi = BOOKS.indexOf(b);
      pagesOf(b).forEach(function (pic, pi) {
        if (!isDone(pic.id)) return;
        n++;
        var it = document.createElement('button'); it.className = 'wallItem'; it.setAttribute('data-pic', pic.id);
        it.innerHTML = '<span class="pw"></span><span class="nm"></span><small></small>';
        it.querySelector('.pw').appendChild(thumbOf(pic));
        it.querySelector('.nm').textContent = pic.name;
        it.querySelector('small').textContent = b.name;
        it.addEventListener('click', function () { openColor(pic, bi, pi, 'mine'); });
        wall.appendChild(it);
      });
    });
    if (!n) { var e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Finish a picture and it will hang here.'; wall.appendChild(e); }
  }
  function goShelf() { renderShelf(); show('sShelf'); }
  function goMine() { renderMine(); show('sMine'); }
  function backFromColor() {
    if (drawing) { DB.close(); drawMode(false); }   /* the page is saved at once; thumbnails wait for that save */
    if (cur.from === 'mine') goMine(); else { renderPage(); show('sBook'); }
  }

  /* ---------- grown-ups: press and hold 3 seconds ---------- */
  function wireGrown() {
    var b = $('#grown'), t = null;
    function stop() { clearTimeout(t); t = null; b.classList.remove('hold'); }
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault(); stop();
      void b.offsetWidth; b.classList.add('hold');
      t = setTimeout(async function () {
        stop();
        var yes = await ask('Erase ALL pictures, drawings and colors? This cannot be undone.', 'Yes, erase everything', 'No, keep it');
        if (!yes) return;
        var old = { fills: state.fills, styles: state.styles, done: state.done, seen: state.seen, reset: state.reset };
        state.fills = {}; state.styles = {}; state.done = {}; state.seen = {}; touched = {};
        state.reset = Math.max(Date.now(), state.reset + 1);
        var saved = save(true);
        /* a refused erase changes nothing: what is on the screen stays what is stored */
        if (saved) { undoStacks = {}; DB.eraseAll(); }   /* the drawings go too; a record the delete misses is stamped before this erase and ignored */
        else { state.fills = old.fills; state.styles = old.styles; state.done = old.done; state.seen = old.seen; state.reset = old.reset; }
        renderShelf();
        toast(saved ? 'All progress erased' : FAIL_MSG);
      }, 3000);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () {
      if (t) { stop(); toast('Grown-ups: press and hold for 3 seconds'); }
    }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }


  /* ---------- install and full screen (shelf, grown-ups corner) ---------- */
  function wireInstall() {
    var runningInstalled = false;
    try { runningInstalled = window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; } catch (e) { /* optional */ }
    var ib = $('#installBtn'), fb = $('#fsBtn'), deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (!runningInstalled) ib.hidden = false;
    });
    window.addEventListener('appinstalled', function () { deferred = null; ib.hidden = true; });
    ib.addEventListener('click', function () {
      if (!deferred) return;
      var d = deferred;
      /* Chrome allows one prompt per event: hide the button until a fresh beforeinstallprompt arrives */
      deferred = null; ib.hidden = true;
      try { d.prompt(); } catch (e) { /* optional */ }
    });
    var ENTER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M4 4l6 6M20 9V4h-5M20 4l-6 6M4 15v5h5M4 20l6-6M20 15v5h-5M20 20l-6-6"/></svg>';
    var LEAVE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4v6H4M10 10L4 4M14 4v6h6M14 10l6-6M10 20v-6H4M10 14l-6 6M14 20v-6h6M14 14l6 6"/></svg>';
    var root = document.documentElement;
    if (runningInstalled || !document.fullscreenEnabled || !root.requestFullscreen) { fb.hidden = true; return; }
    function paintFs() {
      var on = !!document.fullscreenElement;
      fb.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen');
      fb.setAttribute('aria-pressed', on ? 'true' : 'false');
      fb.innerHTML = on ? LEAVE : ENTER;
    }
    fb.addEventListener('click', function () {
      try {
        var p = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      } catch (e) { /* optional */ }
    });
    document.addEventListener('fullscreenchange', paintFs);
    paintFs(); fb.hidden = false;
  }

  /* ---------- wiring ---------- */
  function wire() {
    $('#toShelf').addEventListener('click', goShelf);
    $('#toMine').addEventListener('click', goMine);
    $('#mineBack').addEventListener('click', goShelf);
    $('#toBook').addEventListener('click', backFromColor);
    $('#prev').addEventListener('click', function () { flip(-1); });
    $('#next').addEventListener('click', function () { flip(1); });
    function colorPage() {
      var b = BOOKS[cur.book], pic = b && pagesOf(b)[cur.page];
      if (!pic) return;
      if (b.bonus === pic && !bonusOpen(b)) { toast('Finish all pictures in this book to see the secret'); return; }
      openColor(pic, cur.book, cur.page, 'book');
    }
    $('#colorIt').addEventListener('click', colorPage);
    var swiped = false, sx = null;
    $('#thumb').addEventListener('click', function () { if (swiped) { swiped = false; return; } colorPage(); });
    var o = $('#open');
    o.addEventListener('pointerdown', function (e) { sx = e.clientX; swiped = false; });
    o.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { swiped = true; flip(dx < 0 ? 1 : -1); setTimeout(function () { swiped = false; }, 50); }
    });
    $('#undo').addEventListener('click', doUndo);
    $('#done').addEventListener('click', doDone);
    $('#startOver').addEventListener('click', doStartOver);
    $('#savePic').addEventListener('click', savePng);
    $('#modalYes').addEventListener('click', function () { answer(true); });
    $('#modalNo').addEventListener('click', function () { answer(false); });
    document.querySelectorAll('.muteBtn').forEach(function (b) {
      b.addEventListener('click', function () { state.mute = !state.mute; save(); paintMute(); if (!state.mute) sfx.pop(); });
    });
    wireGrown();
    wireInstall();
    document.addEventListener('keydown', function (e) {
      if ($('#modal').classList.contains('on')) { if (e.key === 'Escape') answer(false); return; }
      var onB = $('#sBook').classList.contains('on'), onC = $('#sColor').classList.contains('on'), onM = $('#sMine').classList.contains('on');
      if (onB) {
        if (e.key === 'ArrowRight') flip(1); else if (e.key === 'ArrowLeft') flip(-1); else if (e.key === 'Escape') goShelf();
      } else if (onC) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
        else if (e.key === 'Escape') backFromColor();
      } else if (onM && e.key === 'Escape') goShelf();
    });
  }

  try {
    load(); renderPalette(); paintMute(); wire(); renderShelf();
    /* the drawing book gets what it needs from here; the shelf and open book redraw once its saved pages are known */
    DB.init({
      style: function () { return { color: state.color === 'rainbow' ? lastPlain : state.color, rainbow: state.color === 'rainbow', pattern: pattern }; },
      stamp: function () { return state.reset; },
      latest: function () {
        try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (isObj(s) && typeof s.reset === 'number' && isFinite(s.reset)) return Math.max(s.reset, state.reset); } catch (e) { /* unreadable */ }
        return state.reset;
      },
      fail: function () { if (!saveFailed) { saveFailed = true; toast(FAIL_MSG); } },
      toast: toast,
      changed: function () { if (drawing && cur.pic) updBtns(); },
      resync: resync,
      toolChanged: function () { if (drawing) paintNow(); },
      indexed: function () { var on = function (id) { return $('#' + id).classList.contains('on'); }; if (on('sShelf')) renderShelf(); else if (on('sBook')) renderPage(); else if (on('sMine')) renderMine(); }
    });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) { /* optional */ }
    /* a second open copy of the app saved something: pick it up */
    window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === SKEY || e.key === null) resync(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) resync(); });
  } catch (err) {
    try { state.fills = {}; state.styles = {}; state.done = {}; renderShelf(); } catch (e2) { /* nothing more to do */ }
    toast('Something went wrong, so the book started fresh.');
  }

  /* offline: the service worker keeps every site file */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    /* A-41: an update took over; this page saves what is unsaved, then reloads itself once (the worker no longer navigates pages) */
    var reloading = false;
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (reloading || !e.data || e.data.type !== 'cb-update') return;
      reloading = true;
      var go = function () { location.reload(); };
      if (!drawing) { go(); return; }
      var t = setTimeout(go, 5000);   /* a save that hangs must not keep the old copy open */
      Promise.resolve(DB.settle()).then(function () { clearTimeout(t); go(); }, function () { clearTimeout(t); go(); });
    });
  }
})();
