/* Toys book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, star = d.star, both = d.both, bg = d.bg;

  /* ---------- small helpers for this book ---------- */
  var tr = function (x, y, s) { return 'translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : ''); };
  /* a puffy cloud centred near (x,y), about 120 wide at s = 1 */
  var cloud = function (x, y, s) {
    return P('M-50 16 Q-66 16 -62 0 Q-58 -14 -42 -12 Q-40 -34 -16 -32 Q-2 -50 20 -36 Q42 -42 46 -18 Q64 -16 62 2 Q60 16 46 16Z', tr(x, y, s));
  };
  /* a heart centred near (x,y), about 56 wide at s = 1 */
  var heart = function (x, y, s) {
    return P('M0 20 C-30 0 -30 -26 -13 -26 C-5 -26 0 -21 0 -13 C0 -21 5 -26 13 -26 C30 -26 30 0 0 20Z', tr(x, y, s));
  };
  /* a flower outline with n round petals in one part, radius r */
  var blossom = function (x, y, r, n) {
    var o = '', lr = (r * Math.sin(Math.PI / n) * 1.1).toFixed(1);
    for (var i = 0; i <= n; i++) {
      var a = (-90 + i * 360 / n) * Math.PI / 180;
      var px = (x + r * Math.cos(a)).toFixed(1), py = (y + r * Math.sin(a)).toFixed(1);
      o += i ? 'A' + lr + ' ' + lr + ' 0 0 1 ' + px + ' ' + py : 'M' + px + ' ' + py;
    }
    return P(o + 'Z');
  };
  /* a small flower: petals and centre (two parts) */
  var posy = function (x, y, r) { return [blossom(x, y, r, 5), C(x, y, r * 0.42)]; };
  /* a wheel with a hub (two parts) */
  var wheel = function (x, y, r) { return [C(x, y, r), C(x, y, Math.round(r * 0.42))]; };

  /* ---------- 2 Hot Air Balloon: kept from today's app, unchanged ---------- */
  var balloon = { id: 'toys-hot-air-balloon', name: 'Hot Air Balloon', kept: true, draw: function () {
    return [bg(), C(70, 70, 26), C(300, 92, 18), C(325, 80, 24), C(350, 94, 18),
      P('M0 360 Q100 300 210 360 L210 400 L0 400Z'), P('M170 372 Q290 310 400 350 L400 400 L170 400Z'),
      R(166, 248, 5, 48), R(229, 248, 5, 48),
      P('M200 40 C88 40 88 170 164 250 L236 250 C312 170 312 40 200 40Z'),
      P('M200 40 C148 40 148 170 184 250 L216 250 C252 170 252 40 200 40Z'),
      P('M200 40 C182 40 182 170 196 250 L204 250 C218 170 218 40 200 40Z'),
      R(158, 292, 84, 12, 4), R(162, 302, 76, 44, 6)];
  } };

  CB.addBook({
    id: 'toys', name: 'Toys', color: '#d98b6a',
    pics: [

      /* 1 Ball */
      { id: 'toys-ball', name: 'Ball', draw: function () {
        return [bg(), C(340, 58, 28), cloud(78, 62, 0.8),
          P('M0 300 Q200 280 400 300 L400 400 L0 400Z'),
          E(200, 346, 120, 20),
          C(200, 204, 126),
          P('M200 78 Q64 204 200 330 A126 126 0 0 1 200 78Z'),
          P('M200 78 Q336 204 200 330 A126 126 0 0 0 200 78Z'),
          P('M200 78 Q140 204 200 330 Q260 204 200 78Z'),
          C(200, 90, 18),
          star(338, 364, 32, 15, 5), star(52, 362, 28, 14, 5)];
      } },

      /* 2 Hot Air Balloon (kept) */
      balloon,

      /* 3 Kite */
      { id: 'toys-kite', name: 'Kite', draw: function () {
        var bow = function (x, y) {
          return P('M' + x + ' ' + y + 'Q' + (x - 40) + ' ' + (y - 34) + ' ' + (x - 36) + ' ' + y + 'Q' + (x - 40) + ' ' + (y + 34) + ' ' + x + ' ' + y +
            'Q' + (x + 40) + ' ' + (y - 34) + ' ' + (x + 36) + ' ' + y + 'Q' + (x + 40) + ' ' + (y + 34) + ' ' + x + ' ' + y + 'Z');
        };
        return [bg(), C(60, 60, 28), cloud(330, 70, 0.8), cloud(90, 200, 0.6),
          P('M0 330 Q200 300 400 330 L400 400 L0 400Z'),
          P('M212 276 Q176 306 196 336 Q216 366 178 400 L204 400 Q244 366 222 334 Q202 306 230 282Z'),
          P('M230 30 L230 140 L136 140Z'), P('M230 30 L324 140 L230 140Z'), P('M136 140 L230 140 L230 280Z'), P('M230 140 L324 140 L230 280Z'),
          C(230, 140, 16),
          bow(198, 314), bow(214, 372),
          posy(334, 360, 28)];
      } },

      /* 4 Teddy Bear */
      { id: 'toys-teddy-bear', name: 'Teddy Bear', draw: function () {
        return [bg(), E(200, 362, 180, 34),
          both(C(126, 76, 34)), both(C(126, 76, 17)),
          E(200, 272, 86, 90), E(200, 284, 52, 58),
          both(E(110, 242, 30, 52, 'rotate(32 110 242)')),
          both(E(130, 334, 46, 36)), both(E(124, 340, 24, 20)),
          C(200, 132, 78), E(200, 162, 40, 31), E(200, 148, 17, 12), both(C(168, 116, 12)),
          both(P('M200 212 Q170 188 162 212 Q170 236 200 212Z')), C(200, 212, 13),
          heart(200, 290, 0.75)];
      } },

      /* 5 Toy Boat */
      { id: 'toys-toy-boat', name: 'Toy Boat', draw: function () {
        return [bg(), C(340, 56, 26), cloud(80, 56, 0.75), cloud(200, 100, 0.5),
          P('M0 292 Q50 278 100 292 Q150 306 200 292 Q250 278 300 292 Q350 306 400 292 L400 400 L0 400Z'),
          R(244, 72, 20, 196, 6), P('M264 56 L314 72 L264 90Z'),
          P('M276 92 L276 248 L366 248Z'), P('M276 170 L276 196 L330 196 L316 170Z'), P('M238 104 L238 196 L162 196Z'),
          R(118, 210, 96, 54, 6), R(108, 196, 116, 22, 8), C(144, 238, 12), C(188, 238, 12),
          P('M56 260 L344 260 L302 336 L98 336Z'), P('M70 276 L336 276 L324 298 L82 298Z'),
          P('M0 332 Q50 318 100 332 Q150 346 200 332 Q250 318 300 332 Q350 346 400 332 L400 400 L0 400Z'),
          C(58, 352, 31), E(58, 352, 31, 10)];
      } },

      /* 6 Building Blocks */
      { id: 'toys-building-blocks', name: 'Building Blocks', draw: function () {
        var K = 28;
        var top = function (x, y, s) { return P('M' + x + ' ' + y + 'L' + (x + K) + ' ' + (y - K) + 'L' + (x + s + K) + ' ' + (y - K) + 'L' + (x + s) + ' ' + y + 'Z'); };
        var side = function (x, y, s) { return P('M' + (x + s) + ' ' + y + 'L' + (x + s + K) + ' ' + (y - K) + 'L' + (x + s + K) + ' ' + (y + s - K) + 'L' + (x + s) + ' ' + (y + s) + 'Z'); };
        var cube = function (x, y, s, withTop) { return [withTop ? top(x, y, s) : null, side(x, y, s), R(x, y, s, s, 4)]; };
        return [bg(), C(64, 58, 28), cloud(330, 60, 0.75),
          P('M0 330 L400 330 L400 400 L0 400Z'),
          cube(20, 280, 90, true), star(65, 325, 34, 16, 5),
          cube(142, 280, 90, false), C(187, 325, 28),
          cube(266, 280, 90, true), P('M311 292 L346 356 L276 356Z'),
          cube(142, 190, 90, false), heart(187, 238, 1.15),
          cube(142, 100, 90, true), R(160, 118, 54, 54, 6),
          C(66, 222, 30), P('M38 214 Q66 200 94 214 L94 232 Q66 218 38 232Z')];
      } },

      /* 7 Toy Train */
      { id: 'toys-toy-train', name: 'Toy Train', sw: 2.2, draw: function () {
        return [bg(), C(60, 56, 26), cloud(190, 52, 0.6), cloud(80, 140, 0.5),
          P('M0 250 Q100 200 200 240 Q300 200 400 236 L400 310 L0 310Z'),
          R(0, 300, 400, 100),
          R(0, 344, 400, 16, 4),
          C(330, 130, 18), C(354, 98, 22), C(378, 60, 24),
          P('M320 208 L312 158 L348 158 L340 208Z'),
          R(286, 204, 84, 76, 12), E(370, 242, 14, 36),
          R(220, 168, 70, 112, 6), R(208, 152, 94, 22, 8), R(236, 186, 38, 38, 6),
          P('M362 278 L398 334 L352 334Z'),
          R(212, 276, 160, 24, 8),
          wheel(254, 318, 28), wheel(334, 318, 28),
          R(116, 214, 90, 64, 6), R(110, 276, 102, 22, 8), wheel(136, 320, 22), wheel(186, 320, 22),
          R(128, 172, 40, 40, 4), C(186, 194, 20),
          R(12, 214, 90, 64, 6), R(6, 276, 102, 22, 8), wheel(32, 320, 22), wheel(82, 320, 22),
          star(57, 186, 34, 16, 5),
          posy(150, 376, 22), posy(320, 378, 22)];
      } },

      /* 8 Rocking Horse */
      { id: 'toys-rocking-horse', name: 'Rocking Horse', sw: 2.2, draw: function () {
        var rot = function (x, a) { return 'rotate(' + a + ' ' + x + ' 226)'; };
        var leg = function (x, a) { return [R(x - 13, 226, 26, 112, 8, rot(x, a)), R(x - 15, 312, 30, 26, 6, rot(x, a))]; };
        return [bg(), R(270, 36, 104, 84, 6), R(282, 48, 36, 60, 3), R(326, 48, 36, 60, 3),
          R(0, 318, 400, 82), E(200, 362, 170, 28),
          leg(138, 8), leg(262, -8), leg(162, -5), leg(238, 5),
          P('M32 300 Q200 386 368 300 L374 322 Q200 412 26 322Z'),
          P('M300 194 Q356 186 364 236 Q370 272 344 294 Q340 252 310 232Z'),
          E(178, 94, 21, 17), E(184, 124, 22, 17), E(190, 154, 22, 17),
          P('M110 222 C98 180 102 140 122 106 L168 100 C162 140 170 180 196 210Z'),
          E(206, 206, 102, 46),
          P('M170 168 Q206 154 246 168 L252 216 Q206 228 164 216Z'), heart(207, 196, 0.6),
          P('M184 166 Q206 138 230 166 Q206 178 184 166Z'),
          C(132, 220, 13), C(286, 206, 12), C(270, 236, 12),
          d.petal(24, 64, 13, -24, 140, 92), d.petal(24, 62, 13, 8, 148, 92),
          P('M118 62 C150 48 180 66 178 98 C177 118 162 128 140 134 L106 148 C84 156 62 146 62 126 C62 108 76 98 96 92 C102 76 108 66 118 62Z'),
          E(80, 130, 22, 18, 'rotate(-20 80 130)'),
          P('M100 92 L114 86 L128 136 L114 142Z'),
          d.petal(0, 38, 13, 235, 150, 60),
          C(146, 92, 9.5), E(72, 126, 8.5, 9.5, 'rotate(-20 72 126)'),
          C(346, 334, 26), E(346, 334, 26, 10)];
      } },

      /* 9 Doll House */
      { id: 'toys-doll-house', name: 'Doll House', sw: 2.2, draw: function () {
        return [bg(), C(352, 50, 26), cloud(70, 52, 0.7),
          P('M0 360 Q200 344 400 360 L400 400 L0 400Z'),
          R(268, 64, 32, 64, 4), P('M46 160 L200 38 L354 160Z'), C(200, 110, 22),
          R(70, 150, 260, 220, 4),
          R(84, 164, 108, 88, 3), R(208, 164, 108, 88, 3), R(84, 272, 108, 88, 3), R(208, 272, 108, 88, 3),
          R(92, 194, 20, 54, 5), R(108, 218, 78, 30, 8), R(116, 202, 34, 20, 9),
          R(230, 182, 28, 46, 3), R(266, 182, 28, 46, 3), P('M214 172 L236 172 Q232 206 222 240 L214 240Z'), P('M310 172 L288 172 Q292 206 302 240 L310 240Z'),
          R(96, 300, 84, 32, 8), R(96, 326, 84, 26, 6), R(88, 310, 20, 44, 6), R(168, 310, 20, 44, 6),
          P('M234 288 L276 288 L290 318 L220 318Z'), R(247, 318, 16, 26, 3), E(255, 348, 26, 10), C(298, 300, 14),
          C(30, 344, 26), C(370, 346, 26),
          posy(40, 376, 23), posy(360, 376, 23)];
      } }

    ],

    /* bonus: Robot */
    bonus: { id: 'toys-robot', name: 'Robot', sw: 2.2, draw: function () {
      return [bg(), star(50, 60, 26, 12, 5), star(350, 64, 26, 12, 5), star(40, 200, 20, 9, 5), star(362, 200, 20, 9, 5),
        P('M0 360 Q200 344 400 360 L400 400 L0 400Z'),
        R(192, 26, 16, 44, 6), C(200, 26, 16),
        both(R(94, 92, 26, 54, 8)),
        R(116, 62, 168, 116, 22),
        both(C(136, 82, 9)), both(C(136, 158, 9)),
        both(C(162, 112, 25)), both(C(162, 112, 11)),
        P('M150 140 L250 140 Q250 166 200 166 Q150 166 150 140Z'),
        R(174, 176, 52, 20, 4),
        both(R(54, 202, 44, 70, 14)), both(R(50, 262, 52, 64, 14)),
        both(P('M52 322 L48 362 Q76 370 76 344 Q76 370 104 362 L100 322Z')),
        R(100, 194, 200, 144, 18),
        R(134, 216, 132, 92, 12),
        C(166, 244, 14), C(200, 244, 14), C(234, 244, 14),
        R(154, 270, 92, 26, 10),
        both(R(130, 336, 44, 30, 6)), both(R(108, 360, 82, 30, 12))];
    } }
  });
})();
