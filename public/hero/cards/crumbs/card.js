/* crumbs: a ticket stub in the product's own near-black and amber; three crumbs drop onto the stub as its mark and the checklist under them ticks off. */
(function () {
  var C = "hc-crumbs";

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 300 222" width="300" height="222" aria-hidden="true">' +
    /* the ticket filed behind */
    '<g class="' + C + '__behind"><rect x="6" y="10" width="288" height="200" rx="10" fill="#3B332A"/><path d="M84 24v172" stroke="#5A4E40" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/></g>' +
    '<g class="' + C + '__ticket">' +
    '<path d="M10 10H69a9 9 0 0 0 18 0h203a10 10 0 0 1 10 10v192a10 10 0 0 1-10 10H87a9 9 0 0 0-18 0H10A10 10 0 0 1 0 212V20A10 10 0 0 1 10 10z" fill="#0E0D0B"/>' +
    '<path d="M78 26v180" stroke="#4A4035" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>' +
    /* the mark: three crumbs */
    '<g fill="#F0A24E">' +
    '<g class="' + C + '__crumb" style="--i:0"><circle cx="27" cy="74" r="8"/></g>' +
    '<g class="' + C + '__crumb" style="--i:1"><circle cx="47" cy="54" r="10.500" opacity=".75"/></g>' +
    '<g class="' + C + '__crumb" style="--i:2"><circle cx="52.500" cy="77.500" r="5" opacity=".5"/></g>' +
    '</g>' +
    '<g class="' + C + '__specks" fill="#F0A24E" fill-opacity=".45"><circle cx="16" cy="92" r="1.300"/><circle cx="38" cy="90" r="1"/><circle cx="62" cy="62" r="1.200"/><circle cx="20" cy="56" r="1"/></g>' +
    /* checklist */
    '<g fill="none" stroke="#6B5D4C" stroke-width="1.500"><rect x="17" y="120" width="11" height="11" rx="2.500"/><rect x="17" y="144" width="11" height="11" rx="2.500"/><rect x="17" y="168" width="11" height="11" rx="2.500"/></g>' +
    '<g stroke="#3B332A" stroke-width="3" stroke-linecap="round"><path d="M37 125.500h24"/><path d="M37 149.500h18"/><path d="M37 173.500h22"/></g>' +
    '<g fill="none" stroke="#F0A24E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path class="' + C + '__tick" style="--i:0" pathLength="1" d="M19.500 125.500l2.500 2.800 5-6"/>' +
    '<path class="' + C + '__tick" style="--i:1" pathLength="1" d="M19.500 149.500l2.500 2.800 5-6"/>' +
    '<path class="' + C + '__tick" style="--i:2" pathLength="1" d="M19.500 173.500l2.500 2.800 5-6"/>' +
    '</g>' +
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

  window.HeroCards.register("crumbs", {
    width: 300,
    height: 222,
    anchor: { x: 2, y: 116 },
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
