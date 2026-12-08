/* tailscale: a private network drawn as a closed capsule. A laptop, a phone and a Raspberry Pi come online and direct links light up between every pair; one pulse keeps travelling the long link. */
(function () {
  var C = "hc-tailscale";

  var NET =
    '<svg class="' + C + '__net" viewBox="0 0 300 88" width="300" height="88">' +
    '<rect x="5.750" y="5.750" width="288.500" height="76.500" rx="38.250" fill="none" stroke="#6E695E" stroke-width="1.500" stroke-dasharray="3 5"/>' +
    '<g fill="none" stroke="#5A564E" stroke-width="1.500"><path d="M90 50h46M164 50h48M68 27Q150 -5 236 29"/></g>' +
    '<g fill="none" stroke="#FBF8EF" stroke-width="2">' +
    '<path class="' + C + '__link ' + C + '__link--a" pathLength="1" d="M90 50h46"/>' +
    '<path class="' + C + '__link ' + C + '__link--b" pathLength="1" d="M164 50h48"/>' +
    '<path class="' + C + '__link ' + C + '__link--c" pathLength="1" d="M236 29Q150 -5 68 27"/></g>' +
    '<path class="' + C + '__pulse" pathLength="100" d="M68 27Q150 -5 236 29" fill="none" stroke="#F4E2A1" stroke-width="3" stroke-linecap="round"/>' +
    /* laptop */
    '<g transform="translate(62 48) scale(1.300) translate(-62 -47)"><rect x="49" y="35" width="26" height="18" rx="2.500" fill="#DAD6CC"/><rect x="52" y="38" width="20" height="12" rx="1" fill="#3A3832"/><path d="M44 54h36l-2.500 4.500h-31z" fill="#B5B1A7"/></g>' +
    /* phone */
    '<g transform="translate(150 48) scale(1.250) translate(-150 -48)"><rect x="142" y="33" width="16" height="30" rx="3.500" fill="#DAD6CC"/><rect x="144.500" y="37" width="11" height="20" rx="1" fill="#3A3832"/><rect x="148" y="59" width="4" height="1.600" rx=".8" fill="#8E8A80"/></g>' +
    /* Raspberry Pi */
    '<g transform="translate(239 48) scale(1.300) translate(-239 -48.500)"><rect x="222" y="38" width="32" height="21" rx="3" fill="#6A9A6F"/><path d="M226 42h15" stroke="#EBCB6B" stroke-width="2.400" stroke-dasharray="1.800 1.500"/><rect x="230" y="46.500" width="8" height="8" rx="1" fill="#DAD6CC"/>' +
    '<rect x="247" y="41" width="9" height="6.500" rx="1" fill="#DAD6CC"/><rect x="247" y="50" width="9" height="6.500" rx="1" fill="#C8C4BA"/></g>' +
    '<g fill="#74D680" stroke="#242424" stroke-width="1.600">' +
    '<circle class="' + C + '__on ' + C + '__on--a" cx="80" cy="33" r="4.500"/><circle class="' + C + '__on ' + C + '__on--b" cx="160" cy="30" r="4.500"/><circle class="' + C + '__on ' + C + '__on--c" cx="261" cy="35" r="4.500"/></g>' +
    '</svg>';

  var LOGO =
    '<svg viewBox="0 0 20 20" width="20" height="20" fill="#141413"><g opacity=".22"><circle cx="2.500" cy="2.500" r="2.500"/><circle cx="10" cy="2.500" r="2.500"/><circle cx="17.500" cy="2.500" r="2.500"/><circle cx="2.500" cy="17.500" r="2.500"/><circle cx="17.500" cy="17.500" r="2.500"/></g>' +
    '<circle cx="2.500" cy="10" r="2.500"/><circle cx="10" cy="10" r="2.500"/><circle cx="17.500" cy="10" r="2.500"/><circle cx="10" cy="17.500" r="2.500"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  window.HeroCards.register("tailscale", {
    width: 300,
    height: 286,
    anchor: { x: 1, y: 44 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var panel = el("div", C + "__panel");
      var logo = deco(el("span", C + "__logo"));
      logo.innerHTML = LOGO;
      panel.appendChild(logo);
      panel.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      panel.appendChild(el("h3", C + "__name", item.name));
      panel.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        panel.appendChild(list);
      }
      if (item.target && item.target.href) {
        var link = el("a", C + "__link-row", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        panel.appendChild(link);
      }
      card.appendChild(panel);
      var pill = deco(el("div", C + "__pill"));
      pill.innerHTML = NET;
      card.appendChild(pill);
      root.appendChild(card);
    },
    open: function (root) {
      var card = root.querySelector("." + C + "__card");
      card.classList.toggle("is-reduced", window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      card.classList.remove("is-open");
      void card.offsetWidth;
      card.classList.add("is-open");
    },
    close: function (root) {
      root.querySelector("." + C + "__card").classList.remove("is-open");
    }
  });
})();
