/* Space book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, both = d.both;

  /* ---------- small helpers for this book ---------- */
  var tr = function (x, y, s) { return 'translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : ''); };
  var f1 = function (n) { return (+n).toFixed(1); };
  /* move a whole group of shapes: every shape gets the transform t in front of its own */
  var tf = function (list, t) {
    return list.flat(6).filter(Boolean).map(function (s) {
      var a = {};
      for (var k in s.a) a[k] = s.a[k];
      a.transform = s.a.transform ? t + ' ' + s.a.transform : t;
      return { t: s.t, a: a };
    });
  };
  /* a plump five-pointed star and a four-pointed twinkle */
  var star = function (x, y, r) { return d.star(x, y, r, r * 0.5, 5); };
  var twinkle = function (x, y, r) { return d.star(x, y, r, r * 0.5, 4); };
  /* a puffy cloud centred near (x,y), about 120 wide at s = 1 */
  var cloud = function (x, y, s) {
    return P('M-50 16 Q-66 16 -62 0 Q-58 -14 -42 -12 Q-40 -34 -16 -32 Q-2 -50 20 -36 Q42 -42 46 -18 Q64 -16 62 2 Q60 16 46 16Z', tr(x, y, s));
  };
  /* a circle of radius r with n round bumps k high (smoke puffs) */
  var bumpy = function (cx, cy, r, n, k) {
    var s = '';
    for (var i = 0; i <= n; i++) {
      var a = i / n * 2 * Math.PI - Math.PI / 2;
      if (!i) { s += 'M' + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); continue; }
      var m = (i - 0.5) / n * 2 * Math.PI - Math.PI / 2, r2 = r + 2 * k;
      s += 'Q' + f1(cx + r2 * Math.cos(m)) + ' ' + f1(cy + r2 * Math.sin(m)) + ' ' + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
    }
    return P(s + 'Z');
  };
  /* the band between heights y1 and y2 inside an ellipse (planet stripes) */
  var stripe = function (cx, cy, rx, ry, y1, y2) {
    var w = function (y) { return rx * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / ry, 2))); };
    return P('M' + f1(cx - w(y1)) + ' ' + y1 + 'L' + f1(cx + w(y1)) + ' ' + y1 + 'A' + rx + ' ' + ry + ' 0 0 1 ' + f1(cx + w(y2)) + ' ' + y2 +
      'L' + f1(cx - w(y2)) + ' ' + y2 + 'A' + rx + ' ' + ry + ' 0 0 1 ' + f1(cx - w(y1)) + ' ' + y1 + 'Z');
  };
  /* a crescent moon */
  var moon = function (x, y, r) {
    return P('M' + x + ' ' + (y - r) + 'A' + r + ' ' + r + ' 0 1 0 ' + f1(x + r * 0.9) + ' ' + f1(y + r * 0.45) +
      'A' + f1(r * 0.8) + ' ' + f1(r * 0.8) + ' 0 1 1 ' + x + ' ' + (y - r) + 'Z');
  };
  /* a planet of radius r with a tilted ring (outer half-width ro, inner ri): back ring, planet, front ring.
     Extra shapes for the planet's face go between, in 'mid'. */
  var ringed = function (cx, cy, r, ro, ri, tilt, mid, oy, iy) {
    var t = 'rotate(' + tilt + ' ' + cx + ' ' + cy + ')';
    oy = oy || ro * 0.28; iy = iy || ri * 0.24;
    var back = P('M' + (cx - ro) + ' ' + cy + 'A' + ro + ' ' + f1(oy) + ' 0 1 0 ' + (cx + ro) + ' ' + cy + 'A' + ro + ' ' + f1(oy) + ' 0 1 0 ' + (cx - ro) + ' ' + cy +
      'ZM' + (cx - ri) + ' ' + cy + 'A' + ri + ' ' + f1(iy) + ' 0 1 1 ' + (cx + ri) + ' ' + cy + 'A' + ri + ' ' + f1(iy) + ' 0 1 1 ' + (cx - ri) + ' ' + cy + 'Z', t);
    var front = P('M' + (cx - ro) + ' ' + cy + 'A' + ro + ' ' + f1(oy) + ' 0 0 0 ' + (cx + ro) + ' ' + cy + 'L' + (cx + ri) + ' ' + cy +
      'A' + ri + ' ' + f1(iy) + ' 0 0 1 ' + (cx - ri) + ' ' + cy + 'Z', t);
    return [back, C(cx, cy, r), mid || [], front];
  };
  /* a friendly eye, and an open smile whose flat top is centred at (x,y) */
  var eye = function (x, y, s) { s = s || 1; return E(x, y, 11.5 * s, 13 * s); };
  var smile = function (x, y, w, h) {
    var l = x - w / 2, r = x + w / 2;
    return P('M' + l + ' ' + y + 'L' + r + ' ' + y + 'Q' + r + ' ' + (y + h) + ' ' + x + ' ' + (y + h) + 'Q' + l + ' ' + (y + h) + ' ' + l + ' ' + y + 'Z');
  };
  var ground = function (y) { return P('M0 ' + y + ' Q200 ' + (y - 30) + ' 400 ' + y + ' L400 400 L0 400Z'); };
  /* an upright rocket, nose at (200,40), nozzle bottom near y = 318; flames adds three flames below */
  var rocket = function (flames, small) {
    var o = [both(P('M152 222 Q108 246 98 322 L156 298Z')),
      P('M150 300 L150 150 Q150 70 200 40 Q250 70 250 150 L250 300Z'),
      P('M154 112 Q168 64 200 40 Q232 64 246 112 Q200 124 154 112Z'),
      R(150, 246, 100, 28)];
    if (small) return o.concat(C(200, 176, 34));
    o.push(C(200, 172, 40), C(200, 172, 22),
      P('M188 256 L212 256 L220 326 L180 326Z'),
      R(164, 296, 72, 26, 6));
    if (flames) o.push(P('M160 322 Q140 364 200 398 Q260 364 240 322Z'), P('M176 322 Q166 352 200 380 Q234 352 224 322Z'), P('M188 322 Q186 342 200 358 Q214 342 212 322Z'));
    return o;
  };

  CB.addBook({ id: 'space', name: 'Space', color: '#7d86c4', pics: [

    /* 1 Shooting Star */
    { id: 'space-shooting-star', name: 'Shooting Star', draw: function () {
      return [d.bg(),
        [213, 225, 237].map(function (a) { return d.petal(40, 270, 26, a, 250, 150); }),
        star(250, 150, 108),
        eye(228, 140), eye(272, 140), C(212, 172, 11), C(288, 172, 11), smile(250, 162, 42, 24),
        star(64, 66, 28), star(350, 310, 28), star(200, 362, 22),
        moon(60, 200, 36)];
    } },

    /* 2 Moon */
    { id: 'space-moon', name: 'Moon', draw: function () {
      return [d.bg(), cloud(310, 362, 0.7), cloud(90, 360, 0.6),
        moon(230, 200, 160),
        C(150, 110, 14), C(130, 300, 16),
        eye(106, 196), C(126, 236, 12), smile(124, 248, 34, 20),
        star(310, 70, 28), star(354, 180, 26), star(256, 140, 24), star(320, 270, 24)];
    } },

    /* 3 Ringed Planet */
    { id: 'space-ringed-planet', name: 'Ringed Planet', draw: function () {
      return [d.bg(),
        ringed(200, 200, 104, 188, 132, -14, [stripe(200, 200, 104, 104, 112, 136),
          both(eye(166, 172)), both(C(146, 206, 12)), smile(200, 196, 46, 26)]),
        star(56, 60, 28), star(344, 64, 26), star(60, 330, 26), star(330, 340, 28),
        C(86, 168, 20)];
    } },

    /* 4 Rocket */
    { id: 'space-rocket', name: 'Rocket', draw: function () {
      return [d.bg(),
        star(50, 60, 26), star(110, 180, 26), star(340, 360, 26), star(250, 34, 26), twinkle(360, 220, 30),
        C(320, 90, 40), stripe(320, 90, 40, 40, 78, 100),
        bumpy(70, 340, 34, 7, 6), bumpy(140, 380, 26, 6, 5),
        tf(rocket(true), 'rotate(28 200 220)')];
    } },

    /* 5 Friendly Alien */
    { id: 'space-friendly-alien', name: 'Friendly Alien', draw: function () {
      return [d.bg(), star(50, 50, 26), star(350, 60, 26), twinkle(354, 250, 30),
        ground(340), E(60, 372, 30, 12), E(320, 380, 34, 12),
        both(R(144, 32, 20, 80, 10, 'rotate(-22 154 110)')), both(C(132, 40, 18)),
        both(R(162, 300, 32, 62, 14)), both(E(166, 366, 32, 15)),
        both(E(110, 220, 17, 48, 'rotate(-35 110 220)')), both(C(84, 180, 18)),
        E(200, 262, 68, 68), E(200, 274, 38, 40),
        E(200, 150, 96, 74),
        C(150, 144, 26), C(250, 144, 26), C(200, 112, 28),
        C(150, 148, 12), C(250, 148, 12), C(200, 116, 13),
        smile(200, 178, 62, 30)];
    } },

    /* 6 Flying Saucer */
    { id: 'space-flying-saucer', name: 'Flying Saucer', draw: function () {
      return [d.bg(), star(50, 50, 26), star(350, 320, 26), twinkle(40, 250, 30),
        C(330, 70, 38), stripe(330, 70, 38, 38, 58, 80),
        ground(350), E(70, 382, 32, 11), E(330, 388, 30, 10),
        P('M150 230 L250 230 L336 360 L64 360Z'),
        E(200, 246, 72, 22),
        C(200, 160, 72),
        E(200, 160, 36, 34), C(200, 112, 13), E(184, 154, 11, 13), E(216, 154, 11, 13),
        E(200, 206, 152, 40),
        C(108, 208, 13), C(154, 218, 13), C(200, 222, 13), C(246, 218, 13), C(292, 208, 13)];
    } },

    /* 7 Astronaut */
    { id: 'space-astronaut', name: 'Astronaut', sw: 2.2, draw: function () {
      return [d.bg(), star(46, 44, 20), star(140, 40, 20), star(40, 180, 20), star(376, 250, 20), twinkle(260, 34, 24),
        C(336, 72, 42), P('M310 52 Q326 40 340 52 Q346 68 330 74 Q312 76 310 52Z'), P('M336 92 Q352 80 366 90 Q368 106 350 108 Q336 106 336 92Z'),
        ground(326), E(60, 366, 32, 12), E(200, 384, 36, 10), E(350, 360, 28, 10),
        R(318, 150, 14, 190, 7), R(332, 156, 60, 42, 4), C(362, 177, 12),
        R(128, 170, 144, 116, 22),
        both(R(160, 280, 36, 56, 14)), both(R(148, 324, 54, 30, 12)),
        R(146, 180, 108, 120, 40),
        R(146, 268, 108, 22, 8),
        R(170, 204, 60, 46, 8), C(187, 227, 8.5), C(213, 227, 8.5),
        R(92, 118, 34, 92, 17, 'rotate(32 109 200)'), R(254, 190, 34, 88, 17, 'rotate(-18 271 200)'),
        C(70, 128, 19), C(296, 274, 19),
        C(200, 118, 70), both(R(122, 98, 18, 44, 8)), E(200, 122, 50, 40), E(182, 104, 13, 8, 'rotate(-30 182 104)')];
    } },

    /* 8 Solar System */
    { id: 'space-solar-system', name: 'Solar System', sw: 2.2, draw: function () {
      return [d.bg(),
        [24, 57, 90, 123, 156].map(function (a) { return d.petal(96, 156, 18, a, -30, 200); }), C(-30, 200, 110),
        star(130, 40, 20), star(230, 360, 20), star(380, 300, 20), star(250, 220, 20), twinkle(130, 350, 24), twinkle(380, 30, 24), twinkle(170, 210, 24),
        C(118, 110, 15),
        C(150, 280, 22), stripe(150, 280, 22, 22, 272, 288),
        C(200, 136, 28), P('M182 124 Q192 112 204 120 Q206 136 192 140 Q180 138 182 124Z'), P('M206 146 Q220 140 224 152 Q218 162 206 158Z'),
        C(236, 300, 22), C(242, 294, 9),
        C(282, 128, 44), stripe(282, 128, 44, 44, 102, 116), stripe(282, 128, 44, 44, 138, 152), E(296, 145, 10, 7),
        ringed(312, 262, 30, 66, 40, -18, null, 26, 9),
        C(356, 46, 18), C(366, 190, 22)];
    } },

    /* 9 Moon Base */
    { id: 'space-moon-base', name: 'Moon Base', sw: 2.2, draw: function () {
      return [d.bg(), star(170, 40, 20), star(250, 80, 20), star(30, 160, 20), twinkle(380, 40, 24), twinkle(214, 160, 24),
        C(76, 70, 42), P('M52 52 Q66 40 80 52 Q86 68 70 74 Q52 76 52 52Z'), P('M80 92 Q96 80 108 90 Q110 106 92 108 Q78 106 80 92Z'),
        P('M-10 260 Q80 200 170 250 Q260 190 410 250 L410 300 L-10 300Z'),
        ground(290), E(330, 360, 34, 12), E(220, 388, 30, 10), E(40, 300, 22, 8),
        tf(rocket(false, true), 'translate(242 104) scale(0.56)'),
        R(132, 150, 16, 70, 6), P('M110 130 Q118 182 170 172 Q150 140 110 130Z', 'rotate(-10 140 150)'), C(136, 146, 9),
        R(214, 254, 40, 22, 8),
        P('M60 286 A80 80 0 0 1 220 286Z'), R(116, 240, 44, 46, 18), C(90, 256, 13), C(188, 256, 13), R(52, 280, 176, 18, 8),
        P('M232 280 A44 44 0 0 1 320 280Z'), C(276, 256, 13), R(226, 274, 100, 16, 8),
        R(70, 318, 124, 34, 12), R(140, 296, 46, 28, 8),
        C(92, 360, 18), C(132, 360, 18), C(172, 360, 18),
        R(250, 300, 16, 70, 6), P('M266 304 L312 310 L312 332 L266 338Z')];
    } }

  ],

  /* bonus: Rocket Launch */
  bonus: { id: 'space-rocket-launch', name: 'Rocket Launch', sw: 2, draw: function () {
    return [d.bg(), moon(340, 60, 34), star(40, 40, 20), star(250, 30, 20), star(370, 150, 20), star(150, 30, 20), twinkle(320, 230, 24), twinkle(90, 220, 24),
      ground(352),
      R(50, 70, 20, 280, 6), R(104, 70, 20, 280, 6),
      R(70, 110, 34, 16), R(70, 170, 34, 16), R(70, 230, 34, 16), R(70, 290, 34, 16),
      R(124, 150, 60, 18, 6), R(40, 54, 94, 20, 8), R(78, 12, 14, 44, 5), P('M92 12 L134 26 L92 42Z'),
      R(140, 318, 160, 24, 8),
      tf(rocket(true), 'translate(20 30) scale(0.9)'),
      bumpy(120, 362, 34, 7, 6), bumpy(310, 360, 36, 7, 6), bumpy(200, 380, 30, 6, 6), bumpy(40, 380, 26, 6, 5), bumpy(380, 384, 26, 6, 5)];
  } }
  });
})();
