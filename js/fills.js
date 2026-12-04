/* Fill styles, defined once: plain colors stay in app.js; this file has the rainbow blend and the six patterns.
   Two outputs: SVG paint (a gradient or pattern element sized to a box) for the pictures, and canvas paint for the
   drawing book. A fill style is saved as a short code: 'rainbow' or 'p:<pattern>:<#rrggbb>'.
   Nothing here talks to the network. */
(function () {
  'use strict';
  var CB = window.CB = window.CB || {};
  var NS = 'http://www.w3.org/2000/svg';

  /* the rainbow: the seven stop colors (red to violet); the spectrum sits between LO and HI of the part's longer side,
     red and violet are held flat outside (A-36) */
  var STOPS = ['#e84a4a', '#f59a3c', '#f6d84a', '#6fc46f', '#4aa3e0', '#6c6ccf', '#a96bd1'];
  var LO = 0.12, HI = 0.88;
  var PATTERNS = ['dots', 'stripes', 'checks', 'hearts', 'stars', 'zigzag'];
  var MOTIF = 8;      /* one motif: 8 units of 400 on the pictures (A-38) */
  var MOTIF_PX = 24;  /* and 24 px of 1200 on a canvas */
  var CODE = /^p:(dots|stripes|checks|hearts|stars|zigzag):(#[0-9a-fA-F]{6})$/;

  /* null for a code this version does not know */
  function parseCode(code) {
    if (code === 'rainbow') return { kind: 'rainbow' };
    var m = typeof code === 'string' && CODE.exec(code);
    return m ? { kind: 'pattern', name: m[1], color: m[2].toLowerCase() } : null;
  }
  /* q (optional, from measure): where each of the seven stops sits along the box's longer side, 0 to 1, so that the
     stops fall at even shares of the part's visible pixels (a part whose visible area is spread unevenly over its box
     still shows every color). Without q the stops are spread evenly over the box, between LO and HI. */
  function rainbowStops(q) {
    var out = [[0, STOPS[0]]];
    for (var k = 0; k < 7; k++) out.push([q && q.length === 7 ? q[k] : LO + (HI - LO) * k / 6, STOPS[k]]);
    out.push([1, STOPS[6]]);
    return out;
  }

  /* ---------- shades ---------- */
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(h, to, t) { return hex(rgb(h).map(function (v) { return v + (to - v) * t; })); }
  var pale = function (h) { return mix(h, 255, 0.68); };      /* D-10: the pale shade of her color */
  var deeper = function (h) { return mix(h, 0, 0.3); };       /* D-14: the deeper shade for very light colors */
  /* very light colors (white, butter, blush, light skin): the pattern is a deeper shade on the color itself (A-30) */
  function isLight(h) { var c = rgb(h); return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] >= 220; }
  function patternColors(h) { return isLight(h) ? { fg: deeper(h), bg: h } : { fg: h, bg: pale(h) }; }

  /* ---------- the six motifs, in an 8 by 8 tile; the body stays 1.3 units from the tile edge, so a part one
     motif wide shows the whole motif inside its outline ---------- */
  function starPath(cx, cy, r1, r2) {
    var d = '';
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? r2 : r1, a = (-90 + i * 36) * Math.PI / 180;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  }
  var MOTIFS = {
    dots: [{ d: 'M6.2 4A2.2 2.2 0 1 1 1.8 4A2.2 2.2 0 1 1 6.2 4Z' }],
    stripes: [{ d: 'M0 2.4H8V5.6H0Z' }],
    checks: [{ d: 'M0 0H4V4H0ZM4 4H8V8H4Z' }],
    hearts: [{ d: 'M4 6.7C1.3 4.7 1.3 2.4 2.8 2.4C3.4 2.4 3.9 2.8 4 3.2C4.1 2.8 4.6 2.4 5.2 2.4C6.7 2.4 6.7 4.7 4 6.7Z' }],
    stars: [{ d: starPath(4, 4.2, 2.7, 1.15) }],
    zigzag: [{ d: 'M-2 2.8L0 5.2L2 2.8L4 5.2L6 2.8L8 5.2L10 2.8', stroke: 1.2 }]
  };
  function motifSvg(name, fg) {
    return MOTIFS[name].map(function (m) {
      return m.stroke ? '<path d="' + m.d + '" fill="none" stroke="' + fg + '" stroke-width="' + m.stroke + '" stroke-linejoin="miter"/>'
        : '<path d="' + m.d + '" fill="' + fg + '"/>';
    }).join('');
  }

  var normBox = function (b, w, h) {
    b = b || { x: 0, y: 0, w: w, h: h };
    return { x: b.x, y: b.y, w: Math.max(1, b.w), h: Math.max(1, b.h), q: b.q };
  };

  /* ---------- SVG paint: markup for one <linearGradient> or <pattern> with the given id, sized to the box
     (the part's visible-area box, in picture units). inv is the inverse of the part's own transform as an SVG
     'matrix(...)' string, so the paint stays where the box is whatever the part's own transform does. '' for an unknown code. ---------- */
  function svgDef(code, id, box, inv) {
    var p = parseCode(code); if (!p) return '';
    var b = normBox(box, 400, 400), tr = inv ? ' ' + (p.kind === 'rainbow' ? 'gradientTransform' : 'patternTransform') + '="' + inv + '"' : '';
    if (p.kind === 'rainbow') {
      var wide = b.w >= b.h, f = function (v) { return +v.toFixed(3); };
      var at = wide ? 'x1="' + f(b.x) + '" y1="' + f(b.y + b.h / 2) + '" x2="' + f(b.x + b.w) + '" y2="' + f(b.y + b.h / 2) + '"'
        : 'x1="' + f(b.x + b.w / 2) + '" y1="' + f(b.y) + '" x2="' + f(b.x + b.w / 2) + '" y2="' + f(b.y + b.h) + '"';
      return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" ' + at + tr + '>' +
        rainbowStops(b.q).map(function (s) { return '<stop offset="' + s[0].toFixed(4) + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>';
    }
    var c = patternColors(p.color);
    return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" x="' + +b.x.toFixed(3) + '" y="' + +b.y.toFixed(3) + '" width="' + MOTIF + '" height="' + MOTIF + '"' + tr + '>' +
      '<rect x="-0.05" y="-0.05" width="' + (MOTIF + 0.1) + '" height="' + (MOTIF + 0.1) + '" fill="' + c.bg + '"/>' + motifSvg(p.name, c.fg) + '</pattern>';
  }

  /* a small round-button icon for a pattern ('plain' for none): the motif in a neutral color, four tiles */
  function iconSvg(name, color) {
    /* with a color: plain is a solid sample of it, and a pattern is drawn as it will paint on that color */
    if (!MOTIFS[name]) return '<svg viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" fill="' + (color || '#e2cfae') + '"/></svg>';
    var g = '', c = color ? patternColors(color) : { fg: '#8a5a44', bg: '#f8ecd8' };
    [[0, 0], [8, 0], [0, 8], [8, 8]].forEach(function (o) { g += '<g transform="translate(' + o[0] + ' ' + o[1] + ')">' + motifSvg(name, c.fg) + '</g>'; });
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><rect width="16" height="16" fill="' + c.bg + '"/>' + g + '</svg>';
  }

  /* ---------- canvas paint (used by the drawing book): box is in canvas pixels ---------- */
  var tiles = {};
  function tileCanvas(name, color) {
    var key = name + color, t = tiles[key];
    if (t) return t;
    var c = patternColors(color), cv = document.createElement('canvas'), k = MOTIF_PX / MOTIF;
    cv.width = cv.height = MOTIF_PX;
    var x = cv.getContext('2d');
    x.scale(k, k); x.fillStyle = c.bg; x.fillRect(0, 0, MOTIF, MOTIF);
    MOTIFS[name].forEach(function (m) {
      var p = new Path2D(m.d);
      if (m.stroke) { x.strokeStyle = c.fg; x.lineWidth = m.stroke; x.lineJoin = 'miter'; x.stroke(p); }
      else { x.fillStyle = c.fg; x.fill(p); }
    });
    return (tiles[key] = cv);
  }
  /* a fillStyle (gradient or pattern) for the box, or null for an unknown code */
  function canvasStyle(ctx, code, box) {
    var p = parseCode(code); if (!p) return null;
    var b = normBox(box, ctx.canvas.width, ctx.canvas.height);
    if (p.kind === 'rainbow') {
      var wide = b.w >= b.h;
      var g = wide ? ctx.createLinearGradient(b.x, 0, b.x + b.w, 0) : ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
      /* the quantile offsets are relative to the box's longer side, which is the gradient's length */
      rainbowStops(b.q).forEach(function (s) { g.addColorStop(s[0], s[1]); });
      return g;
    }
    var pt = ctx.createPattern(tileCanvas(p.name, p.color), 'repeat');
    pt.setTransform(new DOMMatrix([1, 0, 0, 1, b.x, b.y]));   /* the grid starts at the box's top left corner */
    return pt;
  }
  function fillBox(ctx, code, box) {
    var s = canvasStyle(ctx, code, box); if (!s) return false;
    var b = normBox(box, ctx.canvas.width, ctx.canvas.height);
    ctx.save(); ctx.fillStyle = s; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.restore();
    return true;
  }
  /* fills only where mask (a canvas or image the size of ctx.canvas) is opaque */
  function fillMask(ctx, code, box, mask) {
    var cv = document.createElement('canvas'); cv.width = ctx.canvas.width; cv.height = ctx.canvas.height;
    var x = cv.getContext('2d');
    if (!fillBox(x, code, box)) return false;
    x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0);
    ctx.drawImage(cv, 0, 0);
    return true;
  }

  /* ---------- the visible-area box of each part (A-36) ----------
     The box of a part's pixels that later shapes (fill and outline) do not cover, measured once per picture by
     painting the parts last to first on an offscreen canvas. Returns one { x, y, w, h, n, inv } per part in picture
     units (n = visible pixels at this size). A part that cannot be measured gets the whole picture. */
  function shapePath(s) {
    var a = s.a || {}, n = function (k) { return +a[k] || 0; }, p;
    if (s.t === 'path') return new Path2D(String(a.d || ''));
    p = new Path2D();
    if (s.t === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2);
    else if (s.t === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, Math.PI * 2);
    else if (s.t === 'rect') {
      var x = n('x'), y = n('y'), w = n('width'), h = n('height'), r = Math.min(n('rx'), w / 2, h / 2);
      if (r > 0) return new Path2D('M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) +
        'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z');
      p.rect(x, y, w, h);
    } else if (s.t === 'polygon') {
      var q = String(a.points || '').trim().split(/[\s,]+/).map(Number);
      for (var i = 0; i + 1 < q.length; i += 2) { if (i) p.lineTo(q[i], q[i + 1]); else p.moveTo(q[i], q[i + 1]); }
      p.closePath();
    } else return null;
    return p;
  }
  function matrixOf(s) {
    if (!s.a || !s.a.transform) return null;
    var el = document.createElementNS(NS, 'g'); el.setAttribute('transform', s.a.transform);
    var l = el.transform.baseVal;
    return l.numberOfItems ? l.consolidate().matrix : null;
  }
  /* where the rainbow's seven stops go along the box's longer side: the spectrum runs from the LO share to the HI share
     of the part's visible pixels (a histogram of them along that side), each stop at an even step between; offsets are
     0 to 1 over the box's length. start and len are in histogram bins. */
  function quantiles(hist, start, len, total) {
    var q = [], cum = 0, b = start;
    for (var s = 0; s < 7; s++) {
      var want = total * (LO + (HI - LO) * s / 6), pos;
      while (b < start + len - 1 && cum + hist[b] < want) { cum += hist[b]; b++; }
      pos = b + (hist[b] ? Math.min(1, Math.max(0, (want - cum) / hist[b])) : 0);
      q.push(Math.min(1, Math.max(0, (pos - start) / len)));
    }
    for (var m = 1; m < 7; m++) if (q[m] < q[m - 1]) q[m] = q[m - 1];
    return q;
  }
  function measure(shapes, sw, size) {
    var n = shapes.length, out = new Array(n), full = function () { return { x: 0, y: 0, w: 400, h: 400, n: 0, inv: null }; };
    size = size || 400;
    try {
      var k = size / 400, cv = document.createElement('canvas'); cv.width = cv.height = size;
      var cx = cv.getContext('2d', { willReadFrequently: true }), covered = new Uint8Array(size * size);
      for (var i = n - 1; i >= 0; i--) {
        out[i] = full();
        var path = shapePath(shapes[i]); if (!path) continue;
        var m = matrixOf(shapes[i]);
        cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, size, size);
        cx.setTransform(k, 0, 0, k, 0, 0); if (m) cx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
        cx.fillStyle = '#000'; cx.fill(path);
        var d = cx.getImageData(0, 0, size, size).data, x0 = size, y0 = size, x1 = -1, y1 = -1, cnt = 0, ax0 = size, ay0 = size, ax1 = -1, ay1 = -1, px;
        var hx = new Int32Array(size), hy = new Int32Array(size);   /* visible pixels per column and per row */
        for (px = 0; px < size * size; px++) {
          if (d[px * 4 + 3] < 128) continue;
          var x = px % size, y = (px - x) / size;
          if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; if (y < ay0) ay0 = y; if (y > ay1) ay1 = y;
          if (covered[px]) continue;
          cnt++; hx[x]++; hy[y]++;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        if (!cnt && ax1 >= 0) { x0 = ax0; x1 = ax1; y0 = ay0; y1 = ay1; }   /* wholly covered: its own box */
        if (x1 >= 0) {
          out[i] = { x: x0 / k, y: y0 / k, w: (x1 + 1 - x0) / k, h: (y1 + 1 - y0) / k, n: cnt, inv: null, q: null };
          if (cnt) { var wide = x1 - x0 >= y1 - y0; out[i].q = wide ? quantiles(hx, x0, x1 - x0 + 1, cnt) : quantiles(hy, y0, y1 - y0 + 1, cnt); }
        }
        if (m) { try { var v = m.inverse(); out[i].inv = 'matrix(' + [v.a, v.b, v.c, v.d, v.e, v.f].map(function (t) { return +t.toFixed(6); }).join(' ') + ')'; } catch (e) { /* not invertible: no paint correction */ } }
        cx.lineWidth = sw; cx.lineJoin = 'round'; cx.lineCap = 'round'; cx.strokeStyle = '#000'; cx.stroke(path);
        d = cx.getImageData(0, 0, size, size).data;
        for (px = 0; px < size * size; px++) if (d[px * 4 + 3] >= 128) covered[px] = 1;
      }
    } catch (e) { for (var j = 0; j < n; j++) if (!out[j]) out[j] = full(); }
    for (var q = 0; q < n; q++) if (!out[q]) out[q] = full();
    return out;
  }

  CB.fills = {
    STOPS: STOPS, PATTERNS: PATTERNS, MOTIF: MOTIF, MOTIF_PX: MOTIF_PX,
    parseCode: parseCode, rainbowStops: rainbowStops, pale: pale, deeper: deeper, isLight: isLight, patternColors: patternColors,
    svgDef: svgDef, iconSvg: iconSvg, canvasStyle: canvasStyle, fillBox: fillBox, fillMask: fillMask, measure: measure, quantiles: quantiles
  };
})();
