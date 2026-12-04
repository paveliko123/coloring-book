/* Stickers for the drawing book (ST-8 S-3, D-11 C): about 20 colorful stickers drawn in code, no image files, nothing from a film,
   show or book. Each one is drawn in a box 100 units wide centered on (0, 0); draw() scales that to the width asked for.
   CB.stickers = { LIST: [{ id, name }], SIZES: [{ name, share }], draw(ctx, index, cx, cy, width) } */
(function () {
  'use strict';
  var CB = window.CB = window.CB || {};
  var INK = '#3a2e28', LW = 3.4;

  /* shapes are filled first and outlined on the outside only, so overlapping parts of one shape show no inner lines */
  function blob(c, fill, fn) {
    c.beginPath(); fn(c);
    c.lineWidth = LW * 2; c.strokeStyle = INK; c.stroke();
    c.fillStyle = fill; c.fill();
  }
  function circ(c, x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }
  function dot(c, x, y, r, fill) { blob(c, fill, function (c) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); }); }
  function ell(c, x, y, rx, ry, fill, rot) { blob(c, fill, function (c) { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }); }
  function poly(c, pts, fill) {
    blob(c, fill, function (c) { c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); });
  }
  function line(c, pts, width, col) {
    c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.lineWidth = width || LW; c.strokeStyle = col || INK; c.stroke();
  }
  function eyes(c, x, y, gap, r) { dot2(c, x - gap, y, r); dot2(c, x + gap, y, r); }
  function dot2(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); }
  function smile(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = LW * 0.8; c.strokeStyle = INK; c.stroke(); }
  function shine(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); }
  function starPts(cx, cy, r1, r2, n) {
    var p = [];
    for (var i = 0; i < n * 2; i++) { var r = i % 2 ? r2 : r1, a = (-90 + i * 180 / n) * Math.PI / 180; p.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    return p;
  }

  var LIST = [
    ['heart', function (c) {
      blob(c, '#ec407a', function (c) {
        c.moveTo(0, -14); c.bezierCurveTo(0, -42, -44, -42, -44, -10); c.bezierCurveTo(-44, 16, -14, 28, 0, 42);
        c.bezierCurveTo(14, 28, 44, 16, 44, -10); c.bezierCurveTo(44, -42, 0, -42, 0, -14); c.closePath();
      });
      shine(c, -24, -16, 7, 11, 0.6);
    }],
    ['star', function (c) { poly(c, starPts(0, 3, 46, 20, 5), '#fdd835'); shine(c, -10, -10, 6, 9, 0.5); }],
    ['flower', function (c) {
      for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; ell(c, Math.cos(a) * 26, Math.sin(a) * 26, 17, 17, '#f06292'); }
      dot(c, 0, 0, 15, '#fdd835');
    }],
    ['butterfly', function (c) {
      ell(c, -22, -16, 22, 18, '#ab47bc', -0.5); ell(c, 22, -16, 22, 18, '#ab47bc', 0.5);
      ell(c, -17, 20, 16, 14, '#26c6da', 0.5); ell(c, 17, 20, 16, 14, '#26c6da', -0.5);
      line(c, [-3, -26, -14, -44], LW); line(c, [3, -26, 14, -44], LW);
      ell(c, 0, 2, 6, 28, '#4e342e');
    }],
    ['sun', function (c) {
      for (var i = 0; i < 10; i++) {
        var a = i * Math.PI / 5, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
        poly(c, [ca * 28 + px * 7, sa * 28 + py * 7, ca * 47, sa * 47, ca * 28 - px * 7, sa * 28 - py * 7], '#fb8c00');
      }
      dot(c, 0, 0, 29, '#fdd835'); eyes(c, 0, -4, 10, 3.2); smile(c, 0, 4, 12);
    }],
    ['cloud', function (c) {
      blob(c, '#e3f1f8', function (c) {
        circ(c, -14, -4, 18); circ(c, 22, 8, 12); circ(c, 8, -10, 20); circ(c, -26, 12, 16);
        c.rect(-26, 8, 52, 20);
      });
      shine(c, -18, -12, 6, 4, -0.5);
    }],
    ['rainbow', function (c) {
      var cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#7e57c2'];
      c.save(); c.lineCap = 'butt';
      c.beginPath(); c.arc(0, 22, 33, Math.PI, 0); c.lineWidth = 6 * cols.length + LW * 2; c.strokeStyle = INK; c.stroke();
      c.restore();
      for (var i = 0; i < cols.length; i++) { c.beginPath(); c.arc(0, 22, 33 - i * 6, Math.PI, 0); c.lineWidth = 6.2; c.strokeStyle = cols[i]; c.stroke(); }
      dot(c, -33, 26, 11, '#fff'); dot(c, 33, 26, 11, '#fff');
    }],
    ['crown', function (c) {
      poly(c, [-38, 26, -42, -22, -20, 0, 0, -30, 20, 0, 42, -22, 38, 26], '#fdd835');
      c.beginPath(); c.rect(-38, 14, 76, 12); c.fillStyle = '#fb8c00'; c.fill();
      dot(c, 0, 4, 5, '#e53935'); dot(c, -20, 8, 4, '#1e88e5'); dot(c, 20, 8, 4, '#43a047');
      dot(c, -42, -24, 4, '#e53935'); dot(c, 0, -32, 4, '#e53935'); dot(c, 42, -24, 4, '#e53935');
    }],
    ['cat', function (c) {
      poly(c, [-38, -6, -34, -44, -10, -26], '#f2c38b'); poly(c, [38, -6, 34, -44, 10, -26], '#f2c38b');
      ell(c, 0, 4, 42, 34, '#f2c38b');
      poly(c, [-31, -26, -29, -36, -19, -29], '#f4a6c8'); poly(c, [31, -26, 29, -36, 19, -29], '#f4a6c8');
      eyes(c, 0, -2, 17, 4.4); poly(c, [-5, 10, 5, 10, 0, 16], '#ec407a');
      line(c, [0, 16, 0, 20], 3); smile(c, -6, 17, 6); smile(c, 6, 17, 6);
      line(c, [-26, 14, -44, 10], 2.6); line(c, [-26, 20, -44, 22], 2.6); line(c, [26, 14, 44, 10], 2.6); line(c, [26, 20, 44, 22], 2.6);
    }],
    ['dog', function (c) {
      ell(c, -38, -2, 11, 26, '#8a5a44', 0.25); ell(c, 38, -2, 11, 26, '#8a5a44', -0.25);
      ell(c, 0, 0, 34, 38, '#c9a27e');
      ell(c, 0, 16, 18, 14, '#f2e2c8');
      eyes(c, 0, -8, 14, 4.4); ell(c, 0, 8, 7, 5, '#3a2e28');
      line(c, [0, 13, 0, 20], 3); smile(c, -6, 20, 6); smile(c, 6, 20, 6);
    }],
    ['fish', function (c) {
      poly(c, [24, 0, 48, -22, 48, 22], '#fb8c00');
      ell(c, -2, 0, 36, 24, '#26c6da');
      poly(c, [-4, -22, 10, -36, 14, -18], '#1e88e5');
      dot(c, -20, -5, 6, '#fff'); dot2(c, -19, -5, 3);
      line(c, [-33, 8, -26, 12], 3); line(c, [6, -12, 6, 12], 2.6);
    }],
    ['bird', function (c) {
      poly(c, [30, -10, 48, -4, 30, 4], '#fb8c00');
      poly(c, [-30, 6, -50, 22, -34, 24, -46, 36, -22, 28], '#1565c0');
      ell(c, 0, 4, 34, 30, '#1e88e5');
      ell(c, 2, 12, 18, 14, '#bbdefb');
      ell(c, -12, 4, 17, 10, '#1565c0', -0.3);
      dot(c, 16, -10, 6.5, '#fff'); dot2(c, 17.5, -10, 3.2);
    }],
    ['apple', function (c) {
      blob(c, '#e53935', function (c) { circ(c, -14, -4, 28); circ(c, 14, -4, 28); });
      line(c, [0, -26, 4, -42], 4.4, '#4e342e');
      poly(c, [4, -36, 22, -46, 26, -32, 12, -28], '#43a047');
      shine(c, -20, -12, 5, 10, 0.4);
    }],
    ['cupcake', function (c) {
      poly(c, [-28, 4, 28, 4, 20, 42, -20, 42], '#e8b88f');
      line(c, [-14, 6, -10, 40], 2.6); line(c, [0, 6, 0, 40], 2.6); line(c, [14, 6, 10, 40], 2.6);
      blob(c, '#f4a6c8', function (c) {
        circ(c, -20, -8, 14); circ(c, 20, -8, 14); circ(c, 0, -22, 14); c.rect(-34, -10, 68, 16);
      });
      dot(c, 0, -42, 6, '#e53935'); line(c, [0, -48, 5, -54], 3);
    }],
    ['balloon', function (c) {
      poly(c, [-6, 34, 6, 34, 0, 26], '#ec407a');
      line(c, [0, 34, 6, 42, -4, 48], 2.6);
      ell(c, 0, -8, 30, 36, '#ec407a');
      shine(c, -14, -22, 6, 11, 0.5);
    }],
    ['rocket', function (c) {
      poly(c, [-14, 22, -36, 40, -30, 6], '#e53935'); poly(c, [14, 22, 36, 40, 30, 6], '#e53935');
      poly(c, [-9, 36, 0, 54, 9, 36], '#fb8c00');
      blob(c, '#f5f5f5', function (c) { c.moveTo(0, -48); c.bezierCurveTo(30, -26, 24, 12, 16, 38); c.lineTo(-16, 38); c.bezierCurveTo(-24, 12, -30, -26, 0, -48); c.closePath(); });
      blob(c, '#e53935', function (c) { c.moveTo(0, -48); c.bezierCurveTo(14, -38, 20, -28, 22, -20); c.lineTo(-22, -20); c.bezierCurveTo(-20, -28, -14, -38, 0, -48); c.closePath(); });
      dot(c, 0, 0, 10, '#7fb3d5');
    }],
    ['moon', function (c) {
      blob(c, '#fdd835', function (c) { circ(c, 0, 0, 42); c.moveTo(52, -8); c.arc(18, -8, 34, 0, Math.PI * 2, true); });
      dot2(c, -22, -6, 3); smile(c, -22, 6, 6);
    }],
    ['tree', function (c) {
      poly(c, [-8, 44, -6, 6, 6, 6, 8, 44], '#8a5a44');
      blob(c, '#43a047', function (c) {
        circ(c, -24, -10, 20); circ(c, 24, -10, 20); circ(c, 0, -26, 24); circ(c, 0, 4, 20);
      });
      dot(c, -12, -6, 4, '#e53935'); dot(c, 14, -14, 4, '#e53935'); dot(c, 2, -30, 4, '#e53935');
    }],
    ['ladybug', function (c) {
      dot(c, 0, -34, 18, '#1a1a1a');
      line(c, [-6, -50, -14, -60], 3); line(c, [6, -50, 14, -60], 3);
      dot(c, 0, 4, 38, '#e53935');
      line(c, [0, -34, 0, 42], 3);
      dot2(c, -18, -6, 6); dot2(c, 18, -6, 6); dot2(c, -20, 18, 5); dot2(c, 20, 18, 5); dot2(c, -8, 30, 4); dot2(c, 8, 30, 4);
    }],
    ['gift', function (c) {
      c.beginPath(); c.rect(-36, -10, 72, 50); c.lineWidth = LW * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#26c6da'; c.fill();
      c.beginPath(); c.rect(-42, -26, 84, 20); c.lineWidth = LW * 2; c.stroke(); c.fillStyle = '#00acc1'; c.fill();
      c.beginPath(); c.rect(-7, -26, 14, 66); c.fillStyle = '#ec407a'; c.fill();
      ell(c, -14, -36, 14, 9, '#ec407a', -0.4); ell(c, 14, -36, 14, 9, '#ec407a', 0.4);
      dot(c, 0, -30, 6, '#f06292');
    }]
  ];

  var SIZES = [{ name: 'Small', share: 0.10 }, { name: 'Medium', share: 0.18 }, { name: 'Large', share: 0.28 }];

  /* draws sticker `index` centered on (cx, cy), `width` wide */
  function draw(ctx, index, cx, cy, width) {
    var s = LIST[index]; if (!s) return;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(width / 100, width / 100);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    s[1](ctx);
    ctx.restore();
  }

  CB.stickers = { LIST: LIST.map(function (s) { return { id: s[0], name: s[0] }; }), SIZES: SIZES, draw: draw };
})();
