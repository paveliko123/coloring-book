/* Dinosaurs book: nine pictures that get harder group by group, and a bonus.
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
  /* a puffy cloud centred near (x,y), about 120 wide at s = 1 */
  var cloud = function (x, y, s) {
    return P('M-50 16 Q-66 16 -62 0 Q-58 -14 -42 -12 Q-40 -34 -16 -32 Q-2 -50 20 -36 Q42 -42 46 -18 Q64 -16 62 2 Q60 16 46 16Z', tr(x, y, s));
  };
  /* a circle of radius r with n round bumps k high (frills, smoke puffs, bushes) */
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
  /* the band between heights y1 and y2 inside an ellipse (belly stripes) */
  var stripe = function (cx, cy, rx, ry, y1, y2) {
    var w = function (y) { return rx * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / ry, 2))); };
    return P('M' + f1(cx - w(y1)) + ' ' + y1 + 'L' + f1(cx + w(y1)) + ' ' + y1 + 'A' + rx + ' ' + ry + ' 0 0 1 ' + f1(cx + w(y2)) + ' ' + y2 +
      'L' + f1(cx - w(y2)) + ' ' + y2 + 'A' + rx + ' ' + ry + ' 0 0 1 ' + f1(cx - w(y1)) + ' ' + y1 + 'Z');
  };
  /* a friendly eye, and an open smile whose flat top is centred at (x,y) */
  var eye = function (x, y, s) { s = s || 1; return E(x, y, 11.5 * s, 13 * s); };
  var smile = function (x, y, w, h) {
    var l = x - w / 2, r = x + w / 2;
    return P('M' + l + ' ' + y + 'L' + r + ' ' + y + 'Q' + r + ' ' + (y + h) + ' ' + x + ' ' + (y + h) + 'Q' + l + ' ' + (y + h) + ' ' + l + ' ' + y + 'Z');
  };
  /* a palm tree with its trunk foot at (x,y), about 150 tall at s = 1 */
  var palm = function (x, y, s) {
    return tf([P('M-12 0 Q-14 -70 2 -140 L18 -138 Q8 -70 12 0Z'),
      d.ring(4, function (a) { return d.petal(4, 72, 22, a, 10, -140); }, 45)], tr(x, y, s));
  };
  /* a five-petal flower (six parts) */
  var flower = function (x, y) { return [d.ring(5, function (a) { return d.petal(8, 32, 13, a, x, y); }), C(x, y, 10)]; };
  var ground = function (y) { return P('M0 ' + y + ' Q200 ' + (y - 30) + ' 400 ' + y + ' L400 400 L0 400Z'); };

  /* the baby dinosaur, facing right (es makes the face bigger when the dino is drawn small) */
  var babyDino = function (es) {
    es = es || 1;
    return [P('M130 250 Q70 262 36 318 Q28 336 50 330 Q96 314 150 300Z'),
      d.petal(55, 104, 24, -52, 185, 255), d.petal(55, 106, 24, -18, 185, 255), d.petal(55, 102, 24, 16, 185, 255),
      R(232, 168, 62, 110, 30),
      E(185, 255, 80, 65),
      R(118, 285, 50, 78, 24), R(214, 288, 48, 74, 22),
      E(222, 264, 40, 44),
      E(262, 250, 16, 28, 'rotate(-35 262 250)'),
      E(282, 150, 70, 58),
      eye(300, 134, 1.1 * es), C(264, 174, 11 * es), smile(322, 166, 34, 22 * es)];
  };
  /* the long-neck dinosaur, facing right */
  var longNeck = function (es, spots) {
    es = es || 1;
    var o = [P('M110 236 Q50 250 12 304 Q70 296 124 284Z'),
      R(104, 262, 38, 84, 18), R(216, 262, 38, 84, 18),
      P('M236 236 Q262 160 280 96 L326 106 Q306 176 304 256Z'),
      E(185, 245, 98, 62),
      R(140, 272, 44, 88, 20), R(254, 272, 44, 88, 20),
      E(318, 86, 42, 28, 'rotate(-12 318 86)'),
      eye(326, 78, es), C(346, 98, 11 * es)];
    return o.concat([C(150, 226, 16), C(204, 214, 16), C(208, 262, 18)].slice(0, spots === undefined ? 3 : spots));
  };

  CB.addBook({ id: 'dinosaurs', name: 'Dinosaurs', color: '#6fb3a8', pics: [

    /* 1 Dino Egg */
    { id: 'dinosaurs-dino-egg', name: 'Dino Egg', draw: function () {
      return [d.bg(), C(64, 64, 32), cloud(320, 70, 0.8),
        ground(334),
        C(200, 140, 62),
        both(eye(176, 132)), both(C(158, 160, 11)), smile(200, 158, 40, 22),
        P('M134 104 L154 90 L172 108 L192 86 L212 106 L232 86 L250 102 L266 96 Q262 40 200 38 Q138 40 134 104Z', 'rotate(-14 200 80)'),
        P('M100 200 L124 182 L148 204 L174 180 L200 204 L226 180 L252 204 L276 182 L300 200 C312 300 270 370 200 370 C130 370 88 300 100 200Z'),
        C(150, 248, 18), C(254, 246, 17), C(204, 290, 18),
        P('M60 310 Q200 350 340 310 Q352 340 330 362 Q200 398 70 362 Q48 340 60 310Z')];
    } },

    /* 2 Baby Dino */
    { id: 'dinosaurs-baby-dino', name: 'Baby Dino', draw: function () {
      return [d.bg(), C(62, 62, 30), ground(344), babyDino()];
    } },

    /* 3 Long Neck */
    { id: 'dinosaurs-long-neck', name: 'Long Neck', draw: function () {
      return [d.bg(), C(64, 64, 30), cloud(190, 70, 0.75), ground(340), longNeck(1, 2)];
    } },

    /* 4 Stegosaurus */
    { id: 'dinosaurs-stegosaurus', name: 'Stegosaurus', draw: function () {
      return [d.bg(), C(62, 60, 30), cloud(330, 56, 0.7), ground(344),
        P('M110 250 Q60 250 22 212 Q18 252 48 278 Q80 300 124 296Z'),
        d.petal(0, 44, 14, -12, 42, 228), d.petal(0, 44, 14, 8, 74, 242),
        [-62, -40, -18, 4, 26, 48].map(function (a, i) { return d.petal(50, i % 2 ? 118 : 128, 26, a, 196, 268); }),
        R(104, 284, 40, 70, 18), R(226, 284, 40, 70, 18),
        E(196, 268, 110, 62),
        R(134, 292, 46, 66, 20), R(258, 290, 46, 66, 20),
        E(318, 288, 42, 30, 'rotate(15 318 288)'),
        eye(326, 280), C(344, 304, 11),
        C(150, 250, 16), C(206, 242, 16), C(200, 290, 14)];
    } },

    /* 5 Triceratops */
    { id: 'dinosaurs-triceratops', name: 'Triceratops', draw: function () {
      return [d.bg(), C(62, 60, 30), cloud(170, 64, 0.7), ground(346),
        P('M90 250 Q40 262 12 300 Q60 298 100 290Z'),
        R(86, 270, 40, 80, 18), R(196, 274, 40, 78, 18),
        E(165, 260, 100, 66),
        R(118, 280, 46, 82, 20), R(222, 284, 46, 78, 20),
        C(118, 238, 16), C(174, 226, 14), C(160, 278, 16),
        bumpy(270, 190, 66, 10, 8), C(270, 190, 42),
        E(312, 236, 56, 42, 'rotate(20 312 236)'),
        P('M352 238 Q386 248 382 284 Q362 282 342 266Z'),
        P('M346 230 Q356 204 376 194 Q378 222 366 244Z'),
        P('M276 204 Q290 158 332 132 Q312 176 302 214Z'), P('M292 210 Q318 168 374 150 Q342 186 318 224Z'),
        eye(316, 226), C(322, 258, 11)];
    } },

    /* 6 T-Rex */
    { id: 'dinosaurs-t-rex', name: 'T-Rex', draw: function () {
      /* faces left: the head is drawn mirrored */
      var hm = 'translate(480 0) scale(-1 1)';
      return [d.bg(), C(338, 56, 30), cloud(62, 54, 0.6), ground(352),
        palm(56, 360, 0.9),
        P('M268 214 C326 226 366 272 398 334 C346 324 300 306 262 296Z'),
        d.petal(60, 104, 18, 30, 236, 236), d.petal(60, 106, 18, 56, 236, 236), d.petal(60, 100, 18, 82, 236, 236),
        R(192, 286, 38, 72, 18),
        R(140, 178, 48, 26, 13, 'rotate(18 186 191)'),
        E(236, 236, 70, 86, 'rotate(-18 236 236)'),
        E(214, 252, 32, 58, 'rotate(-18 214 252)'),
        C(270, 196, 12), C(290, 234, 12),
        E(262, 292, 42, 48),
        P('M246 318 L280 318 L284 346 Q286 360 270 360 L222 360 Q206 360 210 349 Q214 340 238 340Z'),
        R(148, 208, 44, 20, 10, 'rotate(28 190 218)'),
        P('M196 112 Q196 54 268 54 Q352 54 356 102 Q360 146 324 156 L236 158 Q198 158 196 112Z', hm),
        P('M238 124 L344 118 Q340 150 300 152 Q256 154 238 124Z', hm),
        eye(228, 94, 1.1), C(146, 82, 11), C(260, 132, 11),
        E(140, 372, 30, 14)];
    } },

    /* 7 Pterodactyl */
    { id: 'dinosaurs-pterodactyl', name: 'Pterodactyl', sw: 2.2, draw: function () {
      return [d.bg(), d.ring(8, function (a) { return d.petal(32, 56, 14, a, 336, 64); }), C(336, 64, 30),
        cloud(70, 60, 0.7), cloud(110, 130, 0.5), cloud(330, 150, 0.55),
        P('M-20 330 L70 230 L160 330Z'), P('M120 330 L220 210 L320 330Z'), P('M260 330 L350 240 L440 330Z'),
        ground(348),
        palm(40, 380, 0.75), palm(360, 384, 0.75),
        both(P('M192 196 Q120 132 12 146 Q52 168 60 204 Q100 202 112 232 Q150 224 190 246Z')),
        both(P('M190 206 Q140 172 92 178 Q114 198 122 226 Q156 220 190 236Z')),
        both(R(178, 250, 18, 44, 9)),
        E(200, 222, 30, 50),
        E(200, 236, 17, 32),
        P('M190 140 Q156 92 120 82 Q172 76 216 126Z'),
        P('M180 172 Q176 126 212 124 Q244 124 306 158 Q244 168 216 180 Q186 190 180 172Z'),
        E(208, 148, 9, 10)];
    } },

    /* 8 Volcano Land */
    { id: 'dinosaurs-volcano-land', name: 'Volcano Land', sw: 2.2, draw: function () {
      return [d.bg(), bumpy(204, 44, 26, 8, 5), bumpy(170, 86, 20, 7, 4), bumpy(232, 96, 16, 6, 4),
        P('M260 300 Q360 170 440 300Z'),
        P('M30 336 L150 124 Q200 108 250 124 L370 336Z'),
        P('M150 124 Q200 108 250 124 L262 146 Q256 178 242 152 Q232 206 214 158 Q202 188 190 158 Q176 198 164 152 Q150 172 140 142Z'),
        P('M226 180 Q250 220 240 260 Q234 296 262 336 L296 336 Q266 296 272 260 Q280 216 236 168Z'),
        P('M176 170 Q160 210 146 240 Q132 270 140 302 L164 302 Q156 270 170 244 Q186 214 194 166Z'),
        P('M106 120 Q88 90 112 72 Q130 100 106 120Z'), P('M294 116 Q318 92 306 66 Q282 86 294 116Z'), P('M262 70 Q284 52 274 28 Q252 44 262 70Z'),
        ground(342),
        palm(42, 380, 0.8),
        tf(longNeck(1.5, 2), 'translate(164 150) scale(0.58)'),
        P('M40 352 Q110 384 180 352 Q176 384 110 392 Q46 384 40 352Z'),
        E(80, 350, 17, 23), E(110, 342, 17, 23), E(140, 350, 17, 23),
        E(236, 378, 32, 16), flower(356, 376)];
    } },

    /* 9 Dino Family */
    { id: 'dinosaurs-dino-family', name: 'Dino Family', sw: 2.2, draw: function () {
      var heart = function (x, y, s) {
        return P('M0 20 C-30 0 -30 -26 -13 -26 C-5 -26 0 -21 0 -13 C0 -21 5 -26 13 -26 C30 -26 30 0 0 20Z', tr(x, y, s));
      };
      return [d.bg(), C(350, 52, 28), cloud(80, 50, 0.6), cloud(250, 42, 0.5),
        ground(330),
        tf(longNeck(1.1, 3), 'translate(-30 40) scale(0.85)'),
        tf(babyDino(1.4), 'translate(198 158) scale(0.56)'),
        heart(300, 150, 0.6), heart(346, 118, 0.5),
        P('M14 364 Q60 392 106 364 Q104 392 60 398 Q16 392 14 364Z'),
        E(60, 354, 24, 30),
        flower(160, 376), flower(372, 372)];
    } }

  ],

  /* bonus: Dragon */
  bonus: { id: 'dinosaurs-dragon', name: 'Dragon', sw: 2, draw: function () {
    return [d.bg(), C(350, 40, 26), cloud(330, 110, 0.5), cloud(170, 34, 0.45),
      ground(340),
      P('M140 300 Q60 330 40 270 Q30 236 52 210 Q58 254 80 274 Q110 292 150 282Z'),
      P('M52 214 L28 196 L48 166 L72 196Z'),
      P('M200 206 Q196 64 116 26 Q136 60 124 92 Q156 90 160 124 Q186 124 186 164Z'),
      P('M178 224 Q150 92 30 84 Q62 114 54 150 Q94 140 102 176 Q136 168 142 206Z'),
      [-28, -58, -88].map(function (a) { return d.petal(60, 108, 17, a, 190, 262); }),
      R(214, 150, 56, 110, 28),
      E(190, 262, 78, 86),
      E(216, 278, 46, 64), stripe(216, 278, 46, 64, 238, 258), stripe(216, 278, 46, 64, 290, 310),
      E(270, 246, 13, 30, 'rotate(-35 270 246)'),
      E(150, 300, 48, 46),
      R(122, 330, 74, 28, 14), R(212, 334, 64, 26, 13),
      E(244, 240, 14, 32, 'rotate(-40 244 240)'),
      d.petal(36, 82, 13, -25, 262, 120), d.petal(36, 84, 13, 12, 262, 120),
      E(262, 120, 62, 50), E(316, 138, 42, 30),
      C(324, 128, 9.5), C(346, 132, 9),
      eye(258, 108), C(280, 142, 10), smile(318, 152, 36, 16),
      bumpy(368, 100, 12, 6, 3), bumpy(384, 68, 9, 5, 3),
      flower(40, 370), flower(360, 372)];
  } }
  });
})();
