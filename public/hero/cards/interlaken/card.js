/* interlaken: a large postage stamp; the lake scene assembles between two slopes and a postmark lands on the corner. */
(function () {
  var C = "hc-interlaken";

  var SCENE =
    '<svg class="' + C + '__scene" viewBox="0 0 288 124" width="288" height="124" aria-hidden="true">' +
    '<rect width="288" height="124" fill="#DDEBEC"/>' +
    '<circle class="' + C + '__sun" cx="140" cy="40" r="15" fill="#F4E2A1"/>' +
    '<g class="' + C + '__far">' +
    '<path d="M66 98l46-58 20 22 18-32 22 28 18-16 38 56z" fill="#C3D2D5"/>' +
    '<path d="M112 40l-9 11 5-2 4 5 5-6 3 1z" fill="#FAF9F5"/><path d="M150 30l-7 12 5-2 4 6 4-6 3 2z" fill="#FAF9F5"/><path d="M190 42l-9 8 5-1 4 5 4-5 2 2z" fill="#FAF9F5"/>' +
    '</g>' +
    '<g class="' + C + '__left"><path d="M0 26c44 8 88 40 130 72H0z" fill="#8FA88B"/><path d="M0 60c30 6 58 20 84 38H0z" fill="#7C9879"/>' +
    '<path d="M22 97l4-10 4 10zM31 97l4-12 4 12zM58 97l3-8 3 8z" fill="#5E7D62"/>' +
    '<rect x="42" y="88" width="12" height="9" fill="#FAF9F5"/><path d="M40 89l8-7 8 7z" fill="#BE5B40"/></g>' +
    '<g class="' + C + '__right"><path d="M288 18c-48 12-92 46-130 80h130z" fill="#7C9879"/><path d="M288 56c-30 8-58 22-82 42h82z" fill="#6B8468"/>' +
    '<path d="M250 97l4-11 4 11zM262 97l3-9 3 9z" fill="#55735A"/></g>' +
    '<rect y="96" width="288" height="28" fill="#86B4C2"/>' +
    '<path d="M0 96h288" stroke="#A7CAD4" stroke-width="2"/>' +
    '<g class="' + C + '__shimmer" fill="none" stroke="#FAF9F5" stroke-width="1.600" stroke-linecap="round" stroke-opacity=".85">' +
    '<path class="' + C + '__ripple" pathLength="1" d="M112 104h34"/><path class="' + C + '__ripple" pathLength="1" d="M158 110h44"/><path class="' + C + '__ripple" pathLength="1" d="M92 116h30"/><path class="' + C + '__ripple" pathLength="1" d="M138 117h22"/>' +
    '</g>' +
    '</svg>';

  var POSTMARK =
    '<svg class="' + C + '__postmark" viewBox="0 0 150 100" width="150" height="100" aria-hidden="true">' +
    '<defs><path id="hc-interlaken-arc-top" d="M64 50a36 36 0 0 1 72 0"/><path id="hc-interlaken-arc-bottom" d="M56 50a44 44 0 0 0 88 0"/></defs>' +
    '<g fill="none" stroke="#7A2F1C" stroke-width="1.600">' +
    '<circle cx="100" cy="50" r="47"/><circle cx="100" cy="50" r="27"/>' +
    '<path d="M2 32c8-5 14 5 22 0s14 5 22 0 6-3 9-1M2 44c8-5 14 5 22 0s14 5 22 0 5-2 7-1M2 56c8-5 14 5 22 0s14 5 22 0 5-2 7-1M2 68c8-5 14 5 22 0s14 5 22 0 6-3 9-1" stroke-linecap="round"/>' +
    '<path d="M84 60l10-16 6 8 5-7 11 15z" stroke-linejoin="round"/>' +
    '</g>' +
    '<g fill="#7A2F1C" font-family="\'IBM Plex Mono\',ui-monospace,Consolas,monospace" font-size="12" font-weight="500" text-anchor="middle">' +
    '<text><textPath href="#hc-interlaken-arc-top" startOffset="50%">INTERLAKEN</textPath></text>' +
    '<text><textPath href="#hc-interlaken-arc-bottom" startOffset="50%">SUMMER 2025</textPath></text>' +
    '</g></svg>';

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
      link.appendChild(el("span", C + "__arrow", "→"));
      link.lastChild.setAttribute("aria-hidden", "true");
      box.appendChild(link);
    }
    return box;
  }

  window.HeroCards.register("interlaken", {
    width: 320,
    height: 320,
    anchor: { x: 4, y: 160 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var stamp = el("div", C + "__stamp");
      stamp.innerHTML = SCENE;
      stamp.appendChild(textBlock(item));
      card.appendChild(stamp);
      card.insertAdjacentHTML("beforeend", POSTMARK);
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
