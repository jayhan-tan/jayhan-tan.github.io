/* coffee: an E61 grouphead; the lever lifts, two streams fall and the glass fills, and the words surface as the espresso reaches them. */
(function () {
  var C = "hc-coffee";

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 300 332" width="300" height="332" aria-hidden="true">' +
    '<defs><clipPath id="hc-coffee-glass"><path d="M42 186h216l-8 108a22 22 0 0 1-22 20H72a22 22 0 0 1-22-20z"/></clipPath></defs>' +
    /* machine front and group */
    '<path d="M48 26h204v34a8 8 0 0 1-8 8H56a8 8 0 0 1-8-8z" fill="#D5D0C5"/>' +
    '<path d="M48 26h204v6H48z" fill="#C2BDB1"/>' +
    '<path d="M126 20c0-11 11-17 24-17s24 6 24 17z" fill="#EDEAE2"/><path d="M158 4c9 2 16 7 16 16h-10c0-7-2-12-6-16z" fill="#C8C4BA"/>' +
    '<rect x="134" y="20" width="32" height="9" rx="2" fill="#A39F95"/>' +
    '<rect x="104" y="28" width="92" height="70" rx="14" fill="#C8C4BA"/>' +
    '<rect x="113" y="35" width="10" height="56" rx="5" fill="#F0EDE6"/><rect x="178" y="35" width="9" height="56" rx="4.500" fill="#A39F95"/>' +
    /* cam housing, lever and drain valve */
    '<rect x="194" y="52" width="24" height="22" rx="5" fill="#B5B1A7"/>' +
    '<rect x="200" y="74" width="14" height="20" fill="#C8C4BA"/><rect x="197" y="94" width="20" height="7" rx="2" fill="#A39F95"/><rect x="203" y="101" width="8" height="8" rx="1.500" fill="#B5B1A7"/>' +
    '<g class="' + C + '__lever"><path d="M207 63h54" stroke="#DAD6CC" stroke-width="7" stroke-linecap="round"/><path d="M207 65.500h54" stroke="#A39F95" stroke-width="2" stroke-linecap="round"/><rect x="256" y="53" width="32" height="20" rx="10" fill="#2A2624"/><rect x="262" y="56" width="16" height="4" rx="2" fill="#55524A"/></g>' +
    '<circle cx="207" cy="63" r="6.500" fill="#F0EDE6"/><circle cx="207" cy="63" r="2.500" fill="#A39F95"/>' +
    /* bell, portafilter and spouts */
    '<path d="M98 98h104l8 14H90z" fill="#B5B1A7"/>' +
    '<g transform="rotate(-5 92 118)"><rect x="12" y="111" width="80" height="14" rx="7" fill="#2A2624"/><rect x="20" y="114" width="40" height="3.500" rx="1.750" fill="#55524A"/><rect x="80" y="110" width="10" height="16" rx="2" fill="#8E8A80"/></g>' +
    '<rect x="86" y="111" width="128" height="15" rx="4" fill="#DAD6CC"/><rect x="92" y="114" width="116" height="3" rx="1.500" fill="#F0EDE6"/>' +
    '<path d="M100 126h100l-8 16h-84z" fill="#A39F95"/>' +
    '<rect x="143" y="142" width="14" height="8" fill="#8E8A80"/>' +
    '<path d="M126 150h48a7 7 0 0 1 7 7v5h-13v-4h-36v4h-13v-5a7 7 0 0 1 7-7z" fill="#B5B1A7"/>' +
    /* glass and espresso */
    '<path d="M34 178h232l-9 117a30 30 0 0 1-30 27H73a30 30 0 0 1-30-27z" fill="#FAF9F5" fill-opacity=".82" stroke="#B4AD9A" stroke-width="1.500"/>' +
    /* streams */
    '<path class="' + C + '__stream" pathLength="1" d="M125.500 162Q128 200 131 310" fill="none" stroke="#6B3A1F" stroke-width="3.400" stroke-linecap="round"/>' +
    '<path class="' + C + '__stream" pathLength="1" d="M174.500 162Q172 200 169 310" fill="none" stroke="#6B3A1F" stroke-width="3.400" stroke-linecap="round"/>' +
    '<path class="' + C + '__flow" d="M125.500 162Q128 200 131 310M174.500 162Q172 200 169 310" fill="none" stroke="#B9763F" stroke-width="1.400" stroke-linecap="round" stroke-dasharray="5 11"/>' +
    '<g clip-path="url(#hc-coffee-glass)"><g class="' + C + '__liquid"><rect x="40" y="192" width="220" height="130" fill="#46271A"/><rect x="40" y="192" width="220" height="9" fill="#C58749"/><path d="M40 201c18-3 30 3 48 0s30 3 48 0 30 3 48 0 30 3 48 0 20 2 28 0v4H40z" fill="#8A5530"/></g></g>' +
    '<path d="M53 196l6 92" stroke="#FAF9F5" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M34 178h232" stroke="#D6CFBD" stroke-width="3" stroke-linecap="round"/>' +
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

  window.HeroCards.register("coffee", {
    width: 300,
    height: 332,
    anchor: { x: 36, y: 246 },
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
