/* Nature book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, ring = d.ring, petal = d.petal, star = d.star, both = d.both, band = d.band, bg = d.bg;

  /* ---------- small helpers for this book ---------- */
  var tr = function (x, y, s) { return 'translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : ''); };
  /* a puffy cloud centred near (x,y), about 120 wide at s = 1 */
  var cloud = function (x, y, s) {
    return P('M-50 16 Q-66 16 -62 0 Q-58 -14 -42 -12 Q-40 -34 -16 -32 Q-2 -50 20 -36 Q42 -42 46 -18 Q64 -16 62 2 Q60 16 46 16Z', tr(x, y, s));
  };
  /* a flower outline with n round petals in one part, radius r */
  var blossom = function (x, y, r, n, off) {
    var o = '', lr = (r * Math.sin(Math.PI / n) * 1.1).toFixed(1);
    for (var i = 0; i <= n; i++) {
      var a = (-90 + (off || 0) + i * 360 / n) * Math.PI / 180;
      var px = (x + r * Math.cos(a)).toFixed(1), py = (y + r * Math.sin(a)).toFixed(1);
      o += i ? 'A' + lr + ' ' + lr + ' 0 0 1 ' + px + ' ' + py : 'M' + px + ' ' + py;
    }
    return P(o + 'Z');
  };
  /* a leaf growing from (x,y), len long and 2w wide, pointing up turned by a degrees */
  var leaf = function (x, y, len, w, a) {
    return P('M' + x + ' ' + y + 'Q' + (x + w) + ' ' + (y - len / 2) + ' ' + x + ' ' + (y - len) + 'Q' + (x - w) + ' ' + (y - len / 2) + ' ' + x + ' ' + y + 'Z', d.rot(a, x, y));
  };
  /* a small flower on a short stem: petals and centre (two parts) */
  var posy = function (x, y, r) { return [blossom(x, y, r, 5), C(x, y, r * 0.42)]; };
  /* open smile, w wide and h deep, top edge at (cx, y) */
  var smile = function (cx, y, w, h) {
    var l = cx - w / 2, r = cx + w / 2;
    return P('M' + l + ' ' + y + 'L' + r + ' ' + y + 'Q' + r + ' ' + (y + h) + ' ' + cx + ' ' + (y + h) + 'Q' + l + ' ' + (y + h) + ' ' + l + ' ' + y + 'Z');
  };

  CB.addBook({
    id: 'nature', name: 'Nature', color: '#a9c98d',
    pics: [
      /* 1 Rainbow (kept) */
      { id: 'nature-rainbow', name: 'Rainbow', kept: true, draw: function () {
        return [bg(), C(340, 64, 26), star(70, 70, 14, 6, 5),
          P('M0 300 Q200 272 400 300 L400 400 L0 400Z'),
          band(148, 170, 290), band(126, 148, 290), band(104, 126, 290), band(82, 104, 290),
          both(C(52, 292, 30)), both(C(92, 280, 32)), both(C(128, 298, 22))];
      } },
      /* 2 Little House (kept) */
      { id: 'nature-little-house', name: 'Little House', kept: true, draw: function () {
        return [bg(), C(335, 70, 30), C(72, 82, 22), C(102, 70, 28), C(130, 86, 20),
          P('M0 318 Q200 296 400 318 L400 400 L0 400Z'),
          R(250, 100, 28, 62, 3), R(112, 186, 176, 144, 4), P('M90 192 L200 96 L310 192Z'),
          R(180, 250, 40, 80, 6), C(211, 292, 4), R(128, 210, 38, 38, 4), R(234, 210, 38, 38, 4),
          P('M180 330 L220 330 L238 400 L162 400Z'), R(332, 250, 18, 76, 3), C(341, 226, 36)];
      } },
      /* 3 Flower Pot (kept) */
      { id: 'nature-flower-pot', name: 'Flower Pot', kept: true, draw: function () {
        return [bg(), R(0, 330, 400, 70), C(60, 60, 26),
          P('M195 248 Q189 190 196 160 L204 160 Q197 190 205 248Z'),
          P('M198 212 Q150 182 140 202 Q160 226 198 222Z'), P('M202 196 Q250 166 262 186 Q240 210 202 206Z'),
          ring(8, function (a) { return petal(14, 72, 30, a, 200, 112); }), C(200, 112, 22),
          P('M142 262 L258 262 L244 338 L156 338Z'), R(130, 244, 140, 26, 8), C(200, 300, 12)];
      } },
      /* 4 Butterfly (kept) */
      { id: 'nature-butterfly', name: 'Butterfly', kept: true, draw: function () {
        return [bg(), C(50, 362, 18), C(350, 362, 18),
          both(P('M196 132 Q182 92 166 74 L170 70 Q188 88 201 130Z')), both(C(166, 70, 7)),
          both(P('M196 192 C150 78 46 62 58 142 C64 192 130 212 196 206Z')),
          both(P('M196 212 C130 218 76 262 108 310 C140 352 190 292 198 232Z')),
          both(P('M190 192 C156 124 102 106 96 146 C100 176 140 194 190 200Z')),
          both(d.E(118, 140, 16, 20)), both(C(138, 272, 16)), both(C(160, 180, 7)),
          d.E(200, 214, 10, 62), C(200, 144, 15)];
      } },
      /* 5 Snowman (kept) */
      { id: 'nature-snowman', name: 'Snowman', kept: true, draw: function () {
        return [bg(), C(335, 62, 30), star(60, 80, 11, 4, 6), star(110, 40, 8, 3, 6), star(285, 135, 9, 3, 6),
          P('M0 305 Q200 270 400 305 L400 400 L0 400Z'),
          P('M148 188 L82 146 L77 154 L142 199Z'), P('M252 188 L318 146 L323 154 L258 199Z'),
          C(200, 302, 78), C(200, 197, 58), C(200, 112, 42),
          R(214, 152, 20, 46, 7), P('M160 146 Q200 162 240 146 L243 161 Q200 178 157 161Z'),
          R(165, 14, 70, 58, 6), R(165, 52, 70, 12), R(146, 66, 108, 14, 7),
          C(184, 104, 6), C(216, 104, 6), P('M200 113 L234 121 L200 126Z'),
          C(200, 190, 7), C(200, 214, 7), C(200, 238, 7)];
      } },

      /* 6 Mushroom */
      { id: 'nature-mushroom', name: 'Mushroom', draw: function () {
        return [bg(), C(62, 62, 30), cloud(318, 66, 0.85),
          P('M0 318 Q200 292 400 318 L400 400 L0 400Z'),
          R(58, 282, 30, 58, 10), P('M32 292 Q36 236 73 234 Q110 236 114 292 Q73 300 32 292Z'),
          R(318, 296, 26, 50, 9), P('M296 304 Q300 256 331 254 Q362 256 366 304 Q331 312 296 304Z'),
          P('M160 236 Q152 300 138 350 Q200 368 262 350 Q248 300 240 236Z'),
          P('M42 244 Q46 80 200 74 Q354 80 358 244 Q200 274 42 244Z'),
          C(120, 172, 26), C(206, 122, 22), C(286, 170, 26), C(196, 214, 18),
          both(E(178, 286, 10, 13)), smile(200, 308, 40, 24), both(C(163, 316, 11)),
          posy(102, 366, 26), posy(300, 368, 26)];
      } },

      /* 7 Sunflower */
      { id: 'nature-sunflower', name: 'Sunflower', sw: 2.2, draw: function () {
        return [bg(), cloud(64, 56, 0.7), cloud(346, 300, 0.6),
          P('M0 334 Q200 314 400 334 L400 400 L0 400Z'),
          P('M190 220 Q184 300 188 400 L212 400 Q208 300 210 220Z'),
          both(P('M192 318 Q150 250 86 262 Q118 330 192 334Z')),
          ring(12, function (a) { return petal(58, 132, 22, a, 200, 150); }, 15),
          ring(12, function (a) { return petal(54, 120, 22, a, 200, 150); }),
          C(200, 150, 64), C(200, 150, 46),
          both(E(181, 139, 9, 11)), smile(200, 160, 30, 16), both(C(166, 168, 9)),
          E(322, 214, 13, 20, 'rotate(-25 322 214)'), E(346, 214, 13, 20, 'rotate(25 346 214)'),
          E(334, 242, 28, 19), E(336, 242, 8, 18), C(304, 240, 14)];
      } },

      /* 8 Tree by the Lake */
      { id: 'nature-tree-by-the-lake', name: 'Tree by the Lake', sw: 2.2, draw: function () {
        var cat = function (x, y, h) { return [R(x - 7, y, 14, h, 7), E(x, y + 6, 10, 22)]; };
        return [bg(), C(334, 58, 28), cloud(206, 56, 0.7), cloud(370, 140, 0.45),
          P('M0 236 Q80 160 170 214 Q270 150 400 206 L400 260 L0 260Z'),
          R(0, 246, 400, 154),
          E(262, 312, 146, 52),
          P('M88 342 Q104 270 98 196 L128 196 Q124 270 142 342 Q115 354 88 342Z'),
          C(62, 166, 40), C(162, 166, 40), C(82, 112, 44), C(146, 108, 44), C(112, 158, 44),
          C(74, 130, 10), C(118, 96, 10), C(156, 140, 10), C(98, 180, 10), C(170, 182, 9),
          E(232, 348, 26, 9), E(320, 346, 28, 9),
          P('M196 300 Q198 326 236 328 Q276 328 288 300 L302 276 Q282 284 270 290 L218 290 Q202 290 196 300Z'),
          C(212, 272, 19), P('M196 263 Q160 261 160 276 Q164 289 196 285Z'),
          P('M228 304 Q242 290 268 296 Q262 316 238 316 Q228 314 228 304Z'),
          P('M318 312 Q338 286 360 300 L376 288 L376 316 L360 306 Q340 324 318 312Z'),
          cat(356, 226, 54), cat(380, 236, 52),
          E(36, 360, 26, 18), E(70, 372, 18, 12),
          posy(172, 370, 22), posy(370, 372, 21)];
      } },

      /* 9 Garden */
      { id: 'nature-garden', name: 'Garden', sw: 2.2, draw: function () {
        var picket = function (x) { return P('M' + x + ' 270 L' + x + ' 162 L' + (x + 17) + ' 144 L' + (x + 34) + ' 162 L' + (x + 34) + ' 270Z'); };
        var pickets = []; for (var i = 0; i < 8; i++) pickets.push(picket(3 + i * 50));
        var stem = function (x, y) { return R(x - 7, y, 14, 306 - y, 7); };
        return [bg(), C(342, 52, 28), cloud(74, 56, 0.8),
          both(P('M196 92 C176 54 132 50 136 82 C138 104 168 110 196 104Z')), both(P('M196 108 C170 112 150 132 164 146 C178 158 192 136 198 116Z')), E(200, 104, 8, 26),
          pickets, R(0, 178, 400, 18, 4), R(0, 230, 400, 18, 4),
          P('M0 276 Q200 258 400 276 L400 400 L0 400Z'),
          stem(64, 196), leaf(64, 296, 52, 17, -50), blossom(64, 178, 36, 6), C(64, 178, 16),
          stem(146, 222), leaf(146, 300, 46, 16, 50), P('M120 210 L120 178 L133 194 L146 174 L159 194 L172 178 L172 210 Q172 234 146 234 Q120 234 120 210Z'),
          stem(250, 196), leaf(250, 296, 52, 17, -50), ring(8, function (a) { return petal(14, 46, 16, a, 250, 182); }), C(250, 182, 18),
          stem(340, 210), leaf(340, 300, 46, 16, 50), blossom(340, 196, 30, 5), C(340, 196, 13),
          R(32, 318, 72, 60, 12), P('M100 340 L144 304 L156 318 L104 362Z'), E(154, 306, 11, 16, 'rotate(50 154 306)'),
          P('M46 320 Q46 284 68 284 Q90 284 90 320 L76 320 Q76 298 68 298 Q60 298 60 320Z'),
          P('M262 380 L262 368 Q270 352 290 352 L340 352 Q352 342 356 320 Q360 306 374 308 Q390 312 386 334 Q382 372 356 380Z'),
          C(312, 340, 30), C(312, 340, 14), C(372, 322, 9)];
      } }
    ],

    /* bonus: Treehouse */
    bonus: { id: 'nature-treehouse', name: 'Treehouse', sw: 2.2, draw: function () {
      return [bg(), C(58, 54, 28), cloud(334, 46, 0.7),
        P('M0 340 Q200 318 400 340 L400 400 L0 400Z'),
        P('M154 400 Q176 330 176 220 L224 220 Q224 330 246 400Z'),
        C(96, 150, 62), C(304, 150, 62), C(148, 88, 64), C(252, 88, 64),
        C(54, 136, 11), C(118, 70, 11), C(286, 66, 11), C(334, 124, 11), C(340, 184, 11),
        R(96, 226, 208, 20, 6),
        R(124, 138, 152, 90, 4), R(240, 82, 22, 44, 3), P('M104 146 L200 72 L296 146Z'), C(200, 118, 14),
        R(144, 160, 22, 22, 3), R(170, 160, 22, 22, 3), R(144, 186, 22, 22, 3), R(170, 186, 22, 22, 3),
        R(212, 162, 46, 64, 8), C(246, 196, 9),
        R(84, 206, 14, 82, 7), P('M61 314 A30 30 0 1 0 121 314 A30 30 0 1 0 61 314ZM75 314 A16 16 0 1 1 107 314 A16 16 0 1 1 75 314Z'),
        R(266, 246, 14, 110, 5), R(310, 246, 14, 110, 5), R(280, 262, 30, 16, 3), R(280, 292, 30, 16, 3), R(280, 322, 30, 16, 3),
        posy(40, 366, 24), posy(366, 368, 24)];
    } }
  });
})();
