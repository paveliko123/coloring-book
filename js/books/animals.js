/* Animals book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, both = d.both, bg = d.bg;

  /* ---------- small helpers for this book ---------- */
  var tr = function (x, y, s) { return 'translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : ''); };
  /* a puffy cloud centred near (x,y), about 120 wide at s = 1 */
  var cloud = function (x, y, s) {
    return P('M-50 16 Q-66 16 -62 0 Q-58 -14 -42 -12 Q-40 -34 -16 -32 Q-2 -50 20 -36 Q42 -42 46 -18 Q64 -16 62 2 Q60 16 46 16Z', tr(x, y, s));
  };
  /* grassy ground from the left edge to the right edge, top near height y */
  var ground = function (y) { return P('M0 ' + (y + 8) + ' Q200 ' + (y - 16) + ' 400 ' + (y + 8) + ' L400 400 L0 400Z'); };
  /* a round flower (scalloped edge, n bumps, smallest radius r) with its middle (two parts) */
  var bloom = function (x, y, r, n) {
    var pt = function (rr, a) { var t = (a - 90) * Math.PI / 180; return (x + rr * Math.cos(t)).toFixed(1) + ' ' + (y + rr * Math.sin(t)).toFixed(1); };
    var s = 'M' + pt(r, 0);
    for (var i = 0; i < n; i++) s += 'Q' + pt(r * 1.45, (i + 0.5) * 360 / n) + ' ' + pt(r, (i + 1) * 360 / n);
    return [P(s + 'Z'), C(x, y, r * 0.42)];
  };
  /* a pair of eyes at height y, centres w apart */
  var eyes = function (y, w, rx, ry) { return both(E(200 - w / 2, y, rx, ry)); };
  /* the kept Kitty, unchanged from today's app */
  var kitty = { id: 'animals-kitty', name: 'Kitty', kept: true, draw: function () {
    return [bg(), R(0, 300, 400, 100), E(200, 328, 150, 36),
      P('M268 300 Q352 292 342 222 Q338 200 322 210 Q332 268 262 282Z'),
      E(200, 258, 84, 80), P('M142 108 L150 48 L190 86Z'), P('M258 108 L250 48 L210 86Z'),
      C(200, 130, 62), P('M154 92 L157 64 L176 84Z'), P('M246 92 L243 64 L224 84Z'),
      E(200, 276, 44, 50), E(176, 124, 9, 12), E(224, 124, 9, 12), P('M192 146 L208 146 L200 156Z'),
      E(166, 330, 24, 13), E(234, 330, 24, 13), C(362, 352, 24)];
  } };

  CB.addBook({
    id: 'animals', name: 'Animals', color: '#d9a074',
    pics: [

      /* 1 Bunny */
      { id: 'animals-bunny', name: 'Bunny', draw: function () {
        return [bg(), C(340, 62, 30), ground(322),
          both(E(164, 98, 26, 66, 'rotate(-12 164 98)')), both(E(164, 102, 13, 46, 'rotate(-12 164 98)')),
          E(200, 292, 86, 68), E(200, 306, 48, 44),
          both(E(148, 354, 34, 17)),
          C(200, 188, 68),
          eyes(178, 52, 10, 13), both(C(150, 212, 12)), E(200, 206, 13, 10)];
      } },

      /* 2 Puppy */
      { id: 'animals-puppy', name: 'Puppy', draw: function () {
        return [bg(), ground(318),
          C(330, 332, 38), P('M294 322 Q330 306 366 322 L366 344 Q330 328 294 344Z'),
          E(286, 254, 15, 32, 'rotate(35 286 254)'),
          E(200, 298, 80, 66), both(R(146, 300, 38, 72, 19)),
          R(150, 234, 100, 22, 11), C(200, 262, 13),
          C(200, 160, 72),
          both(P('M144 114 Q96 104 98 176 Q100 228 134 220 Q154 180 156 126Z')),
          E(200, 196, 42, 28), E(200, 184, 17, 12),
          P('M188 218 Q188 248 200 248 Q212 248 212 218Z'),
          eyes(150, 52, 10, 13)];
      } },

      /* 3 Kitty (kept) */
      kitty,

      /* 4 Pig */
      { id: 'animals-pig', name: 'Pig', draw: function () {
        return [bg(), C(64, 62, 28), cloud(318, 70, 0.8), ground(318), E(200, 370, 160, 22),
          both(R(142, 300, 38, 66, 12)), both(R(142, 350, 38, 20, 8)),
          E(200, 262, 96, 72), E(200, 284, 54, 40),
          both(P('M150 124 Q130 96 138 78 Q170 84 186 104Z')), C(200, 170, 72),
          eyes(150, 56, 10, 12), both(C(146, 200, 12)),
          E(200, 200, 40, 28), both(E(185, 203, 9, 11))];
      } },

      /* 5 Bear */
      { id: 'animals-bear', name: 'Bear', draw: function () {
        return [bg(), C(340, 60, 28), ground(330),
          both(C(134, 90, 33)), both(C(134, 90, 14)),
          E(200, 280, 92, 82), E(200, 292, 54, 56),
          both(E(116, 250, 24, 46, 'rotate(-18 116 250)')),
          both(E(140, 344, 42, 30)), both(C(132, 350, 16)),
          C(200, 150, 74), E(200, 184, 40, 30), E(200, 170, 18, 12), eyes(136, 60, 10, 12),
          P('M310 300 Q298 362 340 368 Q382 362 370 300Z'), R(302, 286, 76, 20, 10),
          P('M308 306 L372 306 L372 324 Q364 342 356 324 Q340 318 326 324 Q318 342 308 324Z'),
          bloom(46, 364, 26, 6)];
      } },

      /* 6 Elephant */
      { id: 'animals-elephant', name: 'Elephant', draw: function () {
        return [bg(), C(62, 60, 28), cloud(320, 64, 0.8), ground(326),
          E(200, 290, 100, 70),
          both(R(126, 290, 56, 82, 18)), both(C(140, 360, 11.5)), both(C(168, 360, 11.5)),
          both(E(104, 170, 70, 82)), both(E(110, 172, 46, 58)),
          both(P('M156 216 Q154 252 128 268 Q122 272 128 274 Q172 270 184 220Z')),
          E(200, 168, 72, 80),
          P('M181 196 C176 262 184 316 226 320 C254 322 268 302 260 280 L236 284 C238 296 228 298 220 292 C210 282 214 240 219 196Q200 186 181 196Z'),
          E(248, 280, 14, 10, 'rotate(-12 248 280)'),
          eyes(156, 64, 10, 13), both(C(148, 200, 12)),
          bloom(46, 360, 26, 6), bloom(354, 362, 26, 6)];
      } },

      /* 7 Fox */
      { id: 'animals-fox', name: 'Fox', sw: 2.2, draw: function () {
        var shroom = function (x, y, s) {
          return [R(x - 10 * s, y - 4, 20 * s, 30 * s, 6), P('M' + (x - 32 * s) + ' ' + y + 'Q' + x + ' ' + (y - 56 * s) + ' ' + (x + 32 * s) + ' ' + y + 'Z'), C(x, y - 16 * s, 9)];
        };
        return [bg(), C(340, 58, 26), cloud(96, 64, 0.75), cloud(236, 40, 0.5),
          P('M0 250 Q100 200 200 240 Q300 200 400 250 L400 400 L0 400Z'), ground(320),
          R(36, 170, 26, 160, 8), C(49, 150, 42), C(22, 196, 24), C(78, 194, 24),
          P('M250 352 Q362 372 356 270 Q352 214 304 202 Q336 252 312 300 Q292 330 252 330Z'),
          P('M304 202 Q352 214 356 270 Q344 248 320 240 Q320 220 304 202Z'),
          shroom(92, 372, 0.9), shroom(356, 380, 0.9),
          P('M156 214 Q104 330 136 364 L264 364 Q296 330 244 214Z'),
          P('M170 216 Q150 290 200 334 Q250 290 230 216Z'),
          both(R(152, 296, 34, 68, 17)), both(E(169, 364, 24, 13)),
          both(P('M136 128 L124 50 L186 100Z')), both(P('M144 118 L137 74 L172 102Z')),
          P('M122 150 Q128 96 200 92 Q272 96 278 150 Q304 178 270 188 Q234 198 200 238 Q166 198 130 188 Q96 178 122 150Z'),
          both(P('M200 238 Q166 198 130 188 Q96 178 122 150 Q150 178 200 186Z')),
          eyes(146, 60, 10, 13), E(200, 230, 14, 11)];
      } },

      /* 8 Lion */
      { id: 'animals-lion', name: 'Lion', sw: 2.2, draw: function () {
        var bush = P('M0 330 Q4 296 30 300 Q40 274 66 286 Q92 284 90 316 Q104 330 96 350 L0 350Z');
        return [bg(), C(60, 60, 28), cloud(320, 64, 0.75), ground(320), both(bush),
          P('M266 330 Q340 342 350 292 Q356 262 336 242 L350 230 Q378 262 368 302 Q352 358 266 350Z'), E(342, 230, 18, 22),
          E(200, 300, 82, 68), both(R(148, 290, 38, 76, 19)), both(E(167, 364, 26, 14)),
          d.ring(12, function (a) { return d.petal(40, 112, 34, a, 200, 160); }),
          both(C(146, 104, 24)), both(C(146, 104, 10)),
          C(200, 160, 64),
          eyes(148, 48, 9, 11), both(E(184, 186, 20, 15)),
          P('M184 170 L216 170 Q214 182 200 186 Q186 182 184 170Z'), E(200, 208, 14, 9)];
      } },

      /* 9 Giraffe */
      { id: 'animals-giraffe', name: 'Giraffe', sw: 2.2, draw: function () {
        /* a slim leg that narrows to the ankle, and its hoof */
        var leg = function (x, y0) {
          return [P('M' + (x - 13) + ' ' + y0 + 'L' + (x + 13) + ' ' + y0 + 'Q' + (x + 16) + ' ' + (y0 + 54) + ' ' + (x + 10) + ' 344L' + (x - 10) + ' 344Q' + (x - 14) + ' ' + (y0 + 54) + ' ' + (x - 13) + ' ' + y0 + 'Z'),
            P('M' + (x - 12) + ' 340L' + (x + 12) + ' 340L' + (x + 14) + ' 358Q' + x + ' 363 ' + (x - 14) + ' 358Z')];
        };
        /* a rounded giraffe spot */
        var spot = function (x, y, r, a) {
          var k = [1, 0.78, 1, 0.86, 0.96, 0.76], p = [];
          for (var i = 0; i < 6; i++) { var t = ((a || 0) + i * 60) * Math.PI / 180; p.push([x + r * k[i] * Math.cos(t), y + r * k[i] * Math.sin(t)]); }
          var m = function (i) { var a1 = p[i % 6], b1 = p[(i + 1) % 6]; return ((a1[0] + b1[0]) / 2).toFixed(1) + ' ' + ((a1[1] + b1[1]) / 2).toFixed(1); };
          var s = 'M' + m(5);
          for (var j = 0; j < 6; j++) s += 'Q' + p[j][0].toFixed(1) + ' ' + p[j][1].toFixed(1) + ' ' + m(j);
          return P(s + 'Z');
        };
        return [bg(), C(56, 56, 28), cloud(170, 50, 0.6), ground(330),
          P('M316 338 Q334 300 332 220 L358 220 Q356 300 376 338Z'),
          bloom(348, 178, 44, 9)[0], bloom(370, 158, 13, 7)[0], bloom(358, 208, 12, 7)[0], bloom(322, 206, 11, 7)[0],
          P('M94 232 Q68 252 74 300 L88 300 Q86 258 102 244Z'), E(81, 306, 11, 16),
          leg(118, 250), leg(146, 252), leg(196, 236), leg(226, 232),
          P('M170 224 C178 164 212 118 240 84 L256 94 C228 130 198 172 192 230Z'),
          P('M186 240 C196 172 228 128 252 96 L288 104 C266 150 248 200 236 254Z'),
          spot(234, 194, 12, 30), spot(248, 160, 11, 0), spot(258, 128, 11.5, 20),
          E(168, 244, 82, 44, 'rotate(-10 168 244)'),
          spot(114, 246, 13, 10), spot(148, 226, 14, 40), spot(150, 264, 13, 0), spot(190, 256, 13, 20), spot(222, 240, 11, 10),
          E(240, 78, 20, 9, 'rotate(-25 240 78)'),
          R(252, 26, 18, 44, 9, 'rotate(-8 261 70)'), R(274, 26, 18, 42, 9, 'rotate(10 283 68)'),
          C(255, 28, 9.5), C(290, 28, 9.5),
          P('M250 76 C254 52 294 46 306 70 L330 102 C340 120 326 136 308 132 C290 130 262 120 254 106 C248 96 247 86 250 76Z'),
          E(318, 118, 16, 12, 'rotate(35 318 118)'),
          E(276, 80, 9, 11), C(292, 104, 9.5),
          bloom(56, 364, 22, 6), bloom(292, 372, 22, 6)];
      } }
    ],

    /* bonus: Unicorn */
    bonus: { id: 'animals-unicorn', name: 'Unicorn', sw: 2, draw: function () {
      var leg = function (x) { return [R(x, 250, 24, 88, 12), R(x - 2, 332, 28, 20, 8)]; };
      var horn = 'translate(306 84) rotate(22) scale(1.1)', up = 'translate(0 -14)';
      return [bg(),
        d.band(150, 172, 250), d.band(128, 150, 250), d.band(106, 128, 250),
        cloud(52, 244, 0.85), cloud(348, 244, 0.85),
        d.star(46, 60, 20, 9, 5), d.star(200, 36, 18, 8, 5), d.star(150, 110, 18, 8.5, 5),
        ground(330),
        P('M110 232 Q80 200 54 214 Q76 222 84 244Z', up),
        P('M106 236 Q52 222 42 270 Q38 300 58 320 Q58 282 74 264 Q88 252 110 254Z', up),
        P('M106 252 Q70 264 68 302 Q68 330 90 348 Q86 316 94 296 Q102 278 114 270Z', up),
        leg(108), leg(134), leg(206), leg(232),
        E(258, 96, 26, 20), E(238, 128, 28, 21), E(222, 162, 28, 21), E(208, 196, 26, 20),
        P('M206 222 C204 180 228 148 256 118 L304 134 C288 166 276 204 256 248Z'),
        E(178, 236, 78, 44), P('M0 14 C-22 0 -22 -18 -9 -18 C-3 -18 0 -14 0 -9 C0 -14 3 -18 9 -18 C22 -18 22 0 0 14Z', tr(140, 238, 1.1)),
        d.petal(22, 72, 15, -18, 278, 118),
        E(290, 118, 46, 40, 'rotate(20 290 118)'),
        E(334, 148, 32, 26, 'rotate(30 334 148)'),
        P('M-16 0 L16 0 L10 -24 L-11 -30Z', horn), P('M-11 -30 L10 -24 L0 -64Z', horn),
        d.petal(0, 46, 15, 235, 308, 86),
        E(308, 120, 10, 13), C(302, 146, 9), E(350, 142, 8.5, 9.5, 'rotate(30 350 142)'),
        bloom(40, 366, 22, 6), bloom(362, 366, 22, 6)];
    } }
  });
})();
