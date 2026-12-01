/* Mandalas book: nine pictures that get harder group by group, and a bonus.
   Every picture is an ordered list of closed shapes on a 400 x 400 canvas (see draw.js). */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, R = d.R, P = d.P, ring = d.ring, petal = d.petal, star = d.star, dots = d.dots, bg = d.bg;

  /* ---------- small helpers for this book ---------- */
  /* turn a shape drawn at the top of the circle by a degrees around the middle */
  var at = function (a, x, y, s) {
    return 'rotate(' + a + ' 200 200) translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '');
  };
  /* a heart pointing down, about 56 wide at s = 1 */
  var HEART = 'M0 20 C-30 0 -30 -26 -13 -26 C-5 -26 0 -21 0 -13 C0 -21 5 -26 13 -26 C30 -26 30 0 0 20Z';
  /* a crescent moon opening to the right, about 2r tall */
  var moon = function (r) {
    return 'M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 1 0 ' + (r * 0.9) + ' ' + (r * 0.45) + 'A' + (r * 0.8) + ' ' + (r * 0.8) + ' 0 1 1 0 ' + (-r) + 'Z';
  };
  /* the four corner circles outside the big round frame */
  var corners = function (r) { return [C(r + 6, r + 6, r), C(394 - r, r + 6, r), C(r + 6, 394 - r, r), C(394 - r, 394 - r, r)]; };

  CB.addBook({
    id: 'mandalas', name: 'Mandalas', color: '#b4a0d6',
    pics: [

      /* 1 Flower Wheel */
      { id: 'mandalas-flower-wheel', name: 'Flower Wheel', draw: function () {
        return [bg(), C(200, 200, 176),
          ring(8, function (a) { return petal(56, 168, 44, a); }),
          C(200, 200, 62), C(200, 200, 26)];
      } },

      /* 2 Snowflake */
      { id: 'mandalas-snowflake', name: 'Snowflake', draw: function () {
        return [bg(), C(200, 200, 182),
          ring(6, function (a) { return R(186, 58, 28, 150, 14, d.rot(a)); }),
          ring(6, function (a) { var s = star(200, 60, 34, 18, 6); s.a.transform = d.rot(a); return s; }),
          star(200, 200, 52, 40, 6), C(200, 200, 20)];
      } },

      /* 3 Heart Ring */
      { id: 'mandalas-heart-ring', name: 'Heart Ring', draw: function () {
        return [bg(), corners(22), C(200, 200, 180),
          ring(8, function (a) { return P(HEART, at(a, 200, 78, 1.5)); }),
          C(200, 200, 70), P(HEART, 'translate(200 206) scale(1.5)')];
      } },

      /* 4 Star Tile (kept) */
      { id: 'mandalas-star-tile', name: 'Star Tile', kept: true, sw: 2, draw: function () {
        return [bg(), C(28, 28, 20), C(372, 28, 20), C(28, 372, 20), C(372, 372, 20),
          C(200, 200, 182), ring(12, function (a) { return petal(118, 176, 24, a); }), C(200, 200, 120), star(200, 200, 118, 64, 8),
          C(200, 200, 60), star(200, 200, 58, 30, 6), C(200, 200, 16)];
      } },

      /* 5 Butterfly Mandala */
      { id: 'mandalas-butterfly-mandala', name: 'Butterfly Mandala', draw: function () {
        var fly = function (a) {
          return [P('M0 -6 C-20 -60 -78 -66 -70 -24 C-66 2 -30 8 0 0Z', at(a, 200, 92)), P('M0 -6 C20 -60 78 -66 70 -24 C66 2 30 8 0 0Z', at(a, 200, 92)),
            P('M0 0 C-30 4 -60 26 -44 48 C-30 62 -8 40 0 14Z', at(a, 200, 92)), P('M0 0 C30 4 60 26 44 48 C30 62 8 40 0 14Z', at(a, 200, 92)),
            R(-9, -34, 18, 66, 9, at(a, 200, 92))];
        };
        return [bg(), corners(24), C(200, 200, 184), fly(0), fly(90), fly(180), fly(270),
          C(200, 200, 40)];
      } },

      /* 6 Moon Mandala */
      { id: 'mandalas-moon-mandala', name: 'Moon Mandala', draw: function () {
        return [bg(), corners(24), C(200, 200, 186),
          ring(8, function (a) { return P(moon(30), at(a, 200, 52) + ' rotate(-90)'); }),
          ring(8, function (a) { var s = star(200, 66, 26, 13, 5); s.a.transform = d.rot(a); return s; }, 22.5),
          C(200, 200, 96), star(200, 200, 92, 52, 8), C(200, 200, 40)];
      } },

      /* 7 Lotus (kept) */
      { id: 'mandalas-lotus', name: 'Lotus', kept: true, sw: 2, draw: function () {
        return [bg(), C(200, 200, 186), ring(16, function (a) { return petal(96, 180, 26, a); }), C(200, 200, 98),
          ring(8, function (a) { return petal(36, 132, 40, a); }, 22.5), ring(8, function (a) { return petal(40, 100, 20, a); }), C(200, 200, 44),
          ring(8, function (a) { return petal(8, 42, 12, a); }), C(200, 200, 10)];
      } },

      /* 8 Sun Mandala (kept) */
      { id: 'mandalas-sun-mandala', name: 'Sun Mandala', kept: true, sw: 1.8, draw: function () {
        return [bg(), C(200, 200, 190), ring(24, function (a) { return petal(150, 188, 14, a); }),
          C(200, 200, 150), ring(12, function (a) { return petal(90, 148, 26, a); }), ring(12, function (a) { return petal(96, 140, 12, a); }, 15), C(200, 200, 92),
          dots(12, 78, 8), C(200, 200, 64), star(200, 200, 60, 36, 12), C(200, 200, 30), ring(6, function (a) { return petal(4, 28, 10, a); }), C(200, 200, 8)];
      } },

      /* 9 Mandala (kept) */
      { id: 'mandalas-mandala', name: 'Mandala', kept: true, sw: 1.8, draw: function () {
        return [bg(), C(200, 200, 192), dots(24, 178, 9),
          ring(16, function (a) { return petal(118, 168, 22, a); }), ring(16, function (a) { return petal(112, 150, 12, a); }, 11.25), C(200, 200, 116),
          ring(12, function (a) { return petal(80, 124, 14, a); }, 15), ring(12, function (a) { return petal(66, 128, 30, a); }), C(200, 200, 68),
          ring(8, function (a) { return petal(22, 66, 20, a); }), star(200, 200, 30, 18, 8), C(200, 200, 12), C(200, 200, 5)];
      } }
    ],

    /* bonus: Grand Mandala */
    bonus: { id: 'mandalas-grand-mandala', name: 'Grand Mandala', sw: 2, draw: function () {
      return [bg(), corners(26), C(200, 200, 192),
        ring(16, function (a) { return petal(132, 190, 26, a); }),
        C(200, 200, 136),
        ring(8, function (a) { return petal(62, 132, 34, a); }),
        ring(8, function (a) { return P(HEART, at(a, 200, 88, 0.8)); }, 22.5),
        dots(8, 76, 9, 22.5),
        C(200, 200, 66), star(200, 200, 62, 38, 8), C(200, 200, 30)];
    } }
  });
})();
