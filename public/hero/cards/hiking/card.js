/* hiking: a wooden trail sign swings round on its post in front of a ridge; a dotted trail climbs to a flag on the summit. */
(function () {
  var C = "hc-hiking";

  var SCENE =
    '<svg class="' + C + '__scene" viewBox="0 0 320 266" width="320" height="266" aria-hidden="true">' +
    '<circle class="' + C + '__sun" cx="250" cy="46" r="24" fill="#F4E2A1"/>' +
    '<g class="' + C + '__peaks">' +
    '<path d="M30 170L104 48l36 50 50-74 106 146z" fill="#B4C4AF" stroke="#B4C4AF" stroke-width="6" stroke-linejoin="round"/>' +
    '<path d="M104 48L93 66l6-3 5 7 6-8 7 4z" fill="#FAF9F5" stroke="#FAF9F5" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M190 24l-15 22 7-3 6 9 7-10 7 6 3-3z" fill="#FAF9F5" stroke="#FAF9F5" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M190 24l106 146h-50z" fill="#A3B59E"/>' +
    '</g>' +
    '<g class="' + C + '__hills">' +
    '<path d="M2 172c38-50 82-52 122-28s90-26 138-4 44 12 56 32z" fill="#8FA88B"/>' +
    '<path class="' + C + '__contour" pathLength="1" d="M22 168c30-34 64-36 100-14" fill="none" stroke="#6F8870" stroke-width="1.500" stroke-linecap="round"/>' +
    '<path class="' + C + '__contour" pathLength="1" d="M152 158c38-22 72-22 110-6" fill="none" stroke="#6F8870" stroke-width="1.500" stroke-linecap="round"/>' +
    '<path class="' + C + '__contour" pathLength="1" d="M188 166c28-12 50-12 78-2" fill="none" stroke="#6F8870" stroke-width="1.500" stroke-linecap="round"/>' +
    '</g>' +
    '<path class="' + C + '__trail" d="M150 150c20-20 0-38 16-54s32-26 18-46l6-20" fill="none" stroke="#FAF9F5" stroke-width="2.600" stroke-linecap="round" stroke-dasharray=".1 7"/>' +
    '<g class="' + C + '__flag"><path d="M190 26V7" stroke="#55524A" stroke-width="2" stroke-linecap="round"/><path class="' + C + '__pennant" d="M191 7l15 4.500-15 4.500z" fill="#BE5B40"/></g>' +
    /* post with a painted blaze */
    '<rect x="50" y="122" width="18" height="138" rx="4" fill="#A27B52"/><rect x="50" y="122" width="6" height="138" rx="3" fill="#B58E63"/>' +
    '<rect x="50" y="232" width="18" height="7" fill="#FAF9F5"/><rect x="50" y="239" width="18" height="7" fill="#BE5B40"/>' +
    '<path d="M34 262c6-10 8-12 10-2 2-12 6-14 8-2 4-8 8-8 10 2 2-8 6-10 8 0 4-6 8-6 12 2z" fill="#6F8870"/>' +
    '</svg>';

  var BOARD =
    '<svg viewBox="0 0 270 92" width="270" height="92" aria-hidden="true">' +
    '<path d="M8 0h224l34 46-34 46H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" fill="#C9A66E"/>' +
    '<path d="M8 0h223l33 44-33 44H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z" fill="#E8CFA2"/>' +
    '<path d="M150 14h74M20 82h64M100 82h126" stroke="#D9BC88" stroke-width="1.500" stroke-linecap="round"/>' +
    '<circle cx="29" cy="18" r="4" fill="#8C6A3C"/><circle cx="29" cy="72" r="4" fill="#8C6A3C"/><circle cx="29" cy="18" r="1.500" fill="#55524A"/><circle cx="29" cy="72" r="1.500" fill="#55524A"/>' +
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

  window.HeroCards.register("hiking", {
    width: 320,
    height: 266,
    anchor: { x: 30, y: 184 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = SCENE;
      var stage = el("div", C + "__stage");
      var board = el("div", C + "__board");
      board.innerHTML = BOARD;
      board.appendChild(textBlock(item));
      stage.appendChild(board);
      card.appendChild(stage);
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
