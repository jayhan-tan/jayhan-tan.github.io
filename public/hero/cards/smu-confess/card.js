/* smu-confess: the channel's bee delivers an envelope; the flap lifts, the letter slides out with the words, and the sender line stays blank behind a padlock. */
(function () {
  var C = "hc-smu-confess";

  var BACK =
    '<svg class="' + C + '__back" viewBox="0 0 300 340" width="300" height="340" aria-hidden="true">' +
    '<rect x="4" y="214" width="292" height="124" rx="8" fill="#DCCBA6"/>' +
    '<path class="' + C + '__flap-up" d="M6 215L150 132l144 83z" fill="#EADCBC"/>' +
    '</svg>';

  var FRONT =
    '<svg class="' + C + '__front" viewBox="0 0 300 340" width="300" height="340" aria-hidden="true">' +
    '<path d="M4 214l146 50 146-50v116a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#F3E7CB"/>' +
    '<path d="M4 214l146 50 146-50" fill="none" stroke="#E2D2AC" stroke-width="1.500"/>' +
    '<path d="M6 336l118-80M294 336l-118-80" fill="none" stroke="#E7D8B4" stroke-width="1.500"/>' +
    /* the sender line: a padlock and nothing written */
    '<g class="' + C + '__shackle"><path d="M27 287v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#8E8A80" stroke-width="2.400" stroke-linecap="round"/></g>' +
    '<rect x="23" y="286" width="18" height="14" rx="3" fill="#E3B34A"/><rect x="23" y="295" width="18" height="5" rx="2.500" fill="#C4932F"/><circle cx="32" cy="292" r="1.800" fill="#6B4A1E"/>' +
    '<path d="M50 294h62" stroke="#B9A57A" stroke-width="1.500" stroke-dasharray="3 4" stroke-linecap="round"/>' +
    /* the closed flap, which folds away first */
    '<g class="' + C + '__flap-down"><path d="M4 214h292L150 292z" fill="#EADCBC"/><path d="M4 214L150 292l146-78" fill="none" stroke="#D9C79E" stroke-width="1.500"/></g>' +
    '<path class="' + C + '__heart" d="M150 274c-11-7-15-13-11-18 3-4 8-3 11 1 3-4 8-5 11-1 4 5 0 11-11 18z" fill="#D8694A"/>' +
    '</svg>';

  var BEE =
    '<svg class="' + C + '__bee" viewBox="0 0 76 56" width="76" height="56" aria-hidden="true">' +
    '<defs><clipPath id="hc-smu-confess-body"><ellipse cx="34" cy="36" rx="24" ry="15" transform="rotate(8 34 36)"/></clipPath></defs>' +
    '<path d="M61 44c6 3 7 8 3 9s-6-3-3-5 6-1 9 1" fill="none" stroke="#55524A" stroke-width="1.200" stroke-dasharray=".5 3" stroke-linecap="round"/>' +
    '<g class="' + C + '__wings"><ellipse cx="32" cy="15" rx="10" ry="15" transform="rotate(-18 32 15)" fill="#BCD3EE"/><ellipse cx="46" cy="18" rx="10" ry="14" transform="rotate(32 46 18)" fill="#D5E3F5"/></g>' +
    '<path d="M56 39l8 4-8 3z" fill="#1F1B16"/>' +
    '<ellipse cx="34" cy="36" rx="24" ry="15" transform="rotate(8 34 36)" fill="#F4C430"/>' +
    '<g clip-path="url(#hc-smu-confess-body)" fill="#1F1B16"><path d="M30 18h7l-3 38h-7z"/><path d="M41 20h7l-3 36h-7z"/><path d="M52 24h6l-3 30h-6z"/></g>' +
    '<path d="M17 24c-1-8-4-11-8-10M23 22c1-8 5-10 9-8" fill="none" stroke="#1F1B16" stroke-width="1.800" stroke-linecap="round"/>' +
    '<circle cx="15" cy="32" r="1.500" fill="#1F1B16"/><circle cx="22" cy="31" r="1.500" fill="#1F1B16"/>' +
    '<path d="M16 36q3 3 6 0" fill="none" stroke="#1F1B16" stroke-width="1.300" stroke-linecap="round"/>' +
    '<circle cx="12.500" cy="36" r="2" fill="#F0937F" fill-opacity=".7"/><circle cx="25" cy="35.500" r="2" fill="#F0937F" fill-opacity=".7"/>' +
    '</svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  window.HeroCards.register("smu-confess", {
    width: 300,
    height: 340,
    anchor: { x: 6, y: 270 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = BACK;
      var letter = el("div", C + "__letter");
      var text = el("div", C + "__text");
      text.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      text.appendChild(el("h3", C + "__name", item.name));
      text.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        text.appendChild(list);
      }
      letter.appendChild(text);
      /* the sleeve keeps the letter from showing below the envelope while it slides */
      var sleeve = el("div", C + "__sleeve");
      sleeve.appendChild(letter);
      card.appendChild(sleeve);
      card.insertAdjacentHTML("beforeend", FRONT);
      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(el("span", C + "__arrow", "→"));
        link.lastChild.setAttribute("aria-hidden", "true");
        card.appendChild(link);
      }
      card.insertAdjacentHTML("beforeend", BEE);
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
