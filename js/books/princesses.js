/* Princesses book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, both = d.both, mir = d.mir;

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
  /* a four-pointed sparkle */
  var spark = function (x, y, r) { return d.star(x, y, r, r * 0.46, 4); };
  /* a ring (closed band with a hole), outer radius r1, inner r2 */
  var hoop = function (cx, cy, r1, r2) {
    return P('M' + (cx - r1) + ' ' + cy + 'A' + r1 + ' ' + r1 + ' 0 1 0 ' + (cx + r1) + ' ' + cy + 'A' + r1 + ' ' + r1 + ' 0 1 0 ' + (cx - r1) + ' ' + cy +
      'ZM' + (cx - r2) + ' ' + cy + 'A' + r2 + ' ' + r2 + ' 0 1 1 ' + (cx + r2) + ' ' + cy + 'A' + r2 + ' ' + r2 + ' 0 1 1 ' + (cx - r2) + ' ' + cy + 'Z');
  };
  /* scallops (bumps bulging downward) along a quadratic curve from (x0,y0) via (cx,cy) to (x1,y1);
     returns path commands to append after a point at (x0,y0) */
  var scallops = function (x0, y0, cx, cy, x1, y1, n, depth) {
    var q = function (t) {
      var u = 1 - t;
      return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
    };
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = q(i / n), b = q((i + 1) / n);
      s += 'Q' + ((a[0] + b[0]) / 2).toFixed(1) + ' ' + ((a[1] + b[1]) / 2 + depth * 2).toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    }
    return s;
  };
  /* a crescent moon */
  var moon = function (x, y, r) {
    return P('M' + x + ' ' + (y - r) + 'A' + r + ' ' + r + ' 0 1 0 ' + (x + r * 0.9) + ' ' + (y + r * 0.45) +
      'A' + (r * 0.8) + ' ' + (r * 0.8) + ' 0 1 1 ' + x + ' ' + (y - r) + 'Z');
  };

  /* a fringe of hair with a centre parting on a head centred at (200,y) with radius r (two parts) */
  var fringe = function (y, r) {
    var f = function (u, v) { return (200 + u * r).toFixed(1) + ' ' + (y + v * r).toFixed(1); };
    return both(P('M' + f(0, -1.03) + 'Q' + f(-1.06, -1.03) + ' ' + f(-1.03, 0.06) + 'Q' + f(-0.84, -0.34) + ' ' + f(-0.52, -0.4) +
      'Q' + f(-0.2, -0.46) + ' ' + f(0, -0.7) + 'Z'));
  };
  /* eyes (rx, ry), rosy cheeks (radius cr) and an open smile (w wide, h deep) on a head centred at (200,y) */
  var feats = function (y, r, rx, ry, cr, w, h) {
    var t = y + 0.3 * r, l = 200 - w / 2, rr = 200 + w / 2;
    return [both(E(200 - 0.34 * r, y - 0.04 * r, rx, ry)), both(C(200 - 0.6 * r, y + 0.38 * r, cr)),
      P('M' + l + ' ' + t + 'L' + rr + ' ' + t + 'Q' + rr + ' ' + (t + h) + ' 200 ' + (t + h) + 'Q' + l + ' ' + (t + h) + ' ' + l + ' ' + t + 'Z')];
  };

  /* ---------- 5 Castle: kept from today's app, unchanged ---------- */
  var castle = { id: 'princesses-castle', name: 'Castle', kept: true, draw: function () {
    return [d.bg(), C(70, 60, 24), d.star(330, 50, 10, 4, 5),
      P('M0 340 Q200 320 400 340 L400 400 L0 400Z'),
      R(160, 100, 80, 110), P('M150 100 L200 30 L250 100Z'), R(197, 8, 5, 26), P('M202 10 L232 19 L202 28Z'),
      R(130, 200, 140, 140), R(136, 188, 22, 14), R(178, 188, 22, 14), R(220, 188, 22, 14),
      R(70, 140, 70, 200), P('M60 140 L105 60 L150 140Z'), R(260, 140, 70, 200), P('M250 140 L295 60 L340 140Z'),
      R(92, 180, 26, 36, 13), R(282, 180, 26, 36, 13), R(186, 130, 28, 36, 14),
      P('M175 340 L175 290 Q200 262 225 290 L225 340Z'), P('M175 340 L225 340 L250 400 L150 400Z')];
  } };
  var kc = CB.kept && CB.kept.castle;
  if (kc) castle = { id: 'princesses-castle', name: kc.name || 'Castle', kept: true, sw: kc.sw, draw: kc.draw };

  /* wand stick geometry, shared by Magic Wand */
  var WAND = 'rotate(37.3 182.5 265)', LOOP = 'M0 0 Q-36 -32 -48 0 Q-36 32 0 0Z';

  CB.addBook({ id: 'princesses', name: 'Princesses', color: '#e3a3a0', pics: [

    /* 1 Crown */
    { id: 'princesses-crown', name: 'Crown', draw: function () {
      return [d.bg(), d.star(62, 62, 26, 12, 5), C(340, 58, 30),
        P('M0 330 Q200 310 400 330 L400 400 L0 400Z'),
        R(46, 276, 308, 76, 36), both(C(46, 314, 16)),
        P('M100 240 L78 122 L140 182 L200 92 L260 182 L322 122 L300 240Z'),
        both(C(122, 206, 14)), P('M200 142 L226 180 L200 218 L174 180Z'),
        R(88, 232, 224, 54, 16),
        C(78, 114, 15), C(200, 82, 17), C(322, 114, 15),
        both(E(140, 259, 17, 15)), C(200, 259, 18)];
    } },

    /* 2 Magic Wand */
    { id: 'princesses-magic-wand', name: 'Magic Wand', draw: function () {
      return [d.bg(), cloud(88, 72, 0.9), cloud(330, 345, 0.85),
        R(171.5, 145.5, 22, 239, 11, WAND), R(171.5, 318, 22, 66, 11, WAND), R(171.5, 292, 22, 20, 0, WAND),
        d.star(270, 140, 96, 42, 5), d.star(270, 146, 40, 20, 5),
        P(LOOP, 'translate(194.3 249.5) rotate(37.3)'), P(LOOP, 'translate(194.3 249.5) rotate(217.3)'), C(194.3, 249.5, 13),
        spark(60, 200, 26), spark(362, 212, 22), spark(100, 320, 22),
        heart(300, 288, 0.8)];
    } },

    /* 3 Ball Gown */
    { id: 'princesses-ball-gown', name: 'Ball Gown', draw: function () {
      return [d.bg(), d.star(64, 70, 24, 11, 5), d.star(336, 70, 24, 11, 5),
        P('M0 340 Q200 322 400 340 L400 400 L0 400Z'),
        R(182, 62, 36, 50, 16),
        both(E(150, 116, 26, 22)),
        P('M152 178 Q120 270 52 352 Q200 384 348 352 Q280 270 248 178Z'),
        P('M182 182 Q172 280 150 368 Q200 378 250 368 Q228 280 218 182Z'),
        P('M70 330 Q200 362 330 330 L348 352' + scallops(348, 352, 200, 386, 52, 352, 8, 5) + 'Z'),
        P('M162 104 Q200 120 238 104 L248 178 Q200 192 152 178Z'),
        R(130, 164, 140, 30, 15),
        P('M200 179 Q172 150 166 179 Q172 208 200 179Z'), mir(P('M200 179 Q172 150 166 179 Q172 208 200 179Z')), C(200, 179, 11),
        heart(110, 300, 0.55), heart(200, 290, 0.55), heart(290, 300, 0.55)];
    } },

    /* 4 Glass Slipper */
    { id: 'princesses-glass-slipper', name: 'Glass Slipper', draw: function () {
      return [d.bg(), moon(80, 72, 40), d.star(330, 60, 27, 13, 5), spark(220, 70, 26), spark(350, 150, 27),
        P('M0 330 Q200 314 400 330 L400 400 L0 400Z'),
        R(40, 266, 320, 84, 38), both(C(44, 284, 14)), both(C(44, 334, 14)),
        C(120, 326, 13), C(200, 330, 13), C(280, 326, 13),
        P('M266 236 L308 228 L298 304 L282 304Z'),
        P('M72 284 Q64 254 108 246 Q160 238 196 222 Q250 204 300 182 Q324 174 322 202 Q318 232 300 240 Q260 248 220 268 Q170 292 112 296 Q78 298 72 284Z'),
        E(258, 206, 50, 12, 'rotate(-20 258 206)'),
        P('M72 284 Q64 254 108 246 Q130 242 150 236 Q138 266 148 294 Q128 296 112 296 Q78 298 72 284Z'),
        spark(258, 238, 26), spark(188, 254, 25),
        E(180, 214, 20, 13, 'rotate(-20 180 214)'), mir(E(180, 214, 20, 13, 'rotate(-20 180 214)')), C(200, 220, 13)];
    } },

    /* 5 Castle (kept) */
    castle,

    /* 6 Princess */
    { id: 'princesses-princess', name: 'Princess', draw: function () {
      return [d.bg(), heart(58, 62, 0.8), d.star(342, 62, 26, 12, 5), spark(44, 200, 25), spark(356, 200, 25),
        P('M110 200 Q100 80 200 76 Q300 80 290 200 L300 286 Q200 300 100 286Z'),
        R(176, 214, 48, 80, 20),
        P('M70 400 Q72 300 150 274 Q176 268 178 276 Q200 314 222 276 Q224 268 250 274 Q328 300 330 400Z'),
        both(E(110, 304, 42, 34)),
        heart(200, 346, 0.7),
        both(P('M138 152 Q110 196 120 238 Q128 272 106 298 Q92 318 102 336' + scallops(102, 336, 126, 348, 152, 332, 3, 3) +
          'Q162 306 150 284 Q140 262 152 234 Q160 208 158 180Z')),
        C(200, 160, 70),
        fringe(160, 70),
        P('M140 98 L130 40 L170 68 L200 24 L230 68 L270 40 L260 98 Q200 86 140 98Z'),
        C(200, 24, 13), both(C(130, 40, 12)),
        feats(160, 70, 12, 15, 13, 50, 26)];
    } },

    /* 7 Royal Carriage */
    { id: 'princesses-royal-carriage', name: 'Royal Carriage', sw: 2.2, draw: function () {
      var wheel = function (x) {
        return [C(x, 318, 50), C(x, 318, 36), d.ring(5, function (a) { return d.petal(12, 32, 15, a, x, 318); }), C(x, 318, 11)];
      };
      return [d.bg(), C(60, 58, 28), cloud(318, 62, 0.8), cloud(112, 64, 0.45), spark(370, 150, 18), spark(30, 150, 18),
        P('M0 300 Q100 250 200 290 Q300 250 400 290 L400 400 L0 400Z'),
        P('M0 345 Q200 330 400 345 L400 400 L0 400Z'),
        both(R(52, 170, 26, 38, 9)),
        E(200, 200, 125, 92),
        P('M200 108 Q70 200 200 292 Q330 200 200 108Z'),
        R(166, 150, 68, 124, 34), C(200, 190, 22), heart(200, 248, 0.5), C(222, 222, 10),
        P('M166 104 L158 60 L184 80 L200 48 L216 80 L242 60 L234 104Z'), R(158, 96, 84, 20, 10),
        C(158, 56, 10), C(200, 44, 10), C(242, 56, 10),
        R(84, 282, 232, 18, 9),
        wheel(108), wheel(292)];
    } },

    /* 8 Dancing Princess */
    { id: 'princesses-dancing-princess', name: 'Dancing Princess', sw: 2.2, draw: function () {
      var note = function (x, y, s) {
        return P('M8 -2 L8 -48 L14 -48 Q18 -36 32 -32 L30 -24 Q20 -28 14 -34 L14 2 C14 14 -14 18 -14 4 C-14 -8 4 -10 8 -2Z', tr(x, y, s));
      };
      var arm = function (x, a) { return R(x - 13, 72, 26, 98, 13, 'rotate(' + a + ' ' + x + ' 166)'); };
      var bow = P('M200 214 Q174 194 168 214 Q174 234 200 214Z');
      return [d.bg(), P('M0 330 Q200 302 400 330 L400 400 L0 400Z'), E(200, 352, 150, 28),
        note(54, 206, 1.2), note(348, 244, 1.2), spark(350, 56, 24), spark(48, 104, 24), d.star(36, 294, 18, 8, 5),
        heart(92, 30, 0.55), heart(300, 32, 0.55),
        C(200, 30, 24),
        both(P('M196 354 Q200 384 182 386 Q166 387 150 383 Q140 380 132 382 Q136 372 150 368 Q166 362 172 354Z')),
        P('M162 206 Q100 260 40 330' + scallops(40, 330, 200, 358, 362, 318, 9, 4) + 'Q300 250 238 206Z'),
        P('M166 206 Q120 250 76 296' + scallops(76, 296, 200, 322, 330, 284, 7, 4) + 'Q280 240 234 206Z'),
        heart(140, 270, 0.45), heart(200, 286, 0.45), heart(262, 266, 0.45),
        arm(172, -33), arm(228, 57),
        C(120, 84, 15), C(309, 114, 15),
        P('M170 156 Q200 168 230 156 L240 212 Q200 222 160 212Z'),
        both(C(166, 166, 21)),
        R(146, 202, 108, 24, 12),
        bow, mir(bow), C(200, 214, 11),
        C(200, 110, 52),
        fringe(110, 52),
        P('M162 78 L156 48 L182 62 L200 38 L218 62 L244 48 L238 78 Q200 68 162 78Z'),
        both(C(156, 48, 10)),
        feats(110, 52, 10, 12, 10, 30, 20)];
    } },

    /* 9 Tea Party */
    { id: 'princesses-tea-party', name: 'Tea Party', sw: 2.2, draw: function () {
      var flags = [];
      for (var i = 0; i < 6; i++) {
        var x0 = 10 + i * 64, x1 = x0 + 60, sag = function (x) { return 14 + 34 * Math.sin(Math.PI * x / 400); };
        flags.push(P('M' + x0 + ' ' + sag(x0).toFixed(1) + 'L' + x1 + ' ' + sag(x1).toFixed(1) + 'L' + (x0 + 30) + ' ' + (sag(x0 + 30) + 52).toFixed(1) + 'Z'));
      }
      var cup = [E(78, 276, 46, 10), hoop(42, 250, 25, 9), P('M46 226 Q78 238 110 226 Q108 270 78 272 Q48 270 46 226Z'), E(78, 226, 32, 9)];
      return [d.bg(), flags,
        R(0, 358, 400, 42),
        both(R(56, 336, 24, 56, 8)),
        P('M22 288 L378 288 L386 346' + scallops(386, 346, 200, 346, 14, 346, 8, 6) + 'Z'),
        P('M46 220 L354 220 L378 290 L22 290Z'),
        heart(92, 322, 0.5), heart(200, 326, 0.5), heart(308, 322, 0.5),
        hoop(254, 196, 26, 13), P('M148 206 Q110 200 100 164 L116 158 Q126 186 152 188Z'),
        E(200, 204, 62, 50), E(200, 154, 34, 12), C(200, 136, 10), heart(200, 208, 0.7),
        cup,
        E(330, 274, 44, 10), R(322, 222, 16, 54, 6), E(330, 222, 46, 10),
        P('M300 216 L360 216 L352 186 L308 186Z'), P('M300 188 Q294 164 312 160 Q316 140 330 142 Q344 140 348 160 Q366 164 360 188Z'), C(330, 136, 10),
        E(200, 276, 64, 14), C(176, 262, 12), C(200, 263, 12), C(224, 262, 12)];
    } }

  ],

  /* bonus: Fairy Queen */
  bonus: { id: 'princesses-fairy-queen', name: 'Fairy Queen', sw: 2, draw: function () {
    var flower = function (x, y) {
      return [d.ring(5, function (a) { return d.petal(6, 26, 13, a, x, y); }), C(x, y, 9)];
    };
    return [d.bg(), moon(70, 64, 38), d.star(340, 50, 20, 9, 5), spark(340, 120, 18), spark(40, 170, 18), d.star(360, 200, 18, 8, 5),
      P('M0 336 Q200 312 400 336 L400 400 L0 400Z'),
      flower(50, 352), flower(350, 356),
      both(P('M196 160 C150 80 60 60 66 130 C70 180 140 190 196 176Z')),
      both(P('M196 180 C140 196 90 240 116 280 C140 310 184 250 198 196Z')),
      both(C(116, 130, 16)), both(C(134, 248, 12)),
      P('M146 126 Q138 48 200 46 Q262 48 254 126 Q264 162 262 196' + scallops(262, 196, 200, 204, 138, 196, 5, 4) + 'Q136 162 146 126Z'),
      P('M150 300 Q120 330 100 352' + scallops(100, 352, 200, 372, 300, 352, 7, 4) + 'Q280 330 250 300Z'),
      P('M160 252 Q140 286 122 318' + scallops(122, 318, 200, 334, 278, 318, 6, 4) + 'Q260 286 240 252Z'),
      P('M176 206 Q160 236 146 272' + scallops(146, 272, 200, 286, 254, 272, 5, 4) + 'Q240 236 224 206Z'),
      R(165, 166, 22, 60, 11, 'rotate(37 176 166)'), R(215, 94, 22, 72, 11, 'rotate(35 226 166)'),
      R(266, 30, 18, 80, 9, 'rotate(20 275 70)'), d.star(288, 34, 26, 12, 5),
      C(140, 214, 12), C(267, 107, 12),
      P('M174 158 Q200 168 226 158 L232 206 Q200 216 168 206Z'),
      both(E(176, 164, 17, 14)),
      R(162, 198, 76, 20, 10),
      C(200, 108, 50),
      fringe(108, 50),
      P('M164 70 L156 30 L184 50 L200 20 L216 50 L244 30 L236 70 Q200 60 164 70Z'),
      C(200, 20, 11), both(C(156, 30, 10)),
      feats(108, 50, 10, 12, 10, 30, 19)];
  } }
  });
})();
