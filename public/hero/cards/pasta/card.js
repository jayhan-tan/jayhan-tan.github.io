/* pasta: rigatoni carbonara on a plate seen from above; the egg and pecorino sauce pools, twelve rigatoni tumble into a ring round the words, guanciale lands among them and pepper is ground over. */
(function () {
  var C = "hc-pasta";

  /* one rigatoni, long axis along x: a short wide tube, ridged along its length, cut straight, open end on the left, glossy with sauce */
  var TUBE =
    '<g id="hc-pasta-tube">' +
    '<path d="M-15-14.500H15a7.500 14.500 0 0 1 0 29H-15a7.500 14.500 0 0 1 0-29z" fill="#F4D07A"/>' +
    '<path d="M-15 5H22a7.500 14.500 0 0 1-7 9.500H-15z" fill="#E8BE60"/>' +
    '<path d="M-9.800-10.500H20.200M-8.400-7H21.600M-7.700-3.500H22.300M-7.500 0H22.500M-7.700 3.500H22.300M-8.400 7H21.600M-9.800 10.500H20.200" stroke="#CB9A3C" stroke-width="1.300" stroke-linecap="round"/>' +
    '<path d="M-5-8.800H15" stroke="#FFF8DC" stroke-opacity=".8" stroke-width="2.200" stroke-linecap="round"/>' +
    '<ellipse cx="-15" cy="0" rx="7.500" ry="14.500" fill="#FAE5AC"/>' +
    '<ellipse cx="-15" cy="0" rx="7.500" ry="14.500" fill="none" stroke="#CB9A3C" stroke-width="1.200"/>' +
    '<ellipse cx="-14.600" cy="0" rx="4.800" ry="10.600" fill="#BC8A34"/>' +
    '<path d="M-14.600-10.600a4.800 10.600 0 0 1 0 21.200a7.400 10.600 0 0 0 0-21.200z" fill="#936522"/>' +
    '</g>';

  /* one piece of guanciale: a browned cube with its band of fat */
  var PORK =
    '<g id="hc-pasta-pork">' +
    '<rect x="-6.500" y="-5" width="13" height="10" rx="2.200" fill="#A9482F"/>' +
    '<rect x="-6.500" y="-.500" width="13" height="2.800" fill="#E9B893"/>' +
    '<path d="M-4.300-5H4.300a2.200 2.200 0 0 1 2.200 2.200v.6H-6.500v-.6A2.200 2.200 0 0 1-4.300-5z" fill="#7C331F"/>' +
    '</g>';

  /* angle round the plate, distance from its centre, turn away from the tangent, drop order */
  var TUBES = [
    [-90, 109, 6, 3], [-61, 111, -16, 9], [-29, 108, 12, 0], [2, 111, -5, 6], [31, 108, 17, 11], [60, 111, -12, 2],
    [91, 108, 4, 8], [121, 111, -17, 5], [150, 108, 10, 1], [181, 111, -6, 10], [211, 108, 15, 4], [240, 111, -10, 7]
  ];
  /* angle, distance, turn */
  var PORKS = [
    [-76, 96, 20], [-45, 121, -30], [-14, 97, 65], [17, 121, 10], [46, 95, -40], [75, 121, 80], [106, 96, 15],
    [136, 121, -20], [165, 95, 50], [196, 121, -65], [226, 96, 30], [255, 121, -10], [-100, 121, 40], [61, 108, 5]
  ];

  function at(angle, dist) {
    var rad = angle * Math.PI / 180;
    return (150 + dist * Math.cos(rad)).toFixed(1) + " " + (150 + dist * Math.sin(rad)).toFixed(1);
  }

  /* a wavy closed outline round the plate centre */
  function blob(base, wave, lobes, phase) {
    var d = "";
    for (var a = 0; a < 360; a += 6) d += (a ? "L" : "M") + at(a, base + wave * Math.sin((a * lobes + phase) * Math.PI / 180));
    return d + "z";
  }

  function art() {
    var s =
      '<svg class="' + C + '__art" viewBox="0 0 300 300" width="300" height="300" aria-hidden="true">' +
      '<defs>' + TUBE + PORK + '</defs>' +
      '<circle cx="150" cy="150" r="148" fill="#E4DAC3"/>' +
      '<circle cx="150" cy="148.500" r="146.500" fill="#FBF8EF"/>' +
      '<circle cx="150" cy="148.500" r="141" fill="none" stroke="#BE5B40" stroke-width="2"/>' +
      '<circle cx="150" cy="149" r="135" fill="#EDE5D2"/>' +
      '<circle cx="150" cy="150.500" r="133.500" fill="#FBF8EF"/>' +
      /* the sauce: pale gold, glossy, a ring under the pasta */
      '<g class="' + C + '__sauce">' +
      '<path fill-rule="evenodd" d="' + blob(129, 2.5, 5, 20) + blob(89, 3, 4, 70) + '" fill="#F3DC96"/>' +
      '<path fill-rule="evenodd" d="' + blob(125, 2.5, 5, 50) + blob(94, 3, 4, 100) + '" fill="#F6E4AA"/>' +
      '<path d="M' + at(-150, 124) + 'A124 124 0 0 1 ' + at(-122, 124) + 'M' + at(20, 123) + 'A123 123 0 0 1 ' + at(40, 123) + 'M' + at(100, 96) + 'A96 96 0 0 1 ' + at(124, 96) + '" fill="none" stroke="#FFFBEA" stroke-width="2.400" stroke-linecap="round"/>' +
      '</g>';
    TUBES.forEach(function (t, n) {
      var turn = t[0] + 90 + t[2] + (n % 3 === 1 ? 180 : 0);
      s += '<g class="' + C + '__tube" style="--i:' + t[3] + '"><use href="#hc-pasta-tube" transform="translate(' + at(t[0], t[1]) + ') rotate(' + turn + ')"/></g>';
    });
    PORKS.forEach(function (p, n) {
      s += '<g class="' + C + '__pork" style="--i:' + n + '"><use href="#hc-pasta-pork" transform="translate(' + at(p[0], p[1]) + ') rotate(' + p[2] + ')"/></g>';
    });
    /* coarse black pepper and grated pecorino, scattered the same way every time */
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    s += '<g class="' + C + '__dust">';
    var cheese = "";
    var pepper = "";
    for (var k = 0; k < 64; k++) {
      var p = at(rnd() * 360, 90 + rnd() * 38).split(" ");
      if (k % 2) {
        cheese += "M" + p[0] + " " + p[1] + "l" + (rnd() * 5 - 2.5).toFixed(1) + " " + (rnd() * 5 - 2.5).toFixed(1);
      } else {
        pepper += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (0.8 + rnd() * 0.8).toFixed(1) + '"/>';
      }
    }
    s += '<path d="' + cheese + '" stroke="#FFFCF0" stroke-width="1.600" stroke-linecap="round"/>' +
      '<g fill="#2A2420">' + pepper + '</g></g></svg>';
    return s;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function textBlock(item) {
    var box = el("div", C + "__text");
    box.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
    box.appendChild(el("h3", C + "__name", item.name));
    box.appendChild(el("p", C + "__sentence", item.sentence));
    if (item.points && item.points.length) {
      var list = el("ul", C + "__points");
      item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
      box.appendChild(list);
    }
    if (item.target && item.target.href) {
      var link = el("a", C + "__link", item.target.label || "Open");
      link.href = item.target.href;
      box.appendChild(link);
    }
    return box;
  }

  window.HeroCards.register("pasta", {
    width: 300,
    height: 300,
    anchor: { x: 3, y: 150 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = art();
      card.appendChild(textBlock(item));
      root.appendChild(card);
    },
    open: function (root) {
      var card = root.querySelector("." + C + "__card");
      card.classList.toggle("is-reduced", window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      void card.offsetWidth;
      card.classList.add("is-open");
    },
    close: function (root) {
      root.querySelector("." + C + "__card").classList.remove("is-open");
    }
  });
})();
