/* Birds book: nine pictures that get harder group by group, and a bonus.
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
  /* a leaf growing from (x,y), len long and 2w wide, pointing up turned by a degrees */
  var leaf = function (x, y, len, w, a) {
    return P('M' + x + ' ' + y + 'Q' + (x + w) + ' ' + (y - len / 2) + ' ' + x + ' ' + (y - len) + 'Q' + (x - w) + ' ' + (y - len / 2) + ' ' + x + ' ' + y + 'Z', d.rot(a, x, y));
  };
  /* a cattail: stem and fluffy head (two parts) */
  var cattail = function (x, y, h) { return [R(x - 9, y, 18, h, 9), E(x, y + 8, 12, 26)]; };
  /* a pointed beak: tip at (tx,ty), base centred at (bx,by), half as wide as h */
  var beak = function (bx, by, tx, ty, h) {
    var dx = tx - bx, dy = ty - by, l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l * h, ny = dx / l * h;
    return P('M' + (bx + nx).toFixed(1) + ' ' + (by + ny).toFixed(1) + 'Q' + ((bx + tx) / 2 + nx * 0.7).toFixed(1) + ' ' + ((by + ty) / 2 + ny * 0.7).toFixed(1) + ' ' + tx + ' ' + ty +
      'Q' + ((bx + tx) / 2 - nx * 0.7).toFixed(1) + ' ' + ((by + ty) / 2 - ny * 0.7).toFixed(1) + ' ' + (bx - nx).toFixed(1) + ' ' + (by - ny).toFixed(1) + 'Z');
  };

  /* a smooth tube (necks, legs) from (x0,y0) along a chain of curves, each [x1,y1,x2,y2,x3,y3]
     continuing from the last point; width w0 at the start to w1 at the end, round ends */
  var tube = function (x0, y0, segs, w0, w1) {
    var pts = [], px = x0, py = y0, n = 14, f = function (v) { return v.toFixed(1); };
    segs.forEach(function (s, k) {
      for (var i = k ? 1 : 0; i <= n; i++) {
        var t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
        pts.push([a * px + b * s[0] + c * s[2] + e * s[4], a * py + b * s[1] + c * s[3] + e * s[5]]);
      }
      px = s[4]; py = s[5];
    });
    var L = [], Rt = [], m = pts.length;
    for (var i = 0; i < m; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(m - 1, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      var w = (w0 + (w1 - w0) * i / (m - 1)) / 2;
      L.push(f(pts[i][0] - dy / l * w) + ' ' + f(pts[i][1] + dx / l * w));
      Rt.push(f(pts[i][0] + dy / l * w) + ' ' + f(pts[i][1] - dx / l * w));
    }
    Rt.reverse();
    return P('M' + L.join('L') + 'A' + w1 / 2 + ' ' + w1 / 2 + ' 0 0 0 ' + Rt[0] + 'L' + Rt.slice(1).join('L') + 'A' + w0 / 2 + ' ' + w0 / 2 + ' 0 0 0 ' + L[0] + 'Z');
  };

  /* a round head with a pointed beak, in one part: head centred at (cx,cy), radius r, beak len long, facing left */
  var headBeak = function (cx, cy, r, len) {
    var x0 = (cx - r * 0.8).toFixed(1), y0 = (cy - r * 0.6).toFixed(1), y1 = (cy + r * 0.6).toFixed(1);
    return P('M' + x0 + ' ' + y0 + 'A' + r + ' ' + r + ' 0 1 1 ' + x0 + ' ' + y1 + 'L' + (cx - r - len) + ' ' + (cy + r * 0.15).toFixed(1) + 'Z');
  };

  /* the same, facing right */
  var headBeakR = function (cx, cy, r, len) {
    var x0 = (cx + r * 0.8).toFixed(1), y0 = (cy + r * 0.6).toFixed(1), y1 = (cy - r * 0.6).toFixed(1);
    return P('M' + x0 + ' ' + y0 + 'A' + r + ' ' + r + ' 0 1 1 ' + x0 + ' ' + y1 + 'L' + (cx + r + len) + ' ' + (cy + r * 0.15).toFixed(1) + 'Z');
  };

  /* ---------- 5 Night Owl: kept from today's app, unchanged ---------- */
  var owl = { id: 'birds-night-owl', name: 'Night Owl', kept: true, draw: function () {
    return [bg(), C(330, 68, 34), star(70, 70, 12, 5, 5), star(120, 40, 8, 3, 5), star(60, 150, 8, 3, 5),
      P('M0 318 Q200 298 400 326 L400 348 Q200 322 0 344Z'),
      both(P('M126 150 L132 92 L172 128Z')), E(200, 218, 84, 100), E(200, 252, 54, 64),
      [[170, 235], [210, 235], [190, 265]].map(function (p) { return P('M' + p[0] + ' ' + p[1] + ' q10 14 20 0 q-10 7 -20 0Z'); }),
      both(P('M118 196 Q98 270 152 312 Q130 252 142 192Z')),
      both(C(166, 170, 32)), both(C(166, 172, 14)), both(C(160, 166, 4)),
      P('M188 192 L212 192 L200 216Z'), E(178, 318, 14, 8), E(222, 318, 14, 8)];
  } };

  CB.addBook({
    id: 'birds', name: 'Birds', color: '#e9d27a',
    pics: [

      /* 1 Chick */
      { id: 'birds-chick', name: 'Chick', draw: function () {
        return [bg(), C(338, 62, 30), cloud(84, 64, 0.8),
          P('M0 324 Q200 304 400 324 L400 400 L0 400Z'),
          P('M184 136 Q170 96 194 90 Q192 112 208 98 Q226 98 216 136Z'),
          C(200, 222, 92), both(E(110, 238, 24, 42, 'rotate(20 110 238)')),
          P('M96 286 L122 256 L148 286 L174 254 L200 286 L226 254 L252 286 L278 256 L304 286 Q304 372 200 374 Q96 372 96 286Z'),
          both(C(166, 194, 13)), P('M174 214 Q200 206 226 214 L200 250Z'), both(C(140, 230, 13)),
          posy(48, 360, 28)];
      } },

      /* 2 Duck */
      { id: 'birds-duck', name: 'Duck', draw: function () {
        return [bg(), C(334, 60, 28), cloud(234, 80, 0.75),
          P('M0 280 Q50 266 100 280 Q150 294 200 280 Q250 266 300 280 Q350 294 400 280 L400 400 L0 400Z'),
          P('M84 262 Q84 344 196 344 Q296 344 322 274 L356 214 Q326 228 302 238 Q262 252 200 250 L150 250 Q92 248 84 262Z'),
          P('M182 282 Q214 240 288 254 Q278 314 218 316 Q184 312 182 282Z'),
          C(140, 216, 52), P('M92 202 Q42 200 40 220 Q44 242 92 238Z'), C(152, 200, 13),
          P('M0 326 Q50 314 100 326 Q150 338 200 326 Q250 314 300 326 Q350 338 400 326 L400 400 L0 400Z'),
          E(320, 370, 46, 14), E(64, 366, 38, 13)];
      } },

      /* 3 Penguin */
      { id: 'birds-penguin', name: 'Penguin', draw: function () {
        return [bg(), C(334, 62, 30), cloud(76, 66, 0.8),
          P('M0 318 L0 196 L38 158 L74 206 L104 184 L150 318Z'), P('M262 318 L302 226 L330 248 L362 206 L400 236 L400 318Z'),
          P('M0 312 Q200 296 400 312 L400 400 L0 400Z'),
          both(P('M126 196 Q70 250 90 308 Q122 272 138 232Z')),
          E(200, 224, 84, 120),
          P('M200 150 Q170 118 146 150 Q130 182 136 240 Q140 320 200 330 Q260 320 264 240 Q270 182 254 150 Q230 118 200 150Z'),
          both(C(174, 176, 13)), P('M174 200 Q200 192 226 200 L200 236Z'), both(C(152, 216, 12)),
          both(E(164, 348, 30, 13))];
      } },

      /* 4 Robin */
      { id: 'birds-robin', name: 'Robin', draw: function () {
        return [bg(), C(340, 58, 28), cloud(88, 58, 0.75), cloud(250, 86, 0.5),
          leaf(28, 318, 58, 26, -140), leaf(300, 326, 58, 26, 150),
          P('M0 302 Q120 282 220 298 Q320 312 400 292 L400 320 Q320 340 220 326 Q120 310 0 330Z'),
          leaf(56, 298, 60, 26, -35), leaf(334, 302, 60, 26, 40), leaf(374, 298, 54, 24, -10),
          C(80, 342, 13), C(108, 348, 13), C(350, 340, 13), C(378, 336, 13),
          P('M262 230 L344 194 L354 230 L274 264Z'),
          E(214, 236, 76, 58), P('M114 200 Q104 270 176 292 Q212 298 226 286 Q170 262 182 208Z'), C(150, 176, 46),
          P('M200 222 Q252 192 308 226 Q272 270 210 262Z'),
          P('M108 148 L66 176 L108 204Z'), C(146, 164, 12)];
      } },

      /* 5 Night Owl (kept) */
      owl,

      /* 6 Parrot */
      { id: 'birds-parrot', name: 'Parrot', draw: function () {
        return [bg(), leaf(0, 140, 200, 48, 60), leaf(400, 120, 190, 46, -62), leaf(400, 300, 150, 40, -70),
          P('M182 284 Q158 340 164 398 L190 398 Q192 340 202 288Z'), P('M196 288 Q200 340 204 400 L230 400 Q224 340 214 288Z'), P('M212 284 Q236 330 262 380 L284 368 Q256 320 226 280Z'),
          P('M0 318 Q200 300 400 324 L400 348 Q200 326 0 342Z'),
          E(200, 224, 60, 88),
          P('M170 168 Q132 226 156 296 Q180 330 210 302 Q236 240 208 182 Q192 160 170 168Z'),
          P('M146 238 Q150 290 170 312 Q196 324 212 296 Q222 268 220 236 Q184 256 146 238Z'),
          P('M156 286 Q166 312 184 318 Q204 314 214 284 Q186 300 156 286Z'),
          P('M188 88 Q166 40 194 30 Q202 60 212 82Z'), P('M210 84 Q222 32 254 42 Q236 66 232 94Z'),
          C(204, 128, 50), C(222, 120, 13),
          P('M246 104 Q304 100 298 158 Q292 172 280 170 Q284 140 248 144Z'), P('M250 144 Q280 142 282 168 Q262 176 248 162Z'),
          E(182, 318, 15, 11), E(220, 320, 15, 11),
          posy(64, 318, 28), posy(342, 326, 28)];
      } },

      /* 7 Flamingo */
      { id: 'birds-flamingo', name: 'Flamingo', sw: 2.2, draw: function () {
        return [bg(), C(338, 56, 26), cloud(258, 44, 0.6), cloud(66, 160, 0.55),
          P('M0 250 Q100 214 200 244 Q300 210 400 240 L400 280 L0 280Z'),
          R(0, 272, 400, 128),
          cattail(30, 214, 120), cattail(60, 236, 100), cattail(372, 222, 110),
          P('M300 300 Q320 276 344 290 L360 278 L360 306 L344 296 Q322 314 300 300Z'),
          E(76, 336, 44, 14), E(318, 368, 44, 14), posy(76, 326, 22), posy(326, 360, 22),
          E(240, 358, 56, 13),
          tube(252, 196, [[262, 216, 276, 240, 286, 262], [266, 256, 244, 250, 224, 246]], 16, 13), C(286, 262, 10),
          P('M228 238 L228 254 L204 264 Q196 248 206 236Z'),
          tube(236, 196, [[236, 230, 238, 260, 238, 282], [238, 304, 240, 326, 240, 348]], 16, 14), C(238, 282, 10),
          P('M228 344 L252 344 L264 358 Q240 368 212 358Z'),
          d.petal(0, 44, 13, 70, 314, 154), d.petal(0, 42, 12, 100, 314, 154),
          tube(204, 170, [[168, 160, 138, 142, 142, 112], [146, 82, 186, 90, 186, 64], [186, 52, 180, 46, 170, 46]], 22, 17),
          P('M176 172 C176 140 214 128 256 132 C290 136 316 140 328 152 C318 178 296 200 256 204 C210 208 176 200 176 172Z'),
          d.petal(0, 50, 12, 96, 284, 160), d.petal(0, 44, 11, 116, 278, 170),
          P('M204 162 C218 140 266 136 306 146 C298 172 270 190 236 192 C216 192 202 182 204 162Z'),
          C(168, 46, 21),
          P('M152 34 C134 30 112 38 109 56 C108 68 112 78 118 88 C122 76 128 68 134 64 C142 60 150 60 156 58Z'),
          P('M108 50 L131 56 C126 66 122 76 118 88 C111 78 107 64 108 50Z'),
          C(172, 41, 9)];
      } },

      /* 8 Swan */
      { id: 'birds-swan', name: 'Swan', sw: 2.2, draw: function () {
        var tree = function (x, y) { return [R(x - 9, y, 18, 40, 4), C(x, y - 14, 26)]; };
        var body = 'M120 282 C120 250 150 236 186 244 C230 254 282 250 342 226 C336 272 308 322 230 330 C160 334 120 316 120 282Z';
        var wing = 'M178 284 C180 250 228 230 286 230 C306 230 320 226 332 218 C326 256 298 290 246 296 C206 300 178 298 178 284Z';
        return [bg(), C(338, 56, 26), cloud(84, 52, 0.7), cloud(230, 76, 0.5),
          P('M0 222 Q100 160 200 212 Q300 152 400 202 L400 250 L0 250Z'),
          tree(50, 196), tree(256, 180),
          R(0, 240, 400, 160),
          cattail(344, 200, 110), cattail(370, 214, 100), cattail(394, 206, 100),
          E(224, 330, 150, 16),
          tube(154, 274, [[120, 258, 106, 222, 112, 190], [118, 156, 146, 142, 144, 114], [142, 96, 130, 88, 116, 92]], 24, 17),
          P(body),
          P(wing),
          P('M100 84 Q76 94 62 118 Q88 116 106 108Z'),
          E(114, 98, 21, 17, 'rotate(-10 114 98)'),
          C(121, 92, 9),
          E(60, 300, 36, 13), E(84, 364, 40, 14), posy(74, 290, 22), posy(108, 354, 22),
          E(320, 368, 54, 9),
          P('M282 350 C282 338 292 332 304 336 C318 340 336 338 358 326 C356 346 344 366 318 368 C296 370 282 362 282 350Z'),
          P('M302 352 C304 342 322 338 344 336 C340 352 330 360 316 362 C306 362 302 358 302 352Z'),
          C(296, 324, 17), P('M284 312 L254 328 L286 338Z'), C(304, 318, 9.5)];
      } },

      /* 9 Hummingbird */
      { id: 'birds-hummingbird', name: 'Hummingbird', sw: 2.2, draw: function () {
        var trumpet = function (x, y, a) {
          return [P('M' + (x - 9) + ' ' + y + 'L' + (x - 22) + ' ' + (y + 52) + 'Q' + x + ' ' + (y + 64) + ' ' + (x + 22) + ' ' + (y + 52) + 'L' + (x + 9) + ' ' + y + 'Z', d.rot(a, x, y)),
            E(x, y + 54, 24, 11, d.rot(a, x, y))];
        };
        return [bg(), C(60, 56, 28), cloud(160, 50, 0.6), cloud(80, 330, 0.7),
          P('M300 400 Q276 300 318 222 Q348 160 326 96 L346 90 Q372 164 338 228 Q300 300 324 400Z'),
          leaf(330, 120, 60, 20, -60), leaf(338, 200, 64, 21, 60), leaf(316, 290, 60, 22, 70), leaf(310, 340, 60, 20, 55), leaf(334, 110, 54, 18, 40),
          trumpet(328, 150, 40), trumpet(318, 238, 50), trumpet(306, 316, 45),
          E(360, 360, 12, 20), E(372, 90, 12, 20, 'rotate(30 372 90)'),
          P('M156 200 Q126 104 176 50 Q206 120 196 202Z'),
          d.petal(8, 74, 20, 250, 104, 250), d.petal(8, 80, 20, 225, 104, 250), d.petal(8, 72, 20, 200, 104, 250),
          E(150, 226, 64, 34, 'rotate(-30 150 226)'),
          E(156, 240, 40, 16, 'rotate(-30 156 240)'),
          headBeakR(214, 180, 30, 58), E(214, 198, 18, 10, 'rotate(-15 214 198)'), C(222, 172, 9.5),
          P('M158 206 Q96 172 68 100 Q140 100 194 198Z'),
          P('M68 100 Q106 100 136 122 Q106 130 82 124Z'),
          posy(36, 372, 24), posy(200, 364, 24)];
      } }

    ],

    /* bonus: Peacock */
    bonus: { id: 'birds-peacock', name: 'Peacock', sw: 2, draw: function () {
      var angs = [-80, 80, -60, 60, -40, 40, -20, 20];
      var spot = function (a, r, rx, ry) {
        var t = (a - 90) * Math.PI / 180;
        return E(+(200 + r * Math.cos(t)).toFixed(1), +(282 + r * Math.sin(t)).toFixed(1), rx, ry, d.rot(a, +(200 + r * Math.cos(t)).toFixed(1), +(282 + r * Math.sin(t)).toFixed(1)));
      };
      return [bg(),
        P('M0 330 Q200 312 400 330 L400 400 L0 400Z'),
        P('M200 282 L22 250 A182 182 0 0 1 378 250Z'),
        angs.map(function (a) { return d.petal(30, 196, 40, a, 200, 282); }),
        angs.map(function (a) { return spot(a, 150, 22, 30); }),
        angs.map(function (a) { return spot(a, 150, 9, 12); }),
        both(E(186, 322, 18, 11)),
        P('M200 150 Q176 150 178 190 Q180 232 158 270 Q148 312 200 318 Q252 312 242 270 Q220 232 222 190 Q224 150 200 150Z'),
        both(P('M182 206 Q146 236 156 294 Q176 284 188 244Z')),
        C(184, 92, 10), C(200, 84, 10), C(216, 92, 10),
        C(200, 140, 30), both(C(188, 132, 9.5)), P('M184 148 Q200 142 216 148 L200 178Z'),
        posy(46, 362, 24), posy(354, 364, 24)];
    } }
  });
})();
