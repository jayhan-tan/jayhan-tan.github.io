/* raspberry-pi: a single-board computer from above; its LEDs come on and two traces run off the board to the services it hosts. */
(function () {
  var C = "hc-raspberry-pi";

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 352 318" width="352" height="318" aria-hidden="true">' +
    '<rect class="' + C + '__panel" x="24" y="96" width="328" height="222" rx="12" fill="#FBF8EF"/>' +
    /* traces on the label, one per hosted service */
    '<path class="' + C + '__wire ' + C + '__wire--a" pathLength="1" d="M52 150v119h5" fill="none" stroke="#4E7553" stroke-width="2" stroke-linejoin="round"/>' +
    '<path class="' + C + '__wire ' + C + '__wire--b" pathLength="1" d="M40 150v143h17" fill="none" stroke="#4E7553" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="62" cy="269" r="5" fill="#C9C6BE"/><circle class="' + C + '__lamp ' + C + '__lamp--a" cx="62" cy="269" r="5" fill="#4FAE5B"/>' +
    '<circle cx="62" cy="293" r="5" fill="#C9C6BE"/><circle class="' + C + '__lamp ' + C + '__lamp--b" cx="62" cy="293" r="5" fill="#4FAE5B"/>' +
    '<g class="' + C + '__board">' +
    /* SD card under the left edge */
    '<rect x="2" y="60" width="20" height="32" rx="2" fill="#2A2624"/><rect x="2" y="66" width="5" height="20" fill="#55524A"/>' +
    '<rect x="8" y="2" width="288" height="150" rx="12" fill="#5F8F66"/>' +
    '<rect x="8" y="2" width="288" height="146" rx="12" fill="#6A9A6F"/>' +
    /* mounting holes */
    '<g fill="#EBCB6B"><circle cx="22" cy="16" r="7"/><circle cx="22" cy="134" r="7"/><circle cx="206" cy="16" r="7"/><circle cx="206" cy="134" r="7"/></g>' +
    '<g fill="#3F5E44"><circle cx="22" cy="16" r="3.500"/><circle cx="22" cy="134" r="3.500"/><circle cx="206" cy="16" r="3.500"/><circle cx="206" cy="134" r="3.500"/></g>' +
    /* GPIO header: two rows of twenty pins */
    '<rect x="36" y="8" width="158" height="19" rx="2" fill="#2A2624"/>' +
    '<path d="M40 14h150M40 21h150" stroke="#EBCB6B" stroke-width="3.400" stroke-dasharray="3.400 4.200"/>' +
    /* decorative copper */
    '<path d="M138 80h14M138 88h14M118 58V40h60M110 58V34" fill="none" stroke="#86B588" stroke-width="1.600"/>' +
    '<path class="' + C + '__trace" pathLength="1" d="M94 84H40v64" fill="none" stroke="#A9D2A6" stroke-width="2" stroke-linejoin="round"/>' +
    '<path class="' + C + '__trace" pathLength="1" d="M94 94H52v54" fill="none" stroke="#A9D2A6" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="40" cy="146" r="3.500" fill="#EBCB6B"/><circle cx="52" cy="146" r="3.500" fill="#EBCB6B"/>' +
    /* wireless can, processor, memory */
    '<rect x="34" y="40" width="34" height="24" rx="2" fill="#DAD6CC"/><rect x="38" y="44" width="26" height="16" rx="1" fill="none" stroke="#B5B1A7" stroke-width="1"/>' +
    '<rect x="94" y="58" width="46" height="46" rx="4" fill="#B5B1A7"/><rect x="99" y="63" width="36" height="36" rx="2" fill="#DAD6CC"/><rect x="105" y="69" width="12" height="3" rx="1.500" fill="#B5B1A7"/>' +
    '<rect x="152" y="64" width="30" height="34" rx="2" fill="#2A2624"/><circle cx="158" cy="70" r="1.500" fill="#55524A"/>' +
    '<rect x="212" y="58" width="7" height="42" rx="1" fill="#EEE9DC"/><rect x="214" y="62" width="3" height="34" fill="#2A2624"/>' +
    /* ports: power, two display, audio along the bottom; USB and network on the right */
    '<rect x="70" y="134" width="24" height="18" rx="2" fill="#DAD6CC"/><rect x="74" y="146" width="16" height="6" rx="3" fill="#8E8A80"/>' +
    '<rect x="106" y="136" width="20" height="16" rx="2" fill="#DAD6CC"/><rect x="134" y="136" width="20" height="16" rx="2" fill="#DAD6CC"/><rect x="109" y="147" width="14" height="5" rx="1" fill="#8E8A80"/><rect x="137" y="147" width="14" height="5" rx="1" fill="#8E8A80"/>' +
    '<rect x="170" y="132" width="18" height="22" rx="2" fill="#2A2624"/><rect x="174" y="150" width="10" height="4" fill="#55524A"/>' +
    '<rect x="238" y="12" width="64" height="38" rx="3" fill="#DAD6CC"/><rect x="296" y="12" width="6" height="38" rx="2" fill="#B5B1A7"/><path d="M246 31h44" stroke="#B5B1A7" stroke-width="1.500"/>' +
    '<rect x="238" y="56" width="64" height="38" rx="3" fill="#DAD6CC"/><rect x="296" y="56" width="6" height="38" rx="2" fill="#B5B1A7"/><path d="M246 75h44" stroke="#B5B1A7" stroke-width="1.500"/>' +
    '<rect x="244" y="102" width="58" height="40" rx="3" fill="#C8C4BA"/><rect x="296" y="102" width="6" height="40" rx="2" fill="#A39F95"/><rect x="252" y="110" width="36" height="24" rx="2" fill="none" stroke="#A39F95" stroke-width="1.500"/>' +
    /* status LEDs */
    '<rect x="16" y="104" width="9" height="6" rx="1" fill="#7A4638"/><rect class="' + C + '__pwr" x="16" y="104" width="9" height="6" rx="1" fill="#FF7A59"/>' +
    '<rect x="16" y="114" width="9" height="6" rx="1" fill="#3F5E44"/><rect class="' + C + '__act" x="16" y="114" width="9" height="6" rx="1" fill="#B6F2A2"/>' +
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
    if (item.target && item.target.href) {
      var link = el("a", C + "__link", item.target.label || "Open");
      link.href = item.target.href;
      box.appendChild(link);
    }
    return box;
  }

  var DEF = {
    width: 352,
    height: 318,
    anchor: { x: 8, y: 40 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = ART;
      card.appendChild(textBlock(item));
      /* the points sit on fixed rows so each lines up with its trace; without points the traces go and the label closes up */
      var list = el("ul", C + "__points");
      (item.points || []).forEach(function (point) { list.appendChild(el("li", null, point)); });
      card.appendChild(list);
      if (!list.children.length) {
        card.classList.add("is-bare");
        card.querySelector("." + C + "__panel").setAttribute("height", "172");
        DEF.height = 268;
        root.style.height = DEF.height + "px";
        card.style.height = DEF.height + "px";
        var art = card.querySelector("." + C + "__art");
        art.setAttribute("height", String(DEF.height));
        art.setAttribute("viewBox", "0 0 352 " + DEF.height);
      }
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
  };

  window.HeroCards.register("raspberry-pi", DEF);
})();
