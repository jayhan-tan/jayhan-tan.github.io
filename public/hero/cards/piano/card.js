/* piano: a page of music rises onto the desk and the opening of the Rondo is played; each key writes its note onto the staff. */
(function () {
  var C = "hc-piano";
  var START = 220;
  var UNIT = 20;
  var INK = "#141413";

  /* Right hand, K. 331 third movement, upbeat to bar 4 (A minor, 2/4), checked against the Mutopia edition.
     s: staff steps above E4. t: onset in semiquavers. d: 16, 8 or 4. key: white index from C4, or the black key after that white. */
  var SYSTEMS = [
    { top: 14, first: 52, gap: 9.4, meter: true, marks: [
      { s: 4, t: 0, d: 16, key: "w6", g: "a" }, { s: 3, t: 1, d: 16, key: "w5", g: "a" }, { s: 2, t: 2, d: 16, key: "b4", sharp: true, g: "a" }, { s: 3, t: 3, d: 16, key: "w5", g: "a" },
      { bar: true },
      { s: 5, t: 4, d: 8, key: "w7" }, { rest: true, t: 6 },
      { s: 6, t: 8, d: 16, key: "w8", g: "b" }, { s: 5, t: 9, d: 16, key: "w7", g: "b" }, { s: 4, t: 10, d: 16, key: "w6", g: "b" }, { s: 5, t: 11, d: 16, key: "w7", g: "b" },
      { bar: true },
      { s: 7, t: 12, d: 8, key: "w9" }, { rest: true, t: 14 },
      { s: 8, t: 16, d: 16, key: "w10", g: "c" }, { s: 7, t: 17, d: 16, key: "w9", g: "c" }, { s: 6, t: 18, d: 16, key: "b8", sharp: true, g: "c" }, { s: 7, t: 19, d: 16, key: "w9", g: "c" },
      { bar: true, end: true }
    ] },
    { top: 68, first: 44, gap: 19, last: true, marks: [
      { s: 11, t: 20, d: 16, key: "w13", g: "d" }, { s: 10, t: 21, d: 16, key: "w12", g: "d" }, { s: 9, t: 22, d: 16, key: "b11", sharp: true, g: "d" }, { s: 10, t: 23, d: 16, key: "w12", g: "d" },
      { s: 11, t: 24, d: 16, key: "w13", g: "e" }, { s: 10, t: 25, d: 16, key: "w12", g: "e" }, { s: 9, t: 26, d: 16, key: "b11", g: "e" }, { s: 10, t: 27, d: 16, key: "w12", g: "e" },
      { bar: true },
      { s: 12, t: 28, d: 4, key: "w14" },
      { bar: true, end: true }
    ] }
  ];

  var CLEF = "M30 41c-2.500 0-4-1.800-4-4 0-3 2.500-5 5.500-5 3.500 0 6 2.700 6 6.300 0 4.200-3.400 7.200-8 7.200-5 0-8.500-3.700-8.500-8.700 0-4.800 3-8 6.500-11.300 3.300-3.100 5.500-6.300 5.500-10.500 0-2.800-1-4.800-2.300-4.800-1.700 0-3.200 2.800-3.200 6.700 0 2 .2 3.600.5 5.500l4.300 27c.6 3.800-1.300 6.100-4.300 6.100-2.300 0-3.800-1.300-3.800-3";
  var RIGHT = 246;

  function num(n) { return Math.round(n * 10) / 10; }
  function delay(t) { return START + t * UNIT; }

  function systemSvg(sys) {
    var top = sys.top;
    var out = "";
    var x = sys.first;
    var groups = {};
    var lines = "";
    for (var l = 0; l < 5; l++) lines += "M10 " + (top + l * 6) + "H" + RIGHT;
    out += '<path d="' + lines + '" stroke="#8A857A" stroke-width=".9"/>';
    out += '<g transform="translate(19 ' + top + ') scale(.857) translate(-30 -18)"><path d="' + CLEF + '" fill="none" stroke="' + INK + '" stroke-width="1.800" stroke-linecap="round"/></g>';
    if (sys.meter) {
      out += '<g font-family="Newsreader,Georgia,serif" font-weight="700" font-size="15" text-anchor="middle" fill="' + INK + '"><text x="38" y="' + (top + 11.5) + '">2</text><text x="38" y="' + (top + 23.500) + '">4</text></g>';
    }

    sys.marks.forEach(function (m) {
      if (m.bar) {
        if (m.end) { m.x = RIGHT; return; }
        x += 1;
        m.x = x;
        out += '<path d="M' + num(x) + " " + top + 'v24" stroke="#8A857A" stroke-width=".9"/>';
        x += 8;
        return;
      }
      if (m.rest) {
        var ry = top + 9;
        out += '<g class="' + C + '__note" style="--d:' + delay(m.t) + 'ms"><circle cx="' + num(x - 1) + '" cy="' + (ry + 1) + '" r="1.500" fill="' + INK + '"/><path d="M' + num(x - 1) + " " + (ry + 2.2) + "q3 .3 4.200-2l-2.800 9.500" + '" fill="none" stroke="' + INK + '" stroke-width="1.100" stroke-linecap="round"/></g>';
        x += sys.gap;
        return;
      }
      if (m.sharp) x += 4;
      m.x = x;
      m.y = top + 24 - m.s * 3;
      m.up = m.g === "a";
      if (m.g) (groups[m.g] = groups[m.g] || []).push(m);
      x += m.d === 16 ? sys.gap : sys.gap + 2;
    });

    /* beams run from the first stem end to the last; stems between meet that line */
    Object.keys(groups).forEach(function (g) {
      var ns = groups[g];
      var a = ns[0];
      var b = ns[ns.length - 1];
      var dir = a.up ? -1 : 1;
      var sx = function (n) { return n.x - dir * 3.1; };
      var y0 = a.y + dir * 17;
      var y1 = b.y + dir * 17;
      ns.forEach(function (n) { n.stem = y0 + (y1 - y0) * (sx(n) - sx(a)) / (sx(b) - sx(a)); });
      var d = "M" + num(sx(a)) + " " + num(y0) + "L" + num(sx(b)) + " " + num(y1) + "M" + num(sx(a)) + " " + num(y0 - dir * 3.4) + "L" + num(sx(b)) + " " + num(y1 - dir * 3.4);
      out += '<path class="' + C + '__beam" style="--d:' + (delay(a.t) + 20) + 'ms" pathLength="1" d="' + d + '" stroke="' + INK + '" stroke-width="2.200"/>';
    });

    sys.marks.forEach(function (m) {
      if (m.bar || m.rest) return;
      var dir = m.up ? -1 : 1;
      var sx = num(m.x - dir * 3.1);
      var end = m.stem == null ? m.y + dir * 17 : m.stem;
      var note = '<g class="' + C + '__note" style="--d:' + delay(m.t) + 'ms">';
      for (var s = 10; s <= m.s; s += 2) note += '<path d="M' + num(m.x - 5.500) + " " + (top + 24 - s * 3) + 'h11" stroke="#8A857A" stroke-width=".9"/>';
      if (m.sharp) note += '<path d="M' + num(m.x - 9.200) + " " + (m.y - 4.500) + "v9.500M" + num(m.x - 6.800) + " " + (m.y - 5) + 'v9.500" stroke="' + INK + '" stroke-width=".8"/><path d="M' + num(m.x - 10.500) + " " + (m.y - 0.600) + "l5-1.400M" + num(m.x - 10.500) + " " + (m.y + 2.800) + 'l5-1.400" stroke="' + INK + '" stroke-width="1.500"/>';
      note += '<ellipse cx="' + num(m.x) + '" cy="' + m.y + '" rx="3.600" ry="2.600" transform="rotate(-22 ' + num(m.x) + " " + m.y + ')" fill="' + INK + '"/>';
      note += '<path d="M' + sx + " " + m.y + "V" + num(end) + '" stroke="' + INK + '" stroke-width="1.100"/>';
      if (m.d === 8) note += '<path d="M' + sx + " " + num(end) + 'c.5-3.500 5-4.500 4.200-9" fill="none" stroke="' + INK + '" stroke-width="1.400" stroke-linecap="round"/>';
      out += note + "</g>";
    });

    if (sys.last) out += '<path d="M' + (RIGHT - 4.5) + " " + top + 'v24" stroke="#8A857A" stroke-width=".9"/><rect x="' + (RIGHT - 2.5) + '" y="' + (top - 0.45) + '" width="2.500" height="24.900" fill="#55524A"/>';
    else out += '<path d="M' + (RIGHT - 0.45) + " " + top + 'v24" stroke="#8A857A" stroke-width=".9"/>';
    return out;
  }

  function staff() {
    return '<svg class="' + C + '__staff" viewBox="0 0 256 104" width="256" height="104" aria-hidden="true">' + systemSvg(SYSTEMS[0]) + systemSvg(SYSTEMS[1]) + "</svg>";
  }

  /* two octaves and a note, C4 to C6 */
  function keyboard() {
    var out =
      '<svg class="' + C + '__keys" viewBox="0 0 300 86" width="300" height="86" aria-hidden="true">' +
      '<rect x="14" width="272" height="9" rx="2.500" fill="#4A4541"/>' +
      '<rect y="6" width="300" height="80" rx="8" fill="#2A2624"/>' +
      '<path d="M10 13h280" stroke="#4A4541" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="14" y="21.500" width="272" height="3.500" fill="#BE5B40"/>';
    for (var i = 0; i < 15; i++) {
      var x = 15 + i * 18;
      out +=
        '<g data-key="w' + i + '">' +
        '<path d="M' + x + ' 25h17v49a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="#FBF8EF"/>' +
        '<path d="M' + x + ' 70h17v4a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="#E3DCCB"/>' +
        '</g>';
    }
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach(function (k) {
      var bx = 15 + (k + 1) * 18 - 5.5;
      out += '<g data-key="b' + k + '"><rect x="' + bx + '" y="25" width="10" height="31" rx="1.500" fill="#1E1C1A"/><rect x="' + (bx + 2) + '" y="25" width="6" height="25" rx="1" fill="#3A3633"/></g>';
    });
    return out + "</svg>";
  }

  function play(card) {
    var runs = [];
    SYSTEMS.forEach(function (sys) {
      sys.marks.forEach(function (m) {
        if (!m.key) return;
        var key = card.querySelector('[data-key="' + m.key + '"]');
        var black = m.key.charAt(0) === "b";
        var timing = { duration: (m.d === 8 ? 7 : 4.5) * UNIT, delay: delay(m.t), easing: "ease-out" };
        runs.push(key.animate([{ transform: "translateY(0)" }, { transform: "translateY(" + (black ? 2 : 3) + "px)", offset: 0.3 }, { transform: "translateY(0)" }], timing));
        runs.push(key.firstChild.animate([{}, { fill: black ? "#B98A3E" : "#F4E2A1", offset: 0.3 }, {}], timing));
      });
    });
    return runs;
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

  function stop(root) {
    (root.__hcPianoRuns || []).forEach(function (run) { run.cancel(); });
    root.__hcPianoRuns = [];
  }

  window.HeroCards.register("piano", {
    width: 300,
    height: 312,
    anchor: { x: 2, y: 272 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var desk = el("div", C + "__desk");
      desk.appendChild(el("div", C + "__under"));
      var sheet = el("div", C + "__sheet");
      sheet.appendChild(textBlock(item));
      sheet.insertAdjacentHTML("beforeend", staff());
      desk.appendChild(sheet);
      card.appendChild(desk);
      card.insertAdjacentHTML("beforeend", keyboard());
      root.appendChild(card);
    },
    open: function (root) {
      var card = root.querySelector("." + C + "__card");
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      stop(root);
      card.classList.remove("is-open");
      card.classList.toggle("is-reduced", reduced);
      void card.offsetWidth;
      card.classList.add("is-open");
      if (!reduced && card.animate) root.__hcPianoRuns = play(card);
    },
    close: function (root) {
      stop(root);
      root.querySelector("." + C + "__card").classList.remove("is-open");
    }
  });
})();
