/* Sweet Treats book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, E = d.E, R = d.R, P = d.P, both = d.both;

  /* ---------- small helpers for this book ---------- */
  var tr = function (x, y, s) { return 'translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : ''); };
  var f1 = function (n) { return (+n).toFixed(1); };
  /* point at radius r and angle a (degrees, clockwise from straight up) around (cx,cy) */
  var pt = function (cx, cy, r, a) {
    var t = a * Math.PI / 180;
    return f1(cx + r * Math.sin(t)) + ' ' + f1(cy - r * Math.cos(t));
  };
  /* a circle of radius r with n round bumps k high (frosting, whipped cream, drips) */
  var bumpy = function (cx, cy, r, n, k) {
    var s = '';
    for (var i = 0; i <= n; i++) {
      var a = i / n * 2 * Math.PI - Math.PI / 2;
      if (!i) { s += 'M' + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); continue; }
      var m = (i - 0.5) / n * 2 * Math.PI - Math.PI / 2, r2 = r + 2 * k;
      s += 'Q' + f1(cx + r2 * Math.cos(m)) + ' ' + f1(cy + r2 * Math.sin(m)) + ' ' + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
    }
    return s + 'Z';
  };
  /* a heart centred near (x,y), about 56 wide at s = 1 */
  var heart = function (x, y, s) {
    return P('M0 20 C-30 0 -30 -26 -13 -26 C-5 -26 0 -21 0 -13 C0 -21 5 -26 13 -26 C30 -26 30 0 0 20Z', tr(x, y, s));
  };
  /* a four-pointed sparkle */
  var spark = function (x, y, r) { return d.star(x, y, r, r * 0.5, 4); };
  /* a sprinkle: a little rounded bar w long, h thick, turned by a degrees */
  var sprinkle = function (x, y, a, w, h) {
    w = w || 34; h = h || 21;
    return R(x - w / 2, y - h / 2, w, h, h / 2, 'rotate(' + a + ' ' + x + ' ' + y + ')');
  };
  /* n curved swirl arms on a round candy of radius r (the candy itself is drawn first) */
  var swirl = function (cx, cy, r, n, off) {
    var c = cx + ' ' + cy;
    return d.ring(n, function (a) {
      return P('M' + c + 'Q' + pt(cx, cy, r * 0.62, a - 50) + ' ' + pt(cx, cy, r, a) + 'A' + r + ' ' + r + ' 0 0 1 ' + pt(cx, cy, r, a + 360 / n / 2) +
        'Q' + pt(cx, cy, r * 0.58, a - 20) + ' ' + c + 'Z');
    }, off);
  };
  /* a cherry with a leaf */
  var cherry = function (x, y, r) { return [d.petal(r * 0.6, r * 2.2, r * 0.9, 35, x, y), C(x, y, r)]; };
  /* a friendly eye, and an open smile whose flat top is centred at (x,y) */
  var eye = function (x, y, s) { s = s || 1; return E(x, y, 11.5 * s, 13 * s); };
  var smile = function (x, y, w, h) {
    var l = x - w / 2, r = x + w / 2;
    return P('M' + l + ' ' + y + 'L' + r + ' ' + y + 'Q' + r + ' ' + (y + h) + ' ' + x + ' ' + (y + h) + 'Q' + l + ' ' + (y + h) + ' ' + l + ' ' + y + 'Z');
  };
  /* a candy jar's wrapped sweet: two twisted ends and the sweet (three parts) */
  var wrapped = function (x, y, a) {
    var t = 'rotate(' + a + ' ' + x + ' ' + y + ')';
    return [P('M' + (x - 14) + ' ' + y + 'L' + (x - 46) + ' ' + (y - 20) + 'L' + (x - 46) + ' ' + (y + 20) + 'Z', t),
      P('M' + (x + 14) + ' ' + y + 'L' + (x + 46) + ' ' + (y - 20) + 'L' + (x + 46) + ' ' + (y + 20) + 'Z', t), E(x, y, 22, 17, t)];
  };

  CB.addBook({ id: 'sweet-treats', name: 'Sweet Treats', color: '#efb3cf', pics: [

    /* 1 Lollipop */
    { id: 'sweet-treats-lollipop', name: 'Lollipop', draw: function () {
      return [d.bg(), spark(60, 70, 30), spark(340, 300, 30), heart(330, 70, 0.8), heart(70, 300, 0.7),
        R(186, 236, 28, 156, 12),
        C(200, 150, 112), swirl(200, 150, 112, 6, 0), C(200, 150, 20),
        P('M200 262 Q160 236 150 262 Q160 290 200 262Z'), P('M200 262 Q240 236 250 262 Q240 290 200 262Z'), C(200, 262, 13)];
    } },

    /* 2 Cupcake */
    { id: 'sweet-treats-cupcake', name: 'Cupcake', draw: function () {
      var top = [110, 155, 200, 245, 290], bot = [140, 170, 200, 230, 260], wrap = [];
      for (var i = 0; i < 4; i++) wrap.push(P('M' + top[i] + ' 232 L' + top[i + 1] + ' 232 L' + bot[i + 1] + ' 360 L' + bot[i] + ' 360Z'));
      return [d.bg(), heart(60, 70, 0.75), heart(340, 80, 0.65), P('M0 352 Q200 336 400 352 L400 400 L0 400Z'),
        wrap,
        P('M96 240 Q88 200 130 196 Q160 170 200 178 Q240 170 270 196 Q312 200 304 240 Q200 258 96 240Z'),
        P('M122 196 Q120 158 152 152 Q170 126 200 132 Q230 126 248 152 Q280 158 278 196 Q200 212 122 196Z'),
        P('M152 150 Q150 116 180 108 Q190 82 214 78 Q210 96 224 102 Q254 114 248 150 Q200 164 152 150Z'),
        cherry(204, 70, 20),
        sprinkle(140, 222, -20), sprinkle(254, 216, 25), sprinkle(196, 164, 10)];
    } },

    /* 3 Ice Cream Cone */
    { id: 'sweet-treats-ice-cream-cone', name: 'Ice Cream Cone', draw: function () {
      return [d.bg(), spark(58, 60, 28), spark(345, 330, 28), heart(345, 70, 0.7), heart(60, 330, 0.7),
        P('M122 256 L278 256 L200 396Z'),
        P('M166 272 L184 296 L166 320 L148 296Z'), P('M234 272 L252 296 L234 320 L216 296Z'), P('M200 312 L218 336 L200 360 L182 336Z'),
        R(110, 240, 180, 36, 16),
        C(200, 120, 72),
        P('M100 222 Q92 148 200 140 Q308 148 300 222 Q292 246 276 228 Q262 254 244 230 Q226 260 206 230 Q190 256 174 230 Q158 252 144 228 Q126 246 114 228 Q104 236 100 222Z'),
        cherry(200, 46, 20),
        sprinkle(166, 96, -25), sprinkle(236, 100, 20), sprinkle(200, 186, 5)];
    } },

    /* 4 Donut */
    { id: 'sweet-treats-donut', name: 'Donut', draw: function () {
      var sp = d.ring(14, function (a) {
        var t = a * Math.PI / 180, r = a / (360 / 14) % 2 ? 108 : 86;
        return sprinkle(+(200 + r * Math.sin(t)).toFixed(1), +(200 - r * Math.cos(t)).toFixed(1), (a * 2.3 + 30) % 180);
      }, 8);
      return [d.bg(), spark(44, 46, 28), spark(356, 356, 28), E(200, 226, 196, 158),
        C(200, 200, 150),
        P(bumpy(200, 200, 116, 11, 9) + 'M200 140 A60 60 0 1 0 200 260 A60 60 0 1 0 200 140Z'),
        C(200, 200, 42),
        sp];
    } },

    /* 5 Candy Jar */
    { id: 'sweet-treats-candy-jar', name: 'Candy Jar', draw: function () {
      return [d.bg(), P('M0 348 L400 348 L400 400 L0 400Z'),
        R(84, 120, 232, 240, 50),
        C(130, 320, 24), C(186, 326, 24), C(244, 322, 24), C(290, 316, 22),
        wrapped(150, 270, 15), C(220, 272, 26), C(276, 262, 22),
        C(124, 222, 22), wrapped(250, 214, -20), C(186, 212, 24),
        C(150, 166, 22), C(270, 160, 20),
        E(118, 180, 12, 30, 'rotate(10 118 180)'),
        R(74, 94, 252, 40, 14), R(100, 70, 200, 32, 12), C(200, 54, 22)];
    } },

    /* 6 Slice of Cake */
    { id: 'sweet-treats-slice-of-cake', name: 'Slice of Cake', draw: function () {
      var band = function (y0, y1) {
        return P('M70 ' + (210 + y0) + ' L340 ' + (180 + y0) + ' L340 ' + (180 + y1) + ' L70 ' + (210 + y1) + 'Z');
      };
      return [d.bg(), heart(60, 70, 0.7), spark(350, 70, 28),
        E(205, 346, 192, 42), E(205, 344, 150, 28),
        band(0, 42), band(42, 64), band(64, 104), band(104, 126), band(126, 146),
        P('M70 210 L282 132 Q330 140 340 180Z'),
        P('M64 212 L340 176 L346 192 Q336 216 322 196 Q312 226 296 200 Q284 230 268 204 Q254 222 240 206 Q226 232 210 208 Q196 228 182 212 Q168 238 152 216 Q138 236 124 220 Q110 240 96 222 Q82 236 72 222Z'),
        P(bumpy(250, 154, 14, 6, 4)), P(bumpy(290, 166, 14, 6, 4)), P(bumpy(326, 178, 12, 6, 4)),
        P('M196 168 Q170 130 196 120 Q206 114 214 124 Q222 114 232 120 Q258 130 232 168 Q214 182 196 168Z'),
        d.petal(0, 32, 16, -10, 214, 124),
        R(362, 210, 18, 120, 9), P('M354 134 L388 134 L388 196 Q371 214 354 196Z'), heart(60, 300, 0.6)];
    } },

    /* 7 Sundae */
    { id: 'sweet-treats-sundae', name: 'Sundae', sw: 2.2, draw: function () {
      return [d.bg(), heart(50, 60, 0.6), heart(350, 64, 0.6), spark(46, 190, 22), spark(40, 120, 20), heart(60, 300, 0.5), spark(350, 340, 20),
        P('M0 360 L400 360 L400 400 L0 400Z'),
        E(200, 362, 80, 18), R(184, 290, 32, 72, 10),
        R(326, 140, 22, 130, 11, 'rotate(18 337 270)'), E(337, 128, 22, 32, 'rotate(18 337 270)'),
        R(108, 140, 26, 90, 8, 'rotate(-18 121 230)'), R(134, 128, 26, 100, 8, 'rotate(-8 147 228)'),
        C(150, 214, 52), C(250, 214, 52), C(200, 168, 56),
        P(bumpy(200, 128, 34, 8, 6)),
        P('M150 192 Q200 176 250 192 Q262 210 248 222 Q240 238 230 222 Q218 246 204 224 Q190 244 178 222 Q164 236 156 220 Q140 210 150 192Z'),
        sprinkle(140, 196, -30, 26, 17), sprinkle(262, 196, 30, 26, 17), sprinkle(200, 210, 0, 26, 17), sprinkle(170, 150, 15, 26, 17), sprinkle(232, 150, -20, 26, 17),
        cherry(200, 86, 18),
        P('M86 232 L314 232 Q300 300 200 304 Q100 300 86 232Z'),
        P('M100 252 L300 252 Q296 266 290 274 L110 274 Q104 266 100 252Z'),
        C(150, 288, 9), C(200, 292, 9), C(250, 288, 9)];
    } },

    /* 8 Birthday Cake */
    { id: 'sweet-treats-birthday-cake', name: 'Birthday Cake', sw: 2.2, draw: function () {
      var flags = [], candles = [];
      for (var i = 0; i < 6; i++) {
        var x0 = i * 68 - 4, x1 = x0 + 68, sag = function (x) { return 10 + 26 * Math.sin(Math.PI * x / 400); };
        flags.push(P('M' + x0 + ' ' + f1(sag(x0)) + 'L' + x1 + ' ' + f1(sag(x1)) + 'L' + (x0 + 34) + ' ' + f1(sag(x0 + 34) + 44) + 'Z'));
      }
      [140, 170, 200, 230, 260].forEach(function (x, k) {
        var h = k % 2 ? 46 : 54;
        candles.push(R(x - 9, 160 - h, 18, h + 8, 5), P('M' + x + ' ' + (122 - h) + ' Q' + (x + 24) + ' ' + (150 - h) + ' ' + x + ' ' + (158 - h) + ' Q' + (x - 24) + ' ' + (150 - h) + ' ' + x + ' ' + (122 - h) + 'Z'));
      });
      return [d.bg(), flags,
        E(56, 120, 28, 34), E(348, 130, 28, 34), P('M56 150 L72 172 L40 172Z'), P('M348 160 L364 182 L332 182Z'),
        E(200, 362, 180, 26), E(200, 356, 150, 16),
        R(70, 250, 260, 104, 18),
        P('M70 250 L330 250 L330 270 Q318 296 304 272 Q290 298 274 272 Q258 300 242 272 Q226 298 210 272 Q194 300 178 272 Q162 298 146 272 Q130 296 114 272 Q98 300 84 272 Q74 292 70 270Z'),
        C(106, 320, 12), C(153, 324, 12), C(200, 320, 12), C(247, 324, 12), C(294, 320, 12),
        candles,
        R(116, 160, 168, 94, 16),
        P('M116 160 L284 160 L284 178 Q272 202 258 180 Q244 204 228 180 Q214 206 200 180 Q186 206 172 180 Q156 204 142 180 Q128 202 116 178Z'),
        heart(150, 224, 0.5), heart(200, 228, 0.5), heart(250, 224, 0.5),
        spark(40, 220, 20), spark(360, 230, 20), spark(46, 310, 18), spark(354, 312, 18)];
    } },

    /* 9 Candy Shop */
    { id: 'sweet-treats-candy-shop', name: 'Candy Shop', sw: 2.2, draw: function () {
      var aw = [];
      for (var i = 0; i < 6; i++) aw.push(P('M' + (40 + i * 53.3).toFixed(1) + ' 112 L' + (40 + (i + 1) * 53.3).toFixed(1) + ' 112 L' + (30 + (i + 1) * 56.7).toFixed(1) + ' 156 L' + (30 + i * 56.7).toFixed(1) + ' 156Z'));
      var scal = 'M30 156 L370 156';
      for (var j = 6; j > 0; j--) scal += ' Q' + f1(30 + (j - 0.5) * 56.7) + ' 196 ' + f1(30 + (j - 1) * 56.7) + ' 156';
      var jar = function (x) { return [R(x - 24, 214, 48, 50, 12), R(x - 20, 202, 40, 14, 5)]; };
      return [d.bg(), P('M-30 60 Q-10 30 20 40 Q40 20 66 34 Q90 30 90 56 L-30 56Z'), P('M310 50 Q326 26 352 34 Q372 18 394 34 Q414 34 414 52Z'),
        P('M0 368 L400 368 L400 400 L0 400Z'),
        R(40, 100, 320, 270),
        R(110, 40, 180, 60, 18), C(158, 70, 20), R(190, 58, 80, 24, 12),
        aw, P(scal + 'Z'),
        R(60, 190, 170, 140, 8), R(72, 200, 146, 118, 4), R(72, 266, 146, 14),
        jar(105), jar(145), jar(185),
        C(100, 296, 14), C(136, 298, 13), C(172, 296, 14), C(206, 300, 12),
        R(250, 196, 90, 172, 10), R(266, 214, 58, 60, 28), C(326, 290, 9),
        R(364, 270, 18, 100, 8), C(373, 248, 32), swirl(373, 248, 32, 3, 30)];
    } }

  ],

  /* bonus: Gingerbread House */
  bonus: { id: 'sweet-treats-gingerbread-house', name: 'Gingerbread House', sw: 2, draw: function () {
    var snow = function (x, y, r) { return d.star(x, y, r, r * 0.5, 6); };
    var cane = function (x, y, flip) {
      return P('M-8 60 L-8 -20 Q-8 -46 16 -46 Q40 -46 40 -20 L40 -8 L24 -8 L24 -20 Q24 -30 16 -30 Q8 -30 8 -20 L8 60Z', tr(x, y) + (flip ? ' scale(-1 1)' : ''));
    };
    var man = function (x, y) {
      return [P('M-14 -26 L14 -26 Q40 -30 46 -16 Q48 -4 20 -4 L22 20 Q34 40 26 48 Q16 52 8 36 L0 26 L-8 36 Q-16 52 -26 48 Q-34 40 -22 20 L-20 -4 Q-48 -4 -46 -16 Q-40 -30 -14 -26Z', tr(x, y)),
        C(x, y - 50, 29), C(x - 12, y - 54, 9.5), C(x + 12, y - 54, 9.5), C(x, y - 13, 10), C(x, y + 9, 10)];
    };
    return [d.bg(), snow(50, 50, 22), snow(350, 40, 20), snow(40, 160, 18), snow(366, 150, 20),
      P('M0 340 Q60 320 120 336 Q200 350 280 334 Q340 322 400 338 L400 400 L0 400Z'),
      R(262, 84, 40, 80, 6), P(bumpy(282, 82, 18, 6, 4)),
      R(86, 196, 228, 162),
      P('M60 210 L200 76 L340 210Z'),
      P('M44 214 L200 62 L356 214 L334 222 L200 92 L66 222Z'),
      C(200, 120, 13), C(160, 164, 12), C(240, 164, 12), C(120, 196, 11), C(200, 180, 12), C(280, 196, 11),
      R(106, 218, 56, 48, 10), R(238, 218, 56, 48, 10), R(98, 264, 72, 16, 8), R(230, 264, 72, 16, 8),
      P('M166 358 L166 300 Q200 262 234 300 L234 358Z'), C(220, 330, 9),
      C(104, 336, 11), C(296, 336, 11), C(134, 340, 9), C(266, 340, 9),
      cane(150, 324, true), cane(250, 324),
      man(360, 330),
      E(150, 382, 26, 10), E(210, 386, 26, 10), E(270, 380, 22, 9)];
  } }
  });
})();
