/* Shape helpers shared by every book. A picture is a list of closed shapes on a
   400 x 400 canvas, drawn in order; each shape is one tap-to-fill part.
   Book files call CB.addBook({...}) and build their pictures from CB.draw. */
(function () {
  'use strict';
  var CB = window.CB = window.CB || {};
  CB.books = CB.books || [];
  CB.addBook = function (book) { CB.books.push(book); };

  var rot = function (a, cx, cy) {
    if (cx === undefined) cx = 200;
    if (cy === undefined) cy = 200;
    return a ? 'rotate(' + (+a).toFixed(2) + ' ' + cx + ' ' + cy + ')' : undefined;
  };
  var C = function (cx, cy, r) { return { t: 'circle', a: { cx: cx, cy: cy, r: r } }; };
  var E = function (cx, cy, rx, ry, tr) { return { t: 'ellipse', a: { cx: cx, cy: cy, rx: rx, ry: ry, transform: tr } }; };
  var R = function (x, y, w, h, r, tr) { return { t: 'rect', a: { x: x, y: y, width: w, height: h, rx: r || 0, transform: tr } }; };
  var P = function (d, tr) { return { t: 'path', a: { d: d, transform: tr } }; };

  /* mirror a shape left to right across the middle of the canvas */
  var MIR = 'translate(400 0) scale(-1 1)';
  var mir = function (s) {
    var a = {};
    for (var k in s.a) a[k] = s.a[k];
    a.transform = s.a.transform ? MIR + ' ' + s.a.transform : MIR;
    return { t: s.t, a: a };
  };
  var both = function (s) { return [s, mir(s)]; };

  /* a petal pointing up from (cx,cy), from radius r1 to r2, half-width w, turned by a degrees */
  var petal = function (r1, r2, w, a, cx, cy) {
    if (cx === undefined) cx = 200;
    if (cy === undefined) cy = 200;
    var k = (r2 - r1) * 0.35, y1 = cy - r1, y2 = cy - r2;
    return P('M' + cx + ' ' + y1 + 'C' + (cx + w) + ' ' + (y1 - k) + ' ' + (cx + w * 0.8) + ' ' + (y2 + k * 0.6) + ' ' + cx + ' ' + y2 +
      'C' + (cx - w * 0.8) + ' ' + (y2 + k * 0.6) + ' ' + (cx - w) + ' ' + (y1 - k) + ' ' + cx + ' ' + y1 + 'Z', rot(a, cx, cy));
  };

  /* call fn(angle) n times around a circle; returns the list */
  var ring = function (n, fn, off) {
    var o = [];
    for (var i = 0; i < n; i++) o.push(fn((off || 0) + i * 360 / n));
    return o;
  };

  /* an n-pointed star: outer radius r1, inner radius r2 */
  var star = function (cx, cy, r1, r2, n) {
    var d = '';
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? r2 : r1, a = (-90 + i * 180 / n) * Math.PI / 180;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
    }
    return P(d + 'Z');
  };

  /* n small circles of radius r on a circle of radius dist around (cx,cy) */
  var dots = function (n, dist, r, off, cx, cy) {
    if (cx === undefined) cx = 200;
    if (cy === undefined) cy = 200;
    return ring(n, function (a) {
      var t = (a - 90) * Math.PI / 180;
      return C(+(cx + dist * Math.cos(t)).toFixed(1), +(cy + dist * Math.sin(t)).toFixed(1), r);
    }, off);
  };

  /* the whole-canvas background part; first shape of every picture */
  var bg = function () { return R(0, 0, 400, 400); };

  /* half-ring (rainbow band) between radius r1 and r2, flat side at height cy */
  var band = function (r1, r2, cy) {
    return P('M' + (200 - r2) + ' ' + cy + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + (200 + r2) + ' ' + cy +
      'L' + (200 + r1) + ' ' + cy + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + (200 - r1) + ' ' + cy + 'Z');
  };

  /* flatten a picture's nested shape lists into one ordered list of parts */
  CB.shapes = function (pic) {
    return pic.draw().flat(6).filter(Boolean);
  };

  CB.draw = { C: C, E: E, R: R, P: P, rot: rot, MIR: MIR, mir: mir, both: both, petal: petal, ring: ring, star: star, dots: dots, bg: bg, band: band };
})();
