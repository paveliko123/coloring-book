/* The drawing book (ST-8 S-3): two 1200 by 1200 canvas layers (color under, lines and stickers on top) with a pencil, a paint
   bucket, stickers and an eraser; Undo, Start over, Save picture; and saving each page in IndexedDB. The screen around it
   (buttons, palette, shelf, wall) is in app.js, which hands this file a `host`. Nothing here talks to the network.

   CB.drawbook = { PAGES, init(host), has(id), open(pic), close(), flush(), tool(t), picked(kind), restamped(), settle(), undo(), canUndo(), hasContent(force),
                   startOver(), png(), paintThumb(canvas, id), eraseAll(), refresh() }
   host = { style() -> { color, rainbow, pattern }, stamp() -> this copy's erase-all stamp, latest() -> the newest stamp stored,
            fail() -> "Oops!" once per visit, toast(msg), changed() -> buttons and statuses, toolChanged() -> the tool changed, resync() -> take in the stored state, indexed() -> the page list changed }

   A saved page (A-34): database myColoringBook.draw.v1, store pages, key draw-n, one record { id, t, reset, blank, lines, color }
   (both layers as PNG blobs), written in one transaction that also compares the stored copy (newer copy: not overwritten;
   stamped before the latest erase-all: dropped). */
(function () {
  'use strict';
  var CB = window.CB = window.CB || {};
  var W = 1200, N = W * W, PAGES = 10, PAPER = '#fffdf7';
  var THIN = 18, THICK = 48, ERASER = 48, MAXSTEPS = 40, KEEPSTEPS = 20, BUDGET = 24e6, SAVE_MS = 1000, THUMB = 480, TAP = 12;
  var DBNAME = 'myColoringBook.draw.v1', STORE = 'pages';
  var host = null, S = null;            /* S: the open page's session */
  var idx = {};                         /* page id -> true when the page has a drawing, from the saved records */
  var mem = {};                         /* pages kept in memory only, when IndexedDB can't open (A-40) */
  var unavailable = false, warned = false, dbp = null;
  var tool = 'thin', lastPencil = 'thin', stickerNo = 0, sizeNo = 1;
  var inflight = [];                    /* promises of saves under way, so thumbnails and reopening wait for them */
  var alpha = null, timingEl = null;
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- IndexedDB ---------- */
  function openDb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      try {
        var rq = indexedDB.open(DBNAME, 1);
        rq.onupgradeneeded = function () { if (!rq.result.objectStoreNames.contains(STORE)) rq.result.createObjectStore(STORE); };
        rq.onsuccess = function () { var db = rq.result; db.onversionchange = function () { db.close(); dbp = null; }; res(db); };
        rq.onerror = function () { rej(rq.error || new Error('open failed')); };
        rq.onblocked = function () { rej(new Error('open blocked')); };
      } catch (e) { rej(e); }
    });
    dbp.catch(function () { dbp = null; });
    return dbp;
  }
  function reqP(rq) { return new Promise(function (res, rej) { rq.onsuccess = function () { res(rq.result); }; rq.onerror = function () { rej(rq.error); }; }); }
  function getRec(id) { return openDb().then(function (db) { return reqP(db.transaction(STORE, 'readonly').objectStore(STORE).get(id)); }); }
  function getAll() { return openDb().then(function (db) { return reqP(db.transaction(STORE, 'readonly').objectStore(STORE).getAll()); }); }
  /* a record is usable when its numbers are sane and it is not stamped before the latest erase-all */
  function okRec(r, latest) {
    return !!r && typeof r === 'object' && typeof r.t === 'number' && isFinite(r.t) && typeof r.reset === 'number' && r.reset >= latest;
  }
  var hasImages = function (r) { return !r.blank && r.lines instanceof Blob && r.color instanceof Blob; };
  /* one transaction: compare with what is stored, then write. Resolves 'saved', 'newer' (another copy saved a newer page since this one loaded)
     or 'stale' (this copy's erase-all stamp is older than the latest). */
  function putRec(id, rec, loadedT) {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        var out = 'saved', tx;
        try {
          tx = db.transaction(STORE, 'readwrite');
          var st = tx.objectStore(STORE), g = st.get(id);
          g.onsuccess = function () {
            try {
              var ex = g.result, latest = host.latest();
              if (rec.reset < latest) { out = 'stale'; return; }
              if (okRec(ex, latest) && ex.t > loadedT) { out = 'newer'; return; }
              st.put(rec, id);
            } catch (e) { try { tx.abort(); } catch (e2) { /* already finished */ } }   /* a refused write: the abort handler below reports it */
          };
          tx.oncomplete = function () { res(out); };
          tx.onerror = tx.onabort = function () { rej(tx.error || new Error('write failed')); };
        } catch (e) { rej(e); }
      });
    });
  }

  /* ---------- the page index ---------- */
  function refresh() {
    if (unavailable) return Promise.resolve();
    return getAll().then(function (all) {
      var latest = host.latest(), n = {};
      (all || []).forEach(function (r) { if (okRec(r, latest) && typeof r.id === 'string' && hasImages(r)) n[r.id] = true; });
      idx = n; host.indexed();
    }).catch(function () { /* unreadable: the pages read as blank */ });
  }
  /* the app is hidden or the page goes away: keep the line under the finger, then save */
  function leaving() { if (S) { endStroke(S, true); flush(S); } }
  function init(h) {
    host = h;
    mountTools();
    if (/[?&]timing(&|$|=)/.test(location.search)) {
      timingEl = document.createElement('div'); timingEl.id = 'timing';
      timingEl.style.cssText = 'position:fixed;right:6px;bottom:6px;z-index:40;font:12px/1.2 monospace;background:rgba(255,255,255,.85);padding:2px 6px;border-radius:6px;pointer-events:none';
      document.body.appendChild(timingEl);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) leaving(); else { recheck(); refresh(); }
    });
    window.addEventListener('pagehide', leaving);
    return openDb().then(refresh, function () { unavailable = true; host.indexed(); });
  }

  /* ---------- canvases ---------- */
  function canvas(w, h, read) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d', read ? { willReadFrequently: true } : undefined);
    return c;
  }
  function layer(read) {
    var cv = canvas(W, W, read), sn = canvas(W, W, true);
    return { cv: cv, ctx: cv.getContext('2d'), snap: sn, sctx: sn.getContext('2d') };
  }
  function blobOf(cv) { return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res(b) : rej(new Error('no image')); }, 'image/png'); }); }
  function decode(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob);
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); res(im); }; im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('bad image')); };
      im.src = u;
    });
  }
  function release(img) { try { if (img && img.close) img.close(); } catch (e) { /* optional */ } }
  /* both layers of a saved record as decoded images, or null when the record has none or cannot be read */
  function decodeRec(rec) {
    if (!rec || typeof rec !== 'object' || !hasImages(rec)) return Promise.resolve(null);
    return Promise.all([decode(rec.color), decode(rec.lines)]).then(function (a) {
      if (a[0].width !== W || a[0].height !== W || a[1].width !== W || a[1].height !== W) { release(a[0]); release(a[1]); return null; }
      return { color: a[0], lines: a[1] };
    }, function () { return null; });
  }
  function over(c) { c.globalCompositeOperation = 'source-over'; }
  function clearLayer(L) { L.ctx.clearRect(0, 0, W, W); L.sctx.clearRect(0, 0, W, W); }
  function putLayer(L, img) { over(L.ctx); L.ctx.clearRect(0, 0, W, W); L.ctx.drawImage(img, 0, 0); L.sctx.clearRect(0, 0, W, W); L.sctx.drawImage(img, 0, 0); }
  function anyInk(L) {
    var d = L.ctx.getImageData(0, 0, W, W).data;
    for (var i = 3; i < d.length; i += 4) if (d[i]) return true;
    return false;
  }

  /* ---------- opening and closing a page ---------- */
  function track(p) {
    inflight.push(p);
    var done = function () { var i = inflight.indexOf(p); if (i >= 0) inflight.splice(i, 1); };
    p.then(done, done);
    return p;
  }
  var savesDone = function () { return Promise.all(inflight.slice()).then(function () {}, function () {}); };

  function open(pic) {
    var sess = S = {
      id: pic.id, pic: pic, L: { lines: layer(true), color: layer(false) }, stack: [], dirty: false, maybeEmpty: false, content: false,
      loadedT: 0, ready: false, pid: null, stroke: null, timer: null, chain: Promise.resolve(true), wrap: null, gone: false
    };
    var wrap = sess.wrap = document.createElement('div'); wrap.className = 'dwrap';
    wrap.appendChild(sess.L.color.cv); wrap.appendChild(sess.L.lines.cv);
    sess.L.color.cv.className = 'dcolor'; sess.L.lines.cv.className = 'dlines';
    var sh = $('#sheet'); sh.innerHTML = ''; sh.appendChild(wrap);
    wire(sess);
    setTool('thin');
    if (unavailable && !warned) { warned = true; host.toast("This tablet can't keep drawings right now"); }
    return savesDone().then(function () { return load(sess); }).then(function (painted) {
      if (S === sess && painted) { sess.ready = true; wrap.setAttribute('data-ready', '1'); host.changed(); }
    });
  }
  /* loads the page's record into the layers; a missing, broken or erased record is a blank page */
  function load(sess) {
    sess.loadedT = 0;
    var tok = sess.tok = (sess.tok || 0) + 1;   /* a load that started before a newer one (or before a reset reload) must not paint */
    var p = unavailable ? Promise.resolve(mem[sess.id] || null) : getRec(sess.id).then(function (r) {
      var latest = host.latest();
      if (!okRec(r, latest)) return null;
      sess.loadedT = r.t;
      return decodeRec(r);
    }, function () { return null; });
    return p.then(function (img) {
      if (sess.tok !== tok) { if (img && img.color) { release(img.color); release(img.lines); } return false; }
      clearLayer(sess.L.lines); clearLayer(sess.L.color); sess.stack = []; sess.dirty = false; sess.maybeEmpty = false;
      if (img) { putLayer(sess.L.color, img.color); putLayer(sess.L.lines, img.lines); release(img.color); release(img.lines); }
      sess.content = !!img;
      return true;
    });
  }
  function reloadPage(sess) {
    if (S !== sess) return Promise.resolve();
    sess.ready = false; clearTimeout(sess.timer);
    return load(sess).then(function (painted) { if (S === sess && painted) { sess.ready = true; host.changed(); } });
  }
  /* the page was changed by another copy (or erased): take it in when nothing here is unsaved */
  function recheck() {
    var sess = S;
    if (!sess || !sess.ready || sess.dirty || sess.stroke || unavailable) return;
    getRec(sess.id).then(function (r) {
      if (S !== sess || sess.dirty || sess.stroke || !sess.ready) return;
      if (host.latest() > host.stamp()) host.resync();   /* another copy erased everything: take its new stamp in */
      var t = okRec(r, host.latest()) ? r.t : 0;
      if (t !== sess.loadedT) return reloadPage(sess);
    }).catch(function () { /* the next visit tries again */ });
  }
  /* another copy erased everything and this copy took its new stamp: drop the open page and its steps, then load it again from the database */
  function restamped() {
    var sess = S; if (!sess) return Promise.resolve();
    endStroke(sess, false); clearTimeout(sess.timer);
    sess.dirty = false; sess.maybeEmpty = false; sess.stack = []; sess.ready = false;
    return reloadPage(sess);
  }
  /* the app is about to reload itself (a worker update): end the line under the finger and finish the save */
  function settle() {
    var sess = S; if (!sess) return Promise.resolve(true);
    endStroke(sess, true);
    return flush(sess);
  }
  function close() {
    var sess = S; if (!sess) return Promise.resolve(true);
    endStroke(sess, true);
    var p = flush(sess);
    if (unavailable) {   /* A-40: kept in memory only, while the app stays open */
      if (sess.maybeEmpty) { sess.content = anyInk(sess.L.lines) || anyInk(sess.L.color); sess.maybeEmpty = false; }
      if (sess.content) mem[sess.id] = { lines: sess.L.lines.cv, color: sess.L.color.cv }; else delete mem[sess.id];
      idx[sess.id] = sess.content;
    }
    sess.gone = true; S = null;
    return p;
  }

  /* ---------- saving ---------- */
  function markDirty(sess) {
    sess.dirty = true;
    clearTimeout(sess.timer);
    sess.timer = setTimeout(function () { flush(sess); }, SAVE_MS);
    host.changed();
  }
  function flush(sess) {
    sess = sess || S;
    if (!sess) return Promise.resolve(true);
    clearTimeout(sess.timer);
    var p = sess.chain = sess.chain.then(function () { return saveOnce(sess); });
    return track(p);
  }
  function saveOnce(sess) {
    if (!sess.dirty) return true;
    if (unavailable) return false;   /* A-40: nothing can be saved; the page stays unsaved and Done says so */
    if (sess.maybeEmpty) { sess.content = anyInk(sess.L.lines) || anyInk(sess.L.color); sess.maybeEmpty = false; }
    sess.dirty = false;
    var rec = { id: sess.id, t: Math.max(Date.now(), sess.loadedT + 1), reset: host.stamp(), blank: !sess.content, lines: null, color: null };
    var blobs;
    try { blobs = sess.content ? Promise.all([blobOf(sess.L.lines.cv), blobOf(sess.L.color.cv)]) : Promise.resolve([null, null]); }
    catch (e) { blobs = Promise.reject(e); }
    return blobs.then(function (b) { rec.lines = b[0]; rec.color = b[1]; return putRec(sess.id, rec, sess.loadedT); }).then(function (out) {
      if (out === 'saved') { sess.loadedT = rec.t; idx[sess.id] = !rec.blank; host.indexed(); host.changed(); return true; }
      /* another copy saved a newer page, or erased everything: show what is stored and drop this copy's unsaved stroke */
      sess.dirty = false;
      if (out === 'stale') host.resync();
      reloadPage(sess).then(function () { refresh(); });
      return false;
    }, function () { sess.dirty = true; host.fail(); return false; });
  }

  /* ---------- drawing ---------- */
  var STOPS = function () { return CB.fills.STOPS; };
  function rgbOf(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  /* the rainbow pencil: red at the start of a line, violet at its end (A-28) */
  function rainbowAt(t) {
    var s = STOPS(), p = Math.max(0, Math.min(1, t)) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(p)), f = p - i, a = rgbOf(s[i]), b = rgbOf(s[i + 1]);
    return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(',') + ')';
  }
  function pos(sess, e) {
    var r = sess.L.lines.cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / (r.width || W), y: (e.clientY - r.top) * W / (r.height || W) };
  }
  function widthOf(t) { return t === 'thick' ? THICK : t === 'eraser' ? ERASER : THIN; }

  function startStroke(sess, p) {
    var st = sess.stroke = { kind: tool === 'eraser' ? 'erase' : 'pencil', w: widthOf(tool), pts: [p], cum: [0], len: 0, x0: p.x, y0: p.y, x1: p.x, y1: p.y,
      rainbow: false, color: '#000', drawn: 0 };
    if (st.kind === 'pencil') { var s = host.style(); st.rainbow = !!s.rainbow; st.color = s.color; }
    strokeCtxs(sess, st).forEach(function (c) { setPen(c, st); dotAt(c, st, p, st.rainbow ? rainbowAt(0) : st.color); });
  }
  function strokeCtxs(sess, st) { return st.kind === 'erase' ? [sess.L.lines.ctx, sess.L.color.ctx] : [sess.L.lines.ctx]; }
  function setPen(c, st) {
    c.lineWidth = st.w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.globalCompositeOperation = st.kind === 'erase' ? 'destination-out' : 'source-over';
  }
  function dotAt(c, st, p, col) { c.beginPath(); c.arc(p.x, p.y, st.w / 2, 0, Math.PI * 2); c.fillStyle = st.kind === 'erase' ? '#000' : col; c.fill(); }
  function addPoint(st, p) {
    var q = st.pts[st.pts.length - 1], d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d < 1.2) return false;
    st.pts.push(p); st.len += d; st.cum.push(st.len);
    if (p.x < st.x0) st.x0 = p.x; if (p.x > st.x1) st.x1 = p.x; if (p.y < st.y0) st.y0 = p.y; if (p.y > st.y1) st.y1 = p.y;
    return true;
  }
  var mid = function (a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  /* the k-th piece of a smoothed line: the first and last are straight, the rest are curves through the midpoints between points.
     c0 and c1: how far along the line the piece starts and ends, for the rainbow */
  function seg(st, k, last) {
    var P = st.pts, n = P.length, s = { ctrl: null };
    if (k === 1 && !last) { s.a = P[0]; s.b = mid(P[0], P[1]); }
    else if (k === 1) { s.a = P[0]; s.b = P[1]; }
    else if (last) { s.a = mid(P[n - 2], P[n - 1]); s.b = P[n - 1]; }
    else { s.a = mid(P[k - 2], P[k - 1]); s.ctrl = P[k - 1]; s.b = mid(P[k - 1], P[k]); }
    s.c0 = k === 1 ? 0 : (st.cum[k - 2] + st.cum[k - 1]) / 2;
    s.c1 = last ? st.cum[n - 1] : (st.cum[k - 1] + st.cum[Math.min(n - 1, k)]) / 2;
    return s;
  }
  function piece(c, st, k, total, last) {
    var s = seg(st, k, last), a = s.a, b = s.b, ctrl = s.ctrl;
    if (st.rainbow) {   /* a gradient along the piece, with every spectrum stop that falls inside it, so a long piece still runs through the colors */
      var c0 = s.c0, c1 = s.c1;
      var g = c1 - c0 > 0.5 && (a.x !== b.x || a.y !== b.y) ? c.createLinearGradient(a.x, a.y, b.x, b.y) : null;
      if (g) {
        var S7 = STOPS(), m = S7.length - 1, j;
        g.addColorStop(0, rainbowAt(c0 / total));
        for (j = 1; j < m; j++) { var at = j / m * total; if (at > c0 && at < c1) g.addColorStop((at - c0) / (c1 - c0), S7[j]); }
        g.addColorStop(1, rainbowAt(c1 / total));
        c.strokeStyle = g;
      } else c.strokeStyle = rainbowAt((c0 + c1) / 2 / total);
    } else c.strokeStyle = st.color;
    if (st.rainbow) c.lineCap = 'butt';   /* a round cap would paint the piece's color behind its start, over the earlier colors */
    c.beginPath(); c.moveTo(a.x, a.y);
    if (ctrl) c.quadraticCurveTo(ctrl.x, ctrl.y, b.x, b.y); else c.lineTo(b.x, b.y);
    c.stroke();
  }
  /* rainbow round parts, which must never paint over the line's colors (X-4b): a joint disk goes under the pieces, so it only fills the
     seams between them; an end is a half-disk on the outer side only (p is the end, q the point before it), with a 1 px lip over the seam */
  function joint(c, st, k, total) {
    var s = seg(st, k, false);
    c.beginPath(); c.arc(s.b.x, s.b.y, st.w / 2, 0, Math.PI * 2); c.fillStyle = rainbowAt(s.c1 / total); c.fill();
  }
  function cap(c, st, p, q, col) {
    var th = Math.atan2(p.y - q.y, p.x - q.x), r = st.w / 2, dx = Math.cos(th), dy = Math.sin(th), ex = -dy * r, ey = dx * r;
    c.beginPath(); c.arc(p.x, p.y, r, th - Math.PI / 2, th + Math.PI / 2);
    c.lineTo(p.x + ex - dx, p.y + ey - dy); c.lineTo(p.x - ex - dx, p.y - ey - dy); c.closePath();
    c.fillStyle = col; c.fill();
  }
  function moveStroke(sess, e) {
    var st = sess.stroke; if (!st) return;
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (!evs || !evs.length) evs = [e];
    for (var i = 0; i < evs.length; i++) addPoint(st, pos(sess, evs[i]));
    drawPieces(sess, st, false);
  }
  function drawPieces(sess, st, last) {
    var n = st.pts.length, total = st.rainbow ? Math.max(st.len, 1) : 1500, upto = last ? n : n - 1, ctxs = strokeCtxs(sess, st);
    for (var k = st.drawn + 1; k <= upto; k++) {
      if (k === n && !last) break;
      if (n < 2) break;
      ctxs.forEach(function (c) {
        setPen(c, st);
        if (st.rainbow && k > 1) { c.globalCompositeOperation = 'destination-over'; joint(c, st, k - 1, total); c.globalCompositeOperation = 'source-over'; }
        piece(c, st, k, total, k === n);
        if (st.rainbow && k < n) { var s = seg(st, k, false); cap(c, st, s.b, st.pts[k - 1], rainbowAt(s.c1 / total)); }   /* a round live tip, outward only */
      });
    }
    if (n >= 2) st.drawn = Math.max(st.drawn, upto);
  }
  function endStroke(sess, keep) {
    var st = sess.stroke; if (!st) return;
    sess.stroke = null; sess.pid = null;
    over(sess.L.lines.ctx); over(sess.L.color.ctx);   /* the eraser leaves its mode on the live canvases */
    if (!keep) return;
    var pad = st.w / 2 + 4, r = { x: st.x0 - pad, y: st.y0 - pad, w: st.x1 - st.x0 + 2 * pad, h: st.y1 - st.y0 + 2 * pad };
    if (st.pts.length > 1) { drawPieces(sess, st, true); over(sess.L.lines.ctx); over(sess.L.color.ctx); }
    if (st.rainbow && st.pts.length > 1) {   /* the line's length is known now: run the spectrum along all of it */
      var ri = rect(r), L = sess.L.lines;
      L.ctx.clearRect(ri.x, ri.y, ri.w, ri.h); L.ctx.drawImage(L.snap, ri.x, ri.y, ri.w, ri.h, ri.x, ri.y, ri.w, ri.h);
      setPen(L.ctx, st);
      var n = st.pts.length, tot = Math.max(st.len, 1), k;
      for (k = 1; k < n; k++) joint(L.ctx, st, k, tot);   /* the joints first, so the pieces cover them */
      for (k = 1; k <= n; k++) piece(L.ctx, st, k, tot, k === n);
      cap(L.ctx, st, st.pts[0], st.pts[1], rainbowAt(0)); cap(L.ctx, st, st.pts[n - 1], st.pts[n - 2], rainbowAt(1));   /* the outer ends, red and violet */
    }
    sess.maybeEmpty = sess.maybeEmpty || st.kind === 'erase';
    sess.content = sess.content || st.kind === 'pencil';
    commit(sess, st.kind === 'erase' ? ['lines', 'color'] : ['lines'], r);
  }
  function rect(r) {
    var x0 = Math.max(0, Math.floor(r.x)), y0 = Math.max(0, Math.floor(r.y)), x1 = Math.min(W, Math.ceil(r.x + r.w)), y1 = Math.min(W, Math.ceil(r.y + r.h));
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }

  /* ---------- steps: Undo keeps only the changed rectangle of each step (A-37) ---------- */
  function syncSnap(L, r) { L.sctx.clearRect(r.x, r.y, r.w, r.h); L.sctx.drawImage(L.cv, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h); }
  function commit(sess, names, r0) {
    var r = rect(r0); if (!r) return;
    var entry = { parts: [], px: 0 };
    names.forEach(function (n) {
      var L = sess.L[n], b = canvas(r.w, r.h);
      b.getContext('2d').drawImage(L.snap, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
      entry.parts.push({ L: L, r: r, b: b }); entry.px += r.w * r.h;
      syncSnap(L, r);
    });
    sess.stack.push(entry);
    var total = 0, i;
    for (i = sess.stack.length - 1; i >= 0; i--) {
      total += sess.stack[i].px;
      if (sess.stack.length - i > KEEPSTEPS && total > BUDGET) { sess.stack.splice(0, i + 1); break; }
    }
    if (sess.stack.length > MAXSTEPS) sess.stack.splice(0, sess.stack.length - MAXSTEPS);
    markDirty(sess);
  }
  function undo() {
    var sess = S; if (!sess || !sess.ready || sess.stroke || !sess.stack.length) return;
    var e = sess.stack.pop();
    e.parts.forEach(function (p) {
      over(p.L.ctx); p.L.ctx.clearRect(p.r.x, p.r.y, p.r.w, p.r.h); p.L.ctx.drawImage(p.b, p.r.x, p.r.y);
      syncSnap(p.L, p.r);
    });
    sess.maybeEmpty = true;
    markDirty(sess);
  }
  function startOver() {
    var sess = S; if (!sess || !sess.ready) return Promise.resolve(true);
    endStroke(sess, false);
    clearLayer(sess.L.lines); clearLayer(sess.L.color);
    sess.stack = []; sess.content = false; sess.maybeEmpty = false;
    markDirty(sess);
    return flush(sess);
  }

  /* ---------- the bucket and stickers ---------- */
  function fillCode() {
    var s = host.style();
    return s.rainbow ? 'rainbow' : s.pattern ? 'p:' + s.pattern + ':' + s.color : s.color;
  }
  function bucket(sess, x, y) {
    var t0 = performance.now(), L = sess.L.lines;
    var d = L.ctx.getImageData(0, 0, W, W).data, i;
    if (!alpha) alpha = new Uint8Array(N);
    for (i = 0; i < N; i++) alpha[i] = d[i * 4 + 3];
    var res = CB.bucket.fill(alpha, W, W, x, y, { gap: 12 });
    if (res) {
      var x0 = res.x0, y0 = res.y0, bw = res.x1 - x0 + 1, bh = res.y1 - y0 + 1, mask = res.mask;
      var mc = canvas(bw, bh), mx = mc.getContext('2d'), im = mx.createImageData(bw, bh), n = 0, yy, xx;
      var wide = bw >= bh, hist = new Int32Array(W);
      for (yy = 0; yy < bh; yy++) {
        var mo = (y0 + yy) * W + x0, o = yy * bw * 4 + 3;
        for (xx = 0; xx < bw; xx++) if (mask[mo + xx]) { im.data[o + xx * 4] = 255; n++; hist[wide ? x0 + xx : y0 + yy]++; }
      }
      mx.putImageData(im, 0, 0);
      var code = fillCode(), box = { x: x0, y: y0, w: bw, h: bh, q: null };
      if (code === 'rainbow' && n) box.q = CB.fills.quantiles(hist, wide ? x0 : y0, wide ? bw : bh, n);
      mx.globalCompositeOperation = 'source-in'; mx.translate(-x0, -y0);
      var fs = code.charAt(0) === '#' ? code : CB.fills.canvasStyle(mx, code, box);
      mx.fillStyle = fs || '#fff'; mx.fillRect(x0, y0, bw, bh);
      over(sess.L.color.ctx); sess.L.color.ctx.drawImage(mc, x0, y0);
      sess.content = true;
      commit(sess, ['color'], { x: x0, y: y0, w: bw, h: bh });
    }
    if (timingEl) timingEl.textContent = 'last fill ' + Math.round(performance.now() - t0) + ' ms' + (res ? '' : ' (nothing to fill)');
    return !!res;
  }
  function sticker(sess, x, y) {
    var w = W * CB.stickers.SIZES[sizeNo].share, L = sess.L.lines;
    over(L.ctx); CB.stickers.draw(L.ctx, stickerNo, x, y, w);
    sess.content = true;
    var h = w * 0.7;
    commit(sess, ['lines'], { x: x - h, y: y - h, w: 2 * h, h: 2 * h });
  }

  /* ---------- pointer events: one finger draws, a second is ignored mid-line ---------- */
  function wire(sess) {
    var cv = sess.L.lines.cv, down = null;
    cv.addEventListener('pointerdown', function (e) {
      if (S !== sess || !sess.ready) return;
      if (sess.pid !== null) return;                       /* a second finger while one is down */
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      sess.pid = e.pointerId; down = pos(sess, e);
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* a synthetic pointer has nothing to capture */ }
      if (tool === 'thin' || tool === 'thick' || tool === 'eraser') startStroke(sess, down);
    });
    cv.addEventListener('pointermove', function (e) {
      if (S !== sess || e.pointerId !== sess.pid) return;
      if (sess.stroke) moveStroke(sess, e);
    });
    function up(e, cancelled) {
      if (S !== sess || e.pointerId !== sess.pid) return;
      var p = pos(sess, e), d = down;
      if (sess.stroke) { if (!cancelled && e.type === 'pointerup') { addPoint(sess.stroke, p); } endStroke(sess, true); return; }
      sess.pid = null;
      if (cancelled || !d) return;
      if (tool === 'sticker') sticker(sess, p.x, p.y);
      else if (tool === 'bucket' && Math.hypot(p.x - d.x, p.y - d.y) <= TAP) bucket(sess, d.x, d.y);
    }
    cv.addEventListener('pointerup', function (e) { up(e, false); });
    cv.addEventListener('pointercancel', function (e) { up(e, true); });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  /* ---------- the tool row, sticker tray and size row ---------- */
  var ICON = {
    thin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z" stroke-width="1.6"/><path d="M14 7l3 3" stroke-width="1.6"/></svg>',
    thick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.5-5.5L16 4l4 4L8.5 19.5z" stroke-width="2.8"/></svg>',
    bucket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l7-7 7 7-7 7z"/><path d="M9 7l8 8"/><path d="M20 15c1.2 1.8 2 3 2 4a2 2 0 0 1-4 0c0-1 .8-2.2 2-4z" fill="currentColor"/></svg>',
    sticker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/></svg>',
    eraser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l9-9 6 6-6 6H8z"/><path d="M10 10l6 6"/><path d="M12 19h8"/></svg>'
  };
  var TOOLS = [['thin', 'Thin pencil'], ['thick', 'Thick pencil'], ['bucket', 'Paint bucket'], ['sticker', 'Stickers'], ['eraser', 'Eraser']];
  function btn(cls, label, inner, onTap, attr) {
    var b = document.createElement('button');
    b.className = 'swatch ' + cls; b.setAttribute('aria-label', label); b.setAttribute('data-' + attr[0], attr[1]);
    var i = document.createElement('i'); i.innerHTML = inner; b.appendChild(i);
    b.addEventListener('click', onTap);
    return b;
  }
  function mountTools() {
    var t = $('#tools'), tr = $('#tray'), sz = $('#sizes');
    if (!t || !tr || !sz) return;
    t.innerHTML = tr.innerHTML = sz.innerHTML = '';
    TOOLS.forEach(function (x) { t.appendChild(btn('tool', x[1], ICON[x[0]], function () { setTool(x[0]); }, ['t', x[0]])); });
    CB.stickers.LIST.forEach(function (s, k) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 96;
      CB.stickers.draw(cv.getContext('2d'), k, 48, 48, 80);
      var b = btn('stk', s.name + ' sticker', '', function () { stickerNo = k; setTool('sticker'); }, ['k', k]);
      b.querySelector('i').appendChild(cv); tr.appendChild(b);
    });
    CB.stickers.SIZES.forEach(function (s, k) {
      var r = [3.5, 6, 9.5][k];
      sz.appendChild(btn('szb', s.name + ' sticker', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="' + r + '" fill="currentColor"/></svg>', function () { sizeNo = k; paintTools(); }, ['z', k]));
    });
  }
  function paintTools() {
    document.querySelectorAll('#tools .swatch').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-t') === tool); });
    document.querySelectorAll('#tray .swatch').forEach(function (b) { b.classList.toggle('sel', +b.getAttribute('data-k') === stickerNo); });
    document.querySelectorAll('#sizes .swatch').forEach(function (b) { b.classList.toggle('sel', +b.getAttribute('data-z') === sizeNo); });
    var st = tool === 'sticker';
    $('#tray').hidden = !st; $('#sizes').hidden = !st; $('#sw').hidden = st; $('#pat').hidden = st;
  }
  function setTool(t) {
    if (S && S.stroke) return;
    tool = t; if (t === 'thin' || t === 'thick') lastPencil = t;
    paintTools();
    if (host && host.toolChanged) host.toolChanged();
  }
  /* a color or pattern was chosen: the eraser and stickers give way to the pencil (a color) or the bucket (a pattern) */
  function picked(kind) {
    if (tool === 'eraser' || tool === 'sticker') setTool(kind === 'pattern' ? 'bucket' : lastPencil);
  }

  /* ---------- the rest of the interface for app.js ---------- */
  function png() {
    var sess = S; if (!sess) return Promise.reject(new Error('no page'));
    var cv = canvas(W, W), c = cv.getContext('2d');
    c.fillStyle = PAPER; c.fillRect(0, 0, W, W); c.drawImage(sess.L.color.cv, 0, 0); c.drawImage(sess.L.lines.cv, 0, 0);
    return blobOf(cv);
  }
  /* a page's thumbnail: paper, color, then lines, from the saved copy, so the cover, thumbnail and wall always match */
  function paintThumb(cv, id) {
    cv.width = cv.height = THUMB;
    var c = cv.getContext('2d');
    c.fillStyle = PAPER; c.fillRect(0, 0, THUMB, THUMB);
    if (unavailable) {
      var m = mem[id]; if (m) { c.drawImage(m.color, 0, 0, THUMB, THUMB); c.drawImage(m.lines, 0, 0, THUMB, THUMB); }
      return Promise.resolve();
    }
    return savesDone().then(function () { return getRec(id); }).then(function (r) {
      if (!okRec(r, host.latest())) return null;
      return decodeRec(r);
    }).then(function (img) {
      if (!img) return;
      c.drawImage(img.color, 0, 0, THUMB, THUMB); c.drawImage(img.lines, 0, 0, THUMB, THUMB);
      release(img.color); release(img.lines);
    }).catch(function () { /* a page that cannot be read shows as paper */ });
  }
  function eraseAll() {
    idx = {}; mem = {};
    if (unavailable) return Promise.resolve();
    return openDb().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).clear();
        tx.oncomplete = tx.onerror = tx.onabort = function () { res(); };
      });
    }).catch(function () { /* records stamped before the erase are ignored anyway */ });
  }

  CB.drawbook = {
    PAGES: PAGES, init: init, refresh: refresh,
    has: function (id) { return !!idx[id]; },
    open: open, close: close, settle: settle, flush: function () { return S ? flush(S) : Promise.resolve(true); },
    tool: function (t) { if (t === undefined) return tool; setTool(t); return tool; },
    picked: picked, restamped: restamped, undo: undo, startOver: startOver, png: png, paintThumb: paintThumb, eraseAll: eraseAll,
    canUndo: function () { return !!S && S.ready && S.stack.length > 0; },
    hasContent: function (force) {
      if (!S) return false;
      if (force && S.maybeEmpty) { S.content = anyInk(S.L.lines) || anyInk(S.L.color); S.maybeEmpty = false; }
      return S.content;
    },
    ready: function () { return !!S && S.ready; },
    savedOk: function () { return !S || !S.dirty; }
  };
})();
