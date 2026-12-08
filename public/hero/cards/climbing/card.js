/* climbing: a faceted section of wall; the holds pop on from the start hold upwards and the rope draws the route to the anchor. */
(function () {
  var C = "hc-climbing";

  var SHAPES = {
    jug: "M-20 4c-2-12 8-20 20-19s22 6 21 17-10 14-22 14-17-3-19-12z",
    sloper: "M-24 8c0-14 12-22 26-22s24 9 23 21c-1 8-12 11-26 11s-23-2-23-10z",
    crimp: "M-16-4c6-5 26-6 32-1s4 10-4 11-20 1-26-1-6-6-2-9z",
    chip: "M-8-6c5-3 13-1 15 4s-3 9-9 9-10-3-10-7 1-5 4-6z",
    pinch: "M-8-18c6-3 13 0 14 8s1 20-3 26-12 4-14-3-3-27 3-31z"
  };
  var COLOURS = {
    clay: ["#BE5B40", "#8A3C28"],
    sage: ["#8FA88B", "#6B8468"],
    yellow: ["#EBCB6B", "#C9A640"],
    blush: ["#E9B5A6", "#C98C7B"]
  };
  /* route order, bottom to top; the last two are off-route */
  var HOLDS = [
    ["jug", "clay", 56, 238, 0],
    ["chip", "yellow", 116, 232, 20],
    ["sloper", "sage", 186, 214, -8],
    ["crimp", "clay", 226, 160, 70],
    ["pinch", "blush", 222, 96, 12],
    ["jug", "clay", 204, 60, 150],
    ["chip", "sage", 44, 40, 0],
    ["crimp", "yellow", 96, 30, -10]
  ];

  function holds() {
    return HOLDS.map(function (h, i) {
      var colour = COLOURS[h[1]];
      return '<g transform="translate(' + h[2] + ' ' + h[3] + ') rotate(' + h[4] + ')"><g class="' + C + '__hold" style="--i:' + i + '">' +
        '<path d="' + SHAPES[h[0]] + '" fill="' + colour[1] + '" transform="translate(0 3)"/>' +
        '<path d="' + SHAPES[h[0]] + '" fill="' + colour[0] + '"/>' +
        '<circle r="3" fill="#141413" fill-opacity=".5"/></g></g>';
    }).join("");
  }

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 268 284" width="268" height="284" aria-hidden="true">' +
    '<defs><pattern id="hc-climbing-nuts" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.400" fill="#CDBE9B"/></pattern>' +
    '<clipPath id="hc-climbing-wall"><path d="M26 10l186-6 46 56-12 176-52 38-152-8-36-70 6-134z"/></clipPath></defs>' +
    '<g class="' + C + '__wall">' +
    '<path d="M26 10l186-6 46 56-12 176-52 38-152-8-36-70 6-134z" fill="#EADFC6" stroke="#EADFC6" stroke-width="10" stroke-linejoin="round"/>' +
    '<g clip-path="url(#hc-climbing-wall)">' +
    '<path d="M212 4l46 56-12 176-52 38-24-150z" fill="#DFD2B4"/>' +
    '<path d="M10 196l160-72 24 150-152-8z" fill="#F1E8D4"/>' +
    '<rect width="268" height="284" fill="url(#hc-climbing-nuts)"/>' +
    '<path d="M212 4l-42 120 24 150M170 124L10 196" fill="none" stroke="#CDBE9B" stroke-width="1.500"/>' +
    '</g>' +
    /* chalk */
    '<ellipse cx="72" cy="222" rx="13" ry="5" fill="#FAF9F5" fill-opacity=".75" transform="rotate(-20 72 222)"/><ellipse cx="203" cy="198" rx="14" ry="5" fill="#FAF9F5" fill-opacity=".75" transform="rotate(-14 203 198)"/><ellipse cx="236" cy="84" rx="5" ry="12" fill="#FAF9F5" fill-opacity=".75"/>' +
    '</g>' +
    holds() +
    /* quickdraw anchor and rope */
    '<path class="' + C + '__rope" pathLength="1" d="M74 272C120 262 168 250 206 226s44-80 34-118-34-58-60-74c-10-6-18-8-26-8" fill="none" stroke="#8A3C28" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="' + C + '__anchor"><circle cx="150" cy="14" r="5" fill="#B4AD9A"/><circle cx="150" cy="14" r="2" fill="#55524A"/>' +
    '<g class="' + C + '__tail"><path d="M150 17v9" stroke="#55524A" stroke-width="3" stroke-linecap="round"/><rect x="143" y="24" width="14" height="20" rx="7" fill="none" stroke="#B4AD9A" stroke-width="3"/><path d="M152 40c-2 8-3 14-8 22" fill="none" stroke="#8A3C28" stroke-width="3" stroke-linecap="round"/></g></g>' +
    '</svg>';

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

  window.HeroCards.register("climbing", {
    width: 268,
    height: 284,
    anchor: { x: 8, y: 130 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = ART;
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
