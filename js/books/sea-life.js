/* Sea Life book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, both = d.both, star = d.star, bg = d.bg;

  /* ---------- small helpers for this book ---------- */
  var tr = function (x, y, s) { return 'translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : ''); };
  var f2 = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
  /* sandy sea floor from edge to edge, top near height y */
  var sand = function (y) { return P('M0 ' + (y + 8) + ' Q100 ' + (y - 10) + ' 200 ' + y + ' Q300 ' + (y + 10) + ' 400 ' + (y - 6) + ' L400 400 L0 400Z'); };
  /* a thick band along the curve fn(t), t from 0 to 1, width w0 at the start and w1 at the rounded end */
  var tube = function (fn, w0, w1, n) {
    n = n || 24;
    var L = [], Rt = [], i;
    for (i = 0; i <= n; i++) {
      var t = i / n, p = fn(t), q = fn(Math.min(1, t + 0.01)), o = fn(Math.max(0, t - 0.01));
      var dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2;
      L.push([p[0] - dy / l * w, p[1] + dx / l * w]); Rt.push([p[0] + dy / l * w, p[1] - dx / l * w]);
    }
    var e = fn(1), b = fn(0.97), ex = e[0] - b[0], ey = e[1] - b[1], el = Math.hypot(ex, ey) || 1, k = w1 * 0.9;
    var s = 'M' + f2(L[0]);
    for (i = 1; i <= n; i++) s += 'L' + f2(L[i]);
    s += 'Q' + f2([e[0] + ex / el * k, e[1] + ey / el * k]) + ' ' + f2(Rt[n]);
    for (i = n - 1; i >= 0; i--) s += 'L' + f2(Rt[i]);
    return P(s + 'Z');
  };
  /* a wavy seaweed blade standing at (x,y), h tall, w wide */
  var weed = function (x, y, h, w, ph) {
    return tube(function (t) { return [x + Math.sin(t * 5 + (ph || 0)) * 14, y - t * h]; }, w, w * 0.8);
  };
  /* a star with soft, rounded arms (a starfish) */
  var softStar = function (cx, cy, r1, r2, n, a0) {
    var pt = function (r, a) { var t = (a - 90 + (a0 || 0)) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    var rc = 2 * r1 - r2 * Math.cos(Math.PI / n), s = 'M' + f2(pt(r2, -180 / n));
    for (var i = 0; i < n; i++) s += 'Q' + f2(pt(rc, i * 360 / n)) + ' ' + f2(pt(r2, (i + 0.5) * 360 / n));
    return P(s + 'Z');
  };
  /* eyes, rosy cheeks and an open smile around a centre (x,y) */
  var face = function (x, y, gap, er, cr, w, h) {
    var t = y + er * 1.5, l = x - w / 2, r = x + w / 2;
    return [E(x - gap / 2, y, er, er * 1.2), E(x + gap / 2, y, er, er * 1.2),
      C(x - gap / 2 - er - cr, y + er * 1.3, cr), C(x + gap / 2 + er + cr, y + er * 1.3, cr),
      P('M' + l + ' ' + t + 'L' + r + ' ' + t + 'Q' + r + ' ' + (t + h) + ' ' + x + ' ' + (t + h) + 'Q' + l + ' ' + (t + h) + ' ' + l + ' ' + t + 'Z')];
  };
  /* a little fish facing left at (x,y): tail and body (two parts) */
  var fish = function (x, y, s, flip) {
    var t = (flip ? 'translate(' + (2 * x) + ' 0) scale(-1 1) ' : '') + tr(x, y, s);
    return [P('M16 0 L50 -24 Q42 0 50 24Z', t), E(0, 0, 28, 18, t)];
  };

  CB.addBook({
    id: 'sea-life', name: 'Sea Life', color: '#8fb5d6',
    pics: [

      /* 1 Whale (kept) */
      { id: 'sea-life-whale', name: 'Whale', kept: true, draw: function () {
        return [bg(), C(340, 62, 26), C(60, 110, 9), C(40, 80, 6),
          P('M118 152 Q100 110 80 100 Q108 104 120 126 Q122 96 140 78 Q134 108 130 152Z'),
          P('M290 200 L360 130 Q376 178 350 208 Q384 236 366 286 L290 236Z'),
          E(180, 220, 130, 82), P('M62 240 Q180 268 300 240 Q270 300 180 302 Q92 300 62 240Z'),
          P('M180 262 Q160 296 206 298 Q204 278 196 262Z'), C(110, 205, 10), C(108, 203, 4),
          P('M84 226 Q100 240 120 230 Q100 236 84 226Z'),
          P('M0 320 Q50 300 100 320 T200 320 T300 320 T400 320 L400 400 L0 400Z')];
      } },

      /* 2 Happy Fish (kept) */
      { id: 'sea-life-happy-fish', name: 'Happy Fish', kept: true, draw: function () {
        return [bg(), P('M0 345 Q100 322 200 342 T400 340 L400 400 L0 400Z'),
          P('M58 345 Q38 290 66 250 Q88 220 68 178 Q102 218 84 258 Q62 300 84 345Z'),
          P('M318 345 Q300 300 326 262 Q344 232 328 205 Q362 236 342 268 Q322 302 342 345Z'),
          star(160, 366, 20, 9, 5), P('M270 200 L342 150 L330 200 L342 250Z'),
          P('M150 148 Q192 96 240 152Z'), P('M168 252 Q192 292 222 254Z'),
          E(190, 200, 95, 60), P('M190 142 Q176 200 190 258 L210 257 Q196 200 210 143Z'),
          P('M228 148 Q216 200 228 252 L242 249 Q231 200 242 151Z'),
          C(132, 190, 13), C(129, 190, 5), C(92, 138, 10), C(76, 104, 7), C(96, 68, 12)];
      } },

      /* 3 Turtle (kept) */
      { id: 'sea-life-turtle', name: 'Turtle', kept: true, draw: function () {
        return [bg(), C(60, 60, 28), P('M0 300 Q200 280 400 300 L400 400 L0 400Z'),
          E(122, 282, 20, 26), E(272, 282, 20, 26), P('M84 258 L48 270 L84 272Z'), E(334, 232, 32, 26),
          P('M90 262 Q90 130 200 130 Q310 130 310 262Z'),
          P('M100 252 Q104 182 148 156 L166 206 L152 252Z'), P('M300 252 Q296 182 252 156 L234 206 L248 252Z'),
          P('M160 148 Q200 136 240 148 L226 198 L174 198Z'), P('M174 206 L226 206 L240 252 L160 252Z'),
          d.R(78, 250, 244, 22, 11), C(344, 226, 5), star(40, 350, 14, 6, 5), star(360, 355, 14, 6, 5)];
      } },

      /* 4 Starfish */
      { id: 'sea-life-starfish', name: 'Starfish', draw: function () {
        return [bg(), sand(330), weed(40, 400, 170, 26, 0), weed(364, 400, 150, 26, 2),
          C(330, 60, 14), C(356, 104, 12), C(60, 64, 13),
          P('M250 372 Q262 336 290 340 Q318 336 330 372Z'),
          softStar(200, 196, 150, 64, 5),
          C(200, 196, 54),
          d.dots(5, 104, 14, 0, 200, 196),
          face(200, 184, 40, 10, 10, 34, 20)];
      } },

      /* 5 Jellyfish */
      { id: 'sea-life-jellyfish', name: 'Jellyfish', draw: function () {
        var arm = function (x, ph) {
          return tube(function (t) { return [x + Math.sin(t * 7 + ph) * 12, 196 + t * 150]; }, 22, 18);
        };
        return [bg(), sand(340), E(60, 352, 40, 20), E(338, 360, 46, 22),
          C(56, 70, 14), C(84, 116, 12), C(344, 150, 13),
          arm(132, 0), arm(166, 1.5), arm(200, 3), arm(234, 4.5), arm(268, 6),
          P('M84 200 Q84 64 200 64 Q316 64 316 200Z'),
          P('M80 196 L320 196 L320 206 Q300 232 280 206 Q260 232 240 206 Q220 232 200 206 Q180 232 160 206 Q140 232 120 206 Q100 232 80 206Z'),
          C(118, 128, 14), C(282, 128, 14), C(200, 84, 13),
          face(200, 140, 52, 11, 11, 38, 22),
          fish(338, 284, 1.15)];
      } },

      /* 6 Crab */
      { id: 'sea-life-crab', name: 'Crab', draw: function () {
        var legs = function (y, a) { return both(R(30, y, 124, 24, 12, 'rotate(' + a + ' 150 ' + (y + 12) + ')')); };
        var claw = [P('M76 104 L112.4 83 A42 42 0 1 1 34 104Z'),
          P('M76 104 L34 104 A42 42 0 0 1 97 67.6Z')];
        return [bg(), sand(300), C(200, 52, 14), C(250, 36, 12),
          legs(258, -18), legs(294, 12),
          both(R(127, 116, 26, 134, 13, 'rotate(-26.6 140 250)')),
          both(claw[0]), both(claw[1]),
          both(R(158, 142, 18, 70, 9)), both(C(167, 142, 20)),
          E(200, 262, 112, 66),
          face(200, 244, 70, 10, 12, 44, 24),
          P('M30 372 Q40 340 70 344 Q96 344 104 372Z'), d.star(340, 360, 26, 13, 5)];
      } },

      /* 7 Octopus */
      { id: 'sea-life-octopus', name: 'Octopus', sw: 2.2, draw: function () {
        var arms = [], cups = [];
        [-1.2, -0.85, -0.5, -0.17, 0.17, 0.5, 0.85, 1.2].forEach(function (s, i) {
          var fn = function (t) {
            return [200 + s * 50 + s * 112 * t + Math.sin(t * 6 + i) * 10, 196 + t * (170 - 50 * Math.abs(s)) - Math.pow(t, 3) * 30 * Math.abs(s)];
          };
          arms.push(tube(fn, 34, 20));
          if (i >= 2 && i <= 5) cups.push(C(+fn(0.55)[0].toFixed(1), +fn(0.55)[1].toFixed(1), 9.5), C(+fn(0.82)[0].toFixed(1), +fn(0.82)[1].toFixed(1), 9.5));
        });
        return [bg(), sand(344), weed(30, 400, 190, 24, 1), weed(372, 400, 170, 24, 3),
          C(54, 60, 14), C(340, 52, 12), C(366, 96, 14),
          arms,
          E(200, 136, 96, 86),
          C(140, 96, 15), C(258, 92, 13), C(204, 66, 12),
          face(200, 146, 60, 13, 13, 42, 24),
          cups,
          P('M70 392 Q76 352 104 350 Q132 352 138 392Z'), d.star(320, 372, 22, 11, 5)];
      } },

      /* 8 Seahorse */
      { id: 'sea-life-seahorse', name: 'Seahorse', sw: 2.2, draw: function () {
        var tail = tube(function (t) {
          var a = -0.4 + 4.6 * t, r = 34 - 18 * t;
          return [196 + r * Math.cos(a), 330 + r * Math.sin(a)];
        }, 32, 16, 30);
        return [bg(), sand(350), weed(36, 400, 220, 24, 0), weed(84, 400, 150, 22, 2), weed(370, 400, 200, 24, 4),
          C(306, 60, 14), C(338, 100, 12), C(318, 140, 10.5), C(70, 50, 13), C(96, 92, 10.5), C(270, 36, 10.5),
          fish(338, 300, 0.8), C(326, 296, 9.5), fish(70, 270, 0.85, true), C(80, 266, 9),
          tail,
          P('M284 190 Q336 196 334 236 Q326 268 280 266Z'),
          P('M205 58 Q250 50 262 92 Q266 120 252 140 Q300 180 290 240 Q282 290 240 310 L205 300 Q160 280 160 230 Q160 180 196 150 Q178 140 172 128 L126 126 Q112 122 114 112 Q112 100 126 98 L170 98 Q170 64 205 58Z'),
          P('M196 150 Q178 164 169 185 L209 185 L236 150Z'), P('M169 185 Q161 205 160 230 L200 230 L209 185Z'),
          P('M160 230 Q161 254 171 272 L211 272 L200 230Z'), P('M171 272 Q182 292 205 300 L230 306 L211 272Z'),
          C(258, 196, 11), C(264, 236, 11), C(244, 270, 10),
          P('M196 60 L200 30 L218 56Z'), P('M220 56 L234 28 L242 64Z'), P('M242 68 L270 48 L262 90Z'),
          E(124, 112, 12, 16),
          E(212, 92, 13, 14), C(240, 120, 10),
          softStar(120, 372, 22, 11, 5), P('M276 384 Q290 350 316 352 Q342 356 344 384Z')];
      } },

      /* 9 Coral Reef */
      { id: 'sea-life-coral-reef', name: 'Coral Reef', sw: 2.2, draw: function () {
        var branch = function (x, y, h, a, w) {
          var t = 'rotate(' + a + ' ' + x + ' ' + y + ')';
          return R(x - w / 2, y - h, w, h + 10, w / 2, t);
        };
        var feeler = function (a) { return R(-9, -64, 18, 66, 9, 'translate(250 324) rotate(' + a + ')'); };
        return [bg(), C(60, 50, 13), C(92, 90, 11), C(340, 44, 12),
          weed(380, 360, 230, 22, 1),
          sand(330),
          E(64, 362, 70, 34), E(320, 372, 60, 26),
          branch(80, 330, 150, 0, 24), branch(78, 280, 80, -42, 20), branch(84, 250, 80, 38, 20),
          branch(160, 330, 120, 6, 22), branch(162, 290, 64, -40, 18), branch(170, 270, 60, 44, 18),
          P('M212 330 Q204 250 176 204 Q204 160 240 172 Q288 160 312 204 Q282 250 264 330Z'),
          feeler(-60), feeler(-30), feeler(0), feeler(30), feeler(60), E(250, 334, 40, 22),
          P('M330 370 Q348 330 372 336 Q392 344 388 370Z'), P('M328 370 L390 370 Q376 398 342 394Z'), C(358, 368, 9),
          softStar(132, 372, 24, 11, 5),
          fish(112, 112, 1), C(96, 108, 9.5),
          fish(264, 70, 0.9, true), C(278, 66, 9.5),
          fish(316, 150, 0.85), C(304, 146, 9.5),
          C(200, 120, 11), C(186, 90, 9), C(208, 60, 10)];
      } }
    ],

    /* bonus: Mermaid */
    bonus: { id: 'sea-life-mermaid', name: 'Mermaid', sw: 2, draw: function () {
      var X = 170, Y = 118, Rh = 46;
      var hp = function (u, v) { return (X + u * Rh).toFixed(1) + ' ' + (Y + v * Rh).toFixed(1); };
      var lock = P('M' + hp(0, -1.03) + 'Q' + hp(-1.06, -1.03) + ' ' + hp(-1.03, 0.06) + 'Q' + hp(-0.84, -0.34) + ' ' + hp(-0.52, -0.4) + 'Q' + hp(-0.2, -0.46) + ' ' + hp(0, -0.7) + 'Z');
      var lockR = P('M' + hp(0, -1.03) + 'Q' + hp(1.06, -1.03) + ' ' + hp(1.03, 0.06) + 'Q' + hp(0.84, -0.34) + ' ' + hp(0.52, -0.4) + 'Q' + hp(0.2, -0.46) + ' ' + hp(0, -0.7) + 'Z');
      var tm = Y + 0.3 * Rh;
      return [bg(), C(330, 52, 14), C(356, 92, 11), C(40, 140, 12), C(62, 100, 10),
        sand(344), weed(26, 400, 200, 22, 0), weed(376, 400, 160, 22, 2),
        fish(330, 180, 0.8), fish(60, 230, 0.85, true),
        E(200, 352, 150, 36), E(334, 364, 46, 22),
        P('M116 120 Q100 30 170 28 Q240 30 226 120 Q236 190 240 236 Q170 252 104 236 Q112 190 116 120Z'),
        P('M128 236 Q120 334 222 336 Q292 336 320 300 L298 282 Q270 302 228 298 Q212 274 212 236Z'),
        P('M300 284 Q326 248 370 258 Q352 284 340 302Z'), P('M316 300 Q358 298 374 334 Q342 332 322 316Z'),
        C(170, 270, 11), C(190, 306, 11), C(234, 316, 10.5), C(272, 311, 9),
        R(112, 180, 22, 70, 11, 'rotate(12 123 184)'), R(206, 180, 22, 70, 11, 'rotate(-12 217 184)'),

        P('M136 176 Q170 168 204 176 L210 244 Q170 256 130 244Z'),
        C(150, 196, 16), C(190, 196, 16),
        C(150, 174, 9.5), C(170, 178, 9.5), C(190, 174, 9.5),
        C(X, Y, Rh),
        lock, lockR,
        E(X - 0.34 * Rh, Y - 0.02 * Rh, 9, 11), E(X + 0.34 * Rh, Y - 0.02 * Rh, 9, 11),
        C(X - 0.6 * Rh, Y + 0.38 * Rh, 9), C(X + 0.6 * Rh, Y + 0.38 * Rh, 9),
        P('M' + (X - 14) + ' ' + tm + 'L' + (X + 14) + ' ' + tm + 'Q' + (X + 14) + ' ' + (tm + 18) + ' ' + X + ' ' + (tm + 18) + 'Q' + (X - 14) + ' ' + (tm + 18) + ' ' + (X - 14) + ' ' + tm + 'Z'),
        softStar(X + 36, Y - 46, 20, 10, 5),
        softStar(320, 376, 22, 11, 5)];
    } }
  });
})();
