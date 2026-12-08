/* bread: a front-facing oven whose door swings down towards the viewer; the words sit in the lit cavity above two loaves. */
(function () {
  var C = "hc-bread";

  var BODY =
    '<svg class="' + C + '__body" viewBox="0 0 348 316" width="348" height="316" aria-hidden="true">' +
    '<defs><clipPath id="hc-bread-cavity"><rect x="36" y="66" width="276" height="186" rx="10"/></clipPath></defs>' +
    '<rect x="42" y="266" width="28" height="14" rx="4" fill="#55524A"/><rect x="278" y="266" width="28" height="14" rx="4" fill="#55524A"/>' +
    '<rect x="14" y="4" width="320" height="268" rx="20" fill="#A8BBA4"/>' +
    '<path d="M14 24a20 20 0 0 1 20-20h280a20 20 0 0 1 20 20v32H14z" fill="#93A98F"/>' +
    '<path d="M14 252h320a20 20 0 0 1-20 20H34a20 20 0 0 1-20-20z" fill="#93A98F"/>' +
    /* temperature dial */
    '<circle cx="58" cy="30" r="16" fill="#7C9379"/><circle cx="58" cy="29" r="15" fill="#FAF9F5"/><circle cx="58" cy="29" r="10" fill="#EEE7D6"/>' +
    '<g class="' + C + '__dial"><rect x="56" y="16" width="4" height="14" rx="2" fill="#BE5B40"/></g>' +
    '<circle cx="90" cy="30" r="4.500" fill="#7C9379"/><circle class="' + C + '__lamp" cx="90" cy="30" r="4.500" fill="#F2C14E"/>' +
    '<path d="M142 23h64M142 30h64M142 37h64" stroke="#7C9379" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="258" cy="30" r="11" fill="#7C9379"/><circle cx="258" cy="29" r="10" fill="#FAF9F5"/><rect x="256.500" y="21" width="3" height="9" rx="1.500" fill="#55524A"/>' +
    '<circle cx="296" cy="30" r="11" fill="#7C9379"/><circle cx="296" cy="29" r="10" fill="#FAF9F5"/><rect x="294.500" y="21" width="3" height="9" rx="1.500" fill="#55524A" transform="rotate(50 296 29)"/>' +
    /* cavity */
    '<rect x="32" y="62" width="284" height="194" rx="13" fill="#7C9379"/>' +
    '<rect x="36" y="66" width="276" height="186" rx="10" fill="#3A2B22"/>' +
    '<g class="' + C + '__glow" clip-path="url(#hc-bread-cavity)">' +
    '<rect x="36" y="66" width="276" height="186" fill="#FBECBE"/>' +
    '<path d="M36 66l18 12v150l-18 24z" fill="#F3DC9E"/><path d="M312 66l-18 12v150l18 24z" fill="#F3DC9E"/>' +
    '<path d="M36 252l18-24h240l18 24z" fill="#EBCB86"/>' +
    '<rect class="' + C + '__element" x="70" y="243" width="208" height="4" rx="2" fill="#E0703F"/>' +
    '</g>' +
    /* rack and loaves */
    '<g class="' + C + '__loaves">' +
    '<path d="M72 226c0-25 21-40 47-40s47 15 47 40z" fill="#C98A4B"/>' +
    '<path d="M72 226c0-5 1-10 3-14 14 6 74 6 88 0 2 4 3 9 3 14z" fill="#B3733A"/>' +
    '<path d="M98 205c4-8 12-12 22-12M112 212c5-8 13-11 22-10M129 214c4-5 9-7 15-7" fill="none" stroke="#F6E2B8" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="186" y="204" width="104" height="22" rx="9" fill="#E3B467"/>' +
    '<path d="M186 217h104v0a9 9 0 0 1-9 9h-86a9 9 0 0 1-9-9z" fill="#CF9A4C"/>' +
    '<circle cx="204" cy="212" r="2.600" fill="#C98A4B"/><circle cx="226" cy="210" r="2.600" fill="#C98A4B"/><circle cx="249" cy="212" r="2.600" fill="#C98A4B"/><circle cx="271" cy="210" r="2.600" fill="#C98A4B"/>' +
    '<path d="M212 208l5 3M236 213l5-3M259 208l4 3" stroke="#6F8870" stroke-width="1.800" stroke-linecap="round"/>' +
    '<path d="M44 227h260" stroke="#8C6A3C" stroke-width="2.500" stroke-linecap="round"/>' +
    '<path d="M64 227v6M104 227v6M144 227v6M184 227v6M224 227v6M264 227v6M290 227v6" stroke="#8C6A3C" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    '</svg>';

  var FRONT =
    '<svg viewBox="0 0 288 196" width="288" height="196" aria-hidden="true">' +
    '<rect width="288" height="196" rx="13" fill="#8DA389"/>' +
    '<rect x="0" y="0" width="288" height="190" rx="13" fill="#9DB199"/>' +
    '<rect x="22" y="44" width="244" height="128" rx="12" fill="#7C9379"/>' +
    '<rect x="26" y="48" width="236" height="120" rx="9" fill="#3A2B22"/>' +
    '<path d="M58 48h30l-44 120h-18v-32z" fill="#FAF9F5" fill-opacity=".1"/><path d="M106 48h14l-44 120h-14z" fill="#FAF9F5" fill-opacity=".1"/>' +
    '<rect x="44" y="20" width="12" height="12" rx="3" fill="#7C9379"/><rect x="232" y="20" width="12" height="12" rx="3" fill="#7C9379"/>' +
    '<rect x="32" y="17" width="224" height="12" rx="6" fill="#7C9379"/><rect x="32" y="14" width="224" height="12" rx="6" fill="#FAF9F5"/>' +
    '</svg>';

  var BACK =
    '<svg viewBox="0 0 288 196" width="288" height="196" aria-hidden="true">' +
    '<rect width="288" height="196" rx="13" fill="#DCD2BB"/>' +
    '<rect x="10" y="10" width="268" height="176" rx="8" fill="none" stroke="#B9AE93" stroke-width="2"/>' +
    '<rect x="26" y="28" width="236" height="120" rx="9" fill="#B9AE93"/>' +
    '<rect x="30" y="32" width="228" height="112" rx="6" fill="#F4E3AE"/>' +
    '<path d="M70 32h30l-40 112h-30z" fill="#FAF9F5" fill-opacity=".45"/>' +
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

  window.HeroCards.register("bread", {
    width: 348,
    height: 316,
    anchor: { x: 14, y: 150 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = BODY;
      card.appendChild(textBlock(item));
      var stage = el("div", C + "__stage");
      var door = el("div", C + "__door");
      var front = el("div", C + "__face " + C + "__face--front");
      var back = el("div", C + "__face " + C + "__face--back");
      front.innerHTML = FRONT;
      back.innerHTML = BACK;
      door.appendChild(front);
      door.appendChild(back);
      stage.appendChild(door);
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
