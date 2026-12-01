/* Kept pictures that belong to a book written by someone else.
   Loaded before the book files. The Princesses file uses CB.kept.castle at its place 5. */
(function () {
  'use strict';
  var d = CB.draw, C = d.C, R = d.R, P = d.P, star = d.star, bg = d.bg;
  CB.kept = {
    castle: {
      id: 'princesses-castle', name: 'Castle', kept: true, place: 5,
      draw: function () {
        return [bg(), C(70, 60, 24), star(330, 50, 10, 4, 5),
          P('M0 340 Q200 320 400 340 L400 400 L0 400Z'),
          R(160, 100, 80, 110), P('M150 100 L200 30 L250 100Z'), R(197, 8, 5, 26), P('M202 10 L232 19 L202 28Z'),
          R(130, 200, 140, 140), R(136, 188, 22, 14), R(178, 188, 22, 14), R(220, 188, 22, 14),
          R(70, 140, 70, 200), P('M60 140 L105 60 L150 140Z'), R(260, 140, 70, 200), P('M250 140 L295 60 L340 140Z'),
          R(92, 180, 26, 36, 13), R(282, 180, 26, 36, 13), R(186, 130, 28, 36, 14),
          P('M175 340 L175 290 Q200 262 225 290 L225 340Z'), P('M175 340 L225 340 L250 400 L150 400Z')];
      }
    }
  };
})();
