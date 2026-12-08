/* lifeos: drawn like a calm health app. A message reaches one orchestrator, whose daily ring closes as it fans out to seven specialists on the card's top edge; a request is routed down one of the lines. */
(function () {
  var C = "hc-lifeos";

  /* the seven specialists, left to right: learning, health, research, finance, infrastructure, analyst, geopolitical */
  var TILES = [
    ["#DDEFD3", '<path d="M-8-5c3-1 6-1 8 1 2-2 5-2 8-1V6c-3-1-6-1-8 1-2-2-5-2-8-1zM0-4V7"/>'],
    ["#C4E6CB", '<path d="M0 7c-8-5-9-9-6.500-12C-4.500-7-1.500-6 0-3.500 1.500-6 4.500-7 6.500-5 9-2 8 2 0 7z"/>'],
    ["#BFE4D6", '<circle cx="-1.500" cy="-1.500" r="5.500"/><path d="M2.500 2.500L8 8"/>'],
    ["#E2F0C8", '<circle r="7.500"/><path d="M0-4V4M2.500-2c-1-1.500-5-1.500-5 .5S2.500 0 2.500 2s-4 2-5 .5"/>'],
    ["#CDE8DC", '<rect x="-7.500" y="-7" width="15" height="6" rx="2.500"/><rect x="-7.500" y="1" width="15" height="6" rx="2.500"/><path d="M-4.500-4h.1M-4.500 4h.1"/>'],
    ["#D3EBC6", '<path d="M-7 7V1M-2.300 7V-7M2.300 7V-2M7 7V-5"/>'],
    ["#C2E3CE", '<circle r="7.500"/><ellipse rx="3.200" ry="7.500"/><path d="M-7.500 0h15"/>']
  ];
  var ROUTE = 2;

  function nodeX(i) { return 30 + i * 40; }
  function wire(i) { return "M150 66C150 84 " + nodeX(i) + " 70 " + nodeX(i) + " 89"; }

  function art() {
    var s = '<svg class="' + C + '__art" viewBox="0 0 300 130" width="300" height="130" aria-hidden="true">';
    TILES.forEach(function (t, i) {
      s += '<path class="' + C + '__wire" style="--i:' + i + '" pathLength="1" d="' + wire(i) + '" fill="none" stroke="#7FB58B" stroke-width="1.800" stroke-linecap="round"/>';
    });
    /* the incoming message */
    s += '<g class="' + C + '__msg">' +
      '<path d="M76 36H118" stroke="#7FB58B" stroke-width="1.800" stroke-dasharray=".1 5" stroke-linecap="round"/>' +
      '<path d="M22 14h36a13 13 0 0 1 13 13v12a13 13 0 0 1-13 13H28l-11 8 2.500-10.500A13 13 0 0 1 9 39V27a13 13 0 0 1 13-13z" fill="#FDFEFA" stroke="#B5D8BB" stroke-width="1.400"/>' +
      '<path d="M22 27h36M22 34h28M22 41h18" stroke="#A6D0AE" stroke-width="3" stroke-linecap="round"/>' +
      '</g>';
    /* the orchestrator, inside its daily ring */
    s += '<g class="' + C + '__hub">' +
      '<circle cx="150" cy="38" r="26" fill="#F6FAF1"/>' +
      '<circle cx="150" cy="38" r="26" fill="none" stroke="#D3E8D2" stroke-width="5"/>' +
      '<path class="' + C + '__day" pathLength="1" d="M150 12A26 26 0 1 1 124 38" fill="none" stroke="#5FB57C" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="150" cy="38" r="18" fill="#3E8E5A"/>' +
      '<path d="M150 34L141 44M150 34V45M150 34L159 44" stroke="#F6FAF1" stroke-width="1.800" stroke-linecap="round"/>' +
      '<circle cx="150" cy="32" r="4.400" fill="#F6FAF1"/><g fill="#F6FAF1"><circle cx="141" cy="44" r="2.200"/><circle cx="150" cy="45.500" r="2.200"/><circle cx="159" cy="44" r="2.200"/></g>' +
      '</g>';
    TILES.forEach(function (t, i) {
      var x = nodeX(i);
      s += '<g class="' + C + '__node" style="--i:' + i + '">' +
        (i === ROUTE ? '<circle class="' + C + '__ring" cx="' + x + '" cy="105" r="19.500" fill="none" stroke="#3E8E5A" stroke-width="2.400"/>' : "") +
        '<circle cx="' + x + '" cy="105" r="16" fill="' + t[0] + '"/>' +
        '<g transform="translate(' + x + ' 105) scale(.92)" fill="none" stroke="#2C6B44" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">' + t[1] + '</g>' +
        '</g>';
    });
    /* requests on the wires: the first arrives with the message, the rest follow at rest */
    s += '<circle class="' + C + '__pulse ' + C + '__pulse--first" r="4" fill="#3E8E5A" stroke="#F6FAF1" stroke-width="1.500" style="offset-path:path(\'M74 36H122L150 66C150 84 ' + nodeX(ROUTE) + ' 70 ' + nodeX(ROUTE) + ' 89\')"/>';
    [5, 0, 3].forEach(function (i, n) {
      s += '<circle class="' + C + '__pulse ' + C + '__pulse--idle" r="3.200" fill="#3E8E5A" style="--n:' + n + ';offset-path:path(\'' + wire(i) + '\')"/>';
    });
    return s + '</svg>';
  }

  /* a vitals trace, used as the rule above the link */
  var VITALS =
    '<svg class="' + C + '__vitals" viewBox="0 0 260 14" width="260" height="14" aria-hidden="true">' +
    '<path d="M0 8H260" stroke="#D3E8D2" stroke-width="1.500"/>' +
    '<path class="' + C + '__beat" pathLength="1" d="M0 8H168l5-6 7 11 6-9 4 4H260" fill="none" stroke="#5FB57C" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>' +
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
    box.insertAdjacentHTML("beforeend", VITALS);
    if (item.target && item.target.href) {
      var link = el("a", C + "__link", item.target.label || "Open");
      link.href = item.target.href;
      link.appendChild(el("span", C + "__arrow", "→"));
      link.lastChild.setAttribute("aria-hidden", "true");
      box.appendChild(link);
    }
    return box;
  }

  window.HeroCards.register("lifeos", {
    width: 300,
    height: 300,
    anchor: { x: 2, y: 200 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var panel = el("div", C + "__panel");
      panel.appendChild(textBlock(item));
      card.appendChild(panel);
      card.insertAdjacentHTML("beforeend", art());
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
