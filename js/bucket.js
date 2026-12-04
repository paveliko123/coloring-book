/* Bucket fill engine for the drawing pages (ST-8 S-2, A-35, A-42). No screen code: it takes the line layer's
   alpha as a plain array and returns a fill mask; the caller paints the fill style through the mask.

   CB.bucket.fill(alpha, w, h, x, y, opts) -> { mask, x0, y0, x1, y1, ms } or null (nothing fills)
     alpha  Uint8Array / Uint8ClampedArray of w*h (the line layer's alpha)
     x, y   the tap point in pixels (may be fractional; outside 0..w, 0..h nothing fills)
     opts   { gap: 12 (gap width g, A-21), thr: 64 (alpha that counts as line), near: 40 (tap-on-line reach) }
     mask   w*h bytes, 255 inside; REUSED by the next call, so use it before calling again
     x0..y1 exact bounding box of the nonzero mask pixels (inclusive)
     ms     time the fill took (also CB.bucket.lastMs), for ?timing (A-39)

   Method (A-35): a closing of the line mask (thicken, then thin, by a round element) bridges gaps narrower than g. Its
   radius is fixed, set for the thinnest pencil's round line ends (18 px), so the cutoff there is g; thicker line ends
   seal gaps a few pixels wider (about 14 px at g = 12 for 48 px lines, a known limit). Two round ends of width w with a
   gap d are bridged when d*d + 2*d*w < 4*w*r. A scanline flood runs against the closed mask; then a tip step fills
   the sharp tips the closing took (a pocket of closing-added pixels that touches no other open paper; see tips()); then the fill grows 2 px under the line's soft edge, over original line pixels only. */
(function () {
  'use strict';
  var CB = window.CB = window.CB || {};
  var GROW = 2;
  var THIN = 9; /* half the width of the thinnest pencil (18 px): the closing radius is set for its round line ends */
  var GAP_BIAS = 0.75; /* px: the soft line edge is a little thicker than its alpha threshold says, so the closing aims at g - this */
  var B = null; /* typed arrays reused between calls */
  var stack = new Int32Array(1 << 16), list = new Int32Array(1 << 14);

  function ensure(n) {
    if (B && B.n === n) return B;
    B = { n: n, orig: new Uint8Array(n), dil: new Uint8Array(n), closed: new Uint8Array(n),
      mask: new Uint8Array(n), vis: new Uint8Array(n) };
    return B;
  }

  /* the closing radius for gap width g: round line ends of the thinnest pencil with a gap just under g are bridged */
  function radius(g) { var d = g - GAP_BIAS; return d / 2 + d * d / (8 * THIN); }

  /* stamp `val` into dst, a round disc of radius r around every pixel of src equal to fv, run by run along each row */
  function stamp(src, fv, dst, val, w, h, r) {
    var R = Math.floor(r), hw = [], dy, y, x, o, a, e;
    for (dy = 0; dy <= R; dy++) hw[dy] = Math.floor(Math.sqrt(r * r - dy * dy));
    for (y = 0; y < h; y++) {
      o = y * w; x = 0;
      while (x < w) {
        if (src[o + x] !== fv) { x++; continue; }
        a = x; while (x < w && src[o + x] === fv) x++;
        e = x - 1;
        for (dy = -R; dy <= R; dy++) {
          var yy = y + dy; if (yy < 0 || yy >= h) continue;
          var k = hw[dy < 0 ? -dy : dy], lo = a - k, hi = e + k;
          dst.fill(val, yy * w + (lo < 0 ? 0 : lo), yy * w + (hi >= w ? w : hi + 1));
        }
      }
    }
  }

  /* closing with a round element of radius r: closed[] gets 1 on every pixel the closing covers */
  function closing(b, w, h, r) {
    b.dil.fill(0);
    stamp(b.orig, 1, b.dil, 1, w, h, r);
    b.closed.fill(1);
    stamp(b.dil, 0, b.closed, 0, w, h, r);
  }

  /* scanline flood (4-connected) into b.mask from (sx, sy) over pixels where blk is 0.
     abortOn (optional): the flood fails when it reaches a pixel where abortOn is 0. Returns the box or null. */
  function flood(b, w, h, sx, sy, blk, abortOn) {
    var mask = b.mask, sp = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    stack[sp++] = sy * w + sx;
    while (sp) {
      var i = stack[--sp];
      if (mask[i] || blk[i]) continue;
      var y = (i / w) | 0, o = y * w, x = i - o, l = x, r = x, k;
      while (l > 0 && !blk[o + l - 1] && !mask[o + l - 1]) l--;
      while (r < w - 1 && !blk[o + r + 1] && !mask[o + r + 1]) r++;
      for (k = l; k <= r; k++) { if (abortOn && abortOn[o + k] === 0) return null; mask[o + k] = 255; }
      if (l < x0) x0 = l; if (r > x1) x1 = r; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (var s = -1; s <= 1; s += 2) {
        var y2 = y + s; if (y2 < 0 || y2 >= h) continue;
        var o2 = y2 * w, run = false;
        for (k = l; k <= r; k++) {
          var free = !blk[o2 + k] && !mask[o2 + k];
          if (free && !run) {
            if (sp >= stack.length) { var ns = new Int32Array(stack.length * 2); ns.set(stack); stack = ns; }
            stack[sp++] = o2 + k;
          }
          run = free;
        }
      }
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  /* nearest pixel within `near` where arr is 0, or -1 */
  function nearest(arr, w, h, x, y, near) {
    var best = -1, bd = near * near + 1;
    for (var dy = -near; dy <= near; dy++) {
      var yy = y + dy; if (yy < 0 || yy >= h) continue;
      for (var dx = -near; dx <= near; dx++) {
        var xx = x + dx; if (xx < 0 || xx >= w) continue;
        var d = dx * dx + dy * dy;
        if (d < bd && !arr[yy * w + xx]) { bd = d; best = yy * w + xx; }
      }
    }
    return best;
  }

  function widen(box, p, w) {
    var py = (p / w) | 0, px = p - py * w;
    if (px < box.x0) box.x0 = px; if (px > box.x1) box.x1 = px; if (py < box.y0) box.y0 = py; if (py > box.y1) box.y1 = py;
  }

  /* the t-th 4-neighbour (0 left, 1 right, 2 up, 3 down) of pixel c at (x, y), or -1 off the page */
  function nbr(c, t, x, y, w, h) {
    return t === 0 ? (x > 0 ? c - 1 : -1) : t === 1 ? (x < w - 1 ? c + 1 : -1) : t === 2 ? (y > 0 ? c - w : -1) : (y < h - 1 ? c + w : -1);
  }
  function room(arr, n) {
    if (n < arr.length) return arr;
    var na = new Int32Array(arr.length * 2); na.set(arr); return na;
  }

  /* The sharp tips the closing took: a pocket of closing-added pixels (closed, not on a line) beside the fill is filled
     only when it touches no paper outside the fill, so it is a dead end of the filled space. A pocket that touches
     other open paper (a bridged gap's mouth, or the way through to a neighbor) is left alone: a fill never colors a
     neighboring space. A white tip may stay in a pointed corner when a break sits near it (accepted limit). */
  function tips(b, w, h, box) {
    var mask = b.mask, orig = b.orig, closed = b.closed, vis = b.vis;
    var xa = Math.max(0, box.x0 - 1), xb = Math.min(w - 1, box.x1 + 1), ya = Math.max(0, box.y0 - 1), yb = Math.min(h - 1, box.y1 + 1);
    var len, head, leak, x, y, i, c, cy, cx, t, nb, u, p, py, px;
    for (y = ya; y <= yb; y++) for (x = xa; x <= xb; x++) {
      i = y * w + x;
      if (!closed[i] || orig[i] || vis[i] || mask[i]) continue;
      for (t = 0; t < 4; t++) { nb = nbr(i, t, x, y, w, h); if (nb >= 0 && !closed[nb] && mask[nb] === 255) break; }
      if (t === 4) continue;
      len = 0; head = 0; leak = false;
      list = room(list, len); list[len++] = i; vis[i] = 1;
      while (head < len) {
        c = list[head++]; cy = (c / w) | 0; cx = c - cy * w;
        for (t = 0; t < 4; t++) {
          nb = nbr(c, t, cx, cy, w, h); if (nb < 0) continue;
          if (!closed[nb]) { if (mask[nb] !== 255) leak = true; }
          else if (!orig[nb] && !vis[nb]) { vis[nb] = 1; list = room(list, len); list[len++] = nb; }
        }
      }
      if (!leak) for (u = 0; u < len; u++) { p = list[u]; mask[p] = 255; widen(box, p, w); }
    }
    vis.fill(0);
  }

  /* grow GROW px under the line's soft edge: over original line pixels only */
  function grow(b, w, h, box) {
    var mask = b.mask, orig = b.orig, offs = [], dx, dy;
    for (dy = -GROW; dy <= GROW; dy++) for (dx = -GROW; dx <= GROW; dx++) if ((dx || dy) && dx * dx + dy * dy <= GROW * GROW) offs.push(dx, dy);
    var xa = Math.max(0, box.x0 - GROW), xb = Math.min(w - 1, box.x1 + GROW), ya = Math.max(0, box.y0 - GROW), yb = Math.min(h - 1, box.y1 + GROW);
    var x, y, k, i;
    for (y = ya; y <= yb; y++) for (x = xa; x <= xb; x++) {
      i = y * w + x;
      if (!orig[i] || mask[i]) continue;
      for (k = 0; k < offs.length; k += 2) {
        var xx = x + offs[k], yy = y + offs[k + 1];
        if (xx < 0 || xx >= w || yy < 0 || yy >= h) continue;
        if (mask[yy * w + xx] === 255) { mask[i] = 254; break; }
      }
    }
    for (y = ya; y <= yb; y++) for (x = xa; x <= xb; x++) if (mask[y * w + x] === 254) mask[y * w + x] = 255;
    box.x0 = xa; box.x1 = xb; box.y0 = ya; box.y1 = yb;
  }

  /* the exact box of the nonzero mask pixels, searched inside the box the steps worked in; null when empty */
  function exactBox(mask, w, box) {
    var x0 = w, y0 = box.y1 + 1, x1 = -1, y1 = -1, x, y;
    for (y = box.y0; y <= box.y1; y++) {
      var o = y * w, a = -1, z = -1;
      for (x = box.x0; x <= box.x1; x++) if (mask[o + x]) { if (a < 0) a = x; z = x; }
      if (a < 0) continue;
      if (a < x0) x0 = a; if (z > x1) x1 = z; if (y < y0) y0 = y; y1 = y;
    }
    return x1 < 0 ? null : { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  function fill(alpha, w, h, x, y, opts) {
    var t0 = performance.now();
    opts = opts || {};
    var g = opts.gap === undefined ? 12 : opts.gap, thr = opts.thr || 64, near = opts.near || 40;
    var done = function (res) { CB.bucket.lastMs = performance.now() - t0; if (res) res.ms = CB.bucket.lastMs; return res; };
    if (!(x >= 0 && y >= 0 && x < w && y < h)) return done(null);
    x = Math.floor(x); y = Math.floor(y); /* a fractional tap inside the page is in the pixel it falls in */
    var n = w * h, b = ensure(n), orig = b.orig, closed = b.closed, mask = b.mask, i;
    for (i = 0; i < n; i++) orig[i] = alpha[i] >= thr ? 1 : 0;
    var r = g > 0 ? radius(g) : 0;
    if (g > 0) closing(b, w, h, r); else closed.set(orig);
    mask.fill(0);

    var sx = x, sy = y, box = null, stripe = false, t = y * w + x;
    if (orig[t]) { /* a tap on a line: the nearest paper pixel beside it */
      var p = nearest(orig, w, h, x, y, near);
      if (p < 0) return done(null);
      sy = (p / w) | 0; sx = p - sy * w;
    }
    if (!closed[sy * w + sx]) box = flood(b, w, h, sx, sy, closed, null);
    else {
      /* a pixel the closing added: fill without closing, kept only if it stays inside the closed mask (a thin stripe) */
      box = flood(b, w, h, sx, sy, orig, closed);
      if (box) stripe = true;
      else {
        mask.fill(0);
        var q = nearest(closed, w, h, x, y, near);
        if (q < 0) return done(null);
        var qy = (q / w) | 0;
        box = flood(b, w, h, q - qy * w, qy, closed, null);
      }
    }
    if (!box) return done(null);
    if (!stripe && g > 0) tips(b, w, h, box);
    grow(b, w, h, box);
    box = exactBox(mask, w, box);
    if (!box) return done(null);
    return done({ mask: mask, x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 });
  }

  CB.bucket = { fill: fill, lastMs: 0 };
})();
