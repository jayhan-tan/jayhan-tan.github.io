/* italian: a pocket phrasebook; the cover swings open to the left and the words are on the first page. */
(function () {
  var C = "hc-italian";

  var COVER =
    '<svg viewBox="0 0 180 220" width="180" height="220" aria-hidden="true">' +
    '<path d="M0 0h168a12 12 0 0 1 12 12v196a12 12 0 0 1-12 12H0z" fill="#55775C"/>' +
    '<path d="M0 0h14v220H0z" fill="#46644C"/>' +
    '<path d="M14 0v220" stroke="#6C8E72" stroke-width="1.500"/>' +
    '<rect x="32" y="40" width="130" height="104" rx="6" fill="#FAF9F5"/>' +
    '<rect x="37" y="45" width="120" height="94" rx="3" fill="none" stroke="#D6CFBD" stroke-width="1"/>' +
    '<rect x="67" y="118" width="20" height="9" fill="#5E9B6A"/><rect x="87" y="118" width="20" height="9" fill="#FAF9F5" stroke="#D6CFBD" stroke-width="1"/><rect x="107" y="118" width="20" height="9" fill="#C8553D"/>' +
    '<path d="M150 190l8 8M158 190l-8 8" stroke="#6C8E72" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';

  var INSIDE =
    '<svg viewBox="0 0 180 220" width="180" height="220" aria-hidden="true">' +
    '<path d="M12 0h168v220H12a12 12 0 0 1-12-12V12A12 12 0 0 1 12 0z" fill="#55775C"/>' +
    '<path d="M14 6h166v208H14a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8z" fill="#F1EAD8"/>' +
    '<path d="M22 112h140" stroke="#D6CFBD" stroke-width="1" stroke-dasharray="2 4"/>' +
    '<path d="M172 6h8v208h-8z" fill="#E2D9C2"/>' +
    '</svg>';

  var BUBBLES =
    '<svg class="' + C + '__bubbles" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true">' +
    '<path d="M22 4h32a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-2l2 8-10-8H22a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" fill="#E9B5A6"/>' +
    '<path d="M10 10h26a8 8 0 0 1 8 8v6a8 8 0 0 1-8 8H18l-9 7 2-7a8 8 0 0 1-9-8v-6a8 8 0 0 1 8-8z" fill="#8FA88B"/>' +
    '<circle cx="15" cy="21" r="2" fill="#FAF9F5"/><circle cx="23" cy="21" r="2" fill="#FAF9F5"/><circle cx="31" cy="21" r="2" fill="#FAF9F5"/>' +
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

  function phrase(italian, english) {
    var entry = el("p", C + "__phrase");
    var word = el("span", C + "__it", italian);
    word.lang = "it";
    entry.appendChild(word);
    entry.appendChild(el("span", C + "__en", english));
    return entry;
  }

  window.HeroCards.register("italian", {
    width: 372,
    height: 240,
    anchor: { x: 6, y: 120 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var stage = el("div", C + "__stage");

      var page = el("div", C + "__page");
      page.appendChild(textBlock(item));
      page.insertAdjacentHTML("beforeend", BUBBLES);
      stage.appendChild(page);

      var cover = el("div", C + "__cover");
      var front = el("div", C + "__face " + C + "__face--front");
      front.innerHTML = COVER;
      var title = el("div", C + "__title");
      title.setAttribute("aria-hidden", "true");
      title.lang = "it";
      title.appendChild(el("span", C + "__title-main", "Italiano"));
      title.appendChild(el("span", C + "__title-sub", "frasario"));
      front.appendChild(title);
      var back = el("div", C + "__face " + C + "__face--back");
      back.innerHTML = INSIDE;
      var phrases = el("div", C + "__phrases");
      phrases.setAttribute("aria-hidden", "true");
      phrases.appendChild(phrase("Ciao!", "hello"));
      phrases.appendChild(phrase("Piano piano", "little by little"));
      back.appendChild(phrases);
      cover.appendChild(front);
      cover.appendChild(back);
      stage.appendChild(cover);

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
