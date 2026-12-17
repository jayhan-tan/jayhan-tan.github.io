/* coffee-bar: a tiled wall and a walnut shelf; the machine, grinder, kettle and pour-over are set down in the order the sentence names them. */
(function () {
  var C = "hc-coffee-bar";

  var WALL =
    '<rect x="6" y=".5" width="288" height="266" rx="14" fill="#FBF8EF" stroke="#E6DFCE"/>' +
    '<path d="M7 152h286M7 180h286M7 208h286M54 124v28M102 124v28M150 124v28M198 124v28M246 124v28M30 152v28M78 152v28M126 152v28M174 152v28M222 152v28M270 152v28M54 180v28M102 180v28M150 180v28M198 180v28M246 180v28M30 208v28M78 208v28M126 208v28M174 208v28M222 208v28M270 208v28" stroke="#ECE5D3"/>' +
    '<path d="M7 124h286" stroke="#DDD4BF"/>' +
    '<path d="M44 250h28l-20 16h-8zM256 250h-28l20 16h8z" fill="#55524A"/>' +
    '<rect y="236" width="300" height="14" rx="3" fill="#9A6E42"/>' +
    '<rect y="236" width="300" height="9" rx="3" fill="#B98A5A"/>';

  /* brushed-steel box: three buttons and a round display over a dial up top; gauge, group and steam wand in the recess below */
  var MACHINE =
    '<g class="' + C + '__obj" style="--d:60ms">' +
    '<path d="M26 141v-4h30v4M68 141v-4h30v4" fill="none" stroke="#A39F95" stroke-width="1.600"/>' +
    '<rect x="24" y="183" width="76" height="41" fill="#B5B1A7"/>' +
    '<rect x="20" y="141" width="84" height="45" rx="3" fill="#D5D0C5"/>' +
    '<rect x="20" y="141" width="84" height="3.500" rx="1.750" fill="#E9E6DE"/>' +
    '<path d="M20 183h84v1a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2z" fill="#A39F95"/>' +
    '<g fill="#F0EDE6" stroke="#8E8A80" stroke-width="1.200"><circle cx="31" cy="152" r="3.400"/><circle cx="31" cy="163" r="3.400"/><circle cx="31" cy="174" r="3.400"/></g>' +
    '<g fill="#55524A"><circle cx="31" cy="152" r="1.300"/><circle cx="31" cy="163" r="1.300"/><circle cx="31" cy="174" r="1.300"/></g>' +
    '<circle cx="86" cy="153.500" r="7.500" fill="#2A2624" stroke="#8E8A80"/>' +
    '<rect x="82" y="152" width="8" height="3" rx="1" fill="#A9CBD2"/>' +
    '<circle cx="86" cy="173" r="7" fill="#2A2624"/><circle cx="86" cy="173" r="4.200" fill="#D5D0C5"/><path d="M86 169.500v2.500" stroke="#55524A" stroke-width="1.200" stroke-linecap="round"/>' +
    '<circle cx="37" cy="203" r="7.200" fill="#2A2624" stroke="#DAD6CC" stroke-width="1.400"/>' +
    '<path class="' + C + '__needle" d="M37 203v-4.600" stroke="#FAF9F5" stroke-width="1.300" stroke-linecap="round"/>' +
    '<rect x="52" y="186" width="24" height="5" fill="#8E8A80"/>' +
    '<rect x="50" y="191" width="28" height="5" rx="2" fill="#E6E3DB"/>' +
    '<path d="M54 196h20l-2 6H56z" fill="#C8C4BA"/>' +
    '<rect x="58.500" y="198" width="11" height="14" rx="5" fill="#2A2624"/><rect x="61" y="200" width="2.400" height="8" rx="1.200" fill="#55524A"/>' +
    '<path d="M83 189h6c3 0 4 3 4.400 7l2.200 17" fill="none" stroke="#E6E3DB" stroke-width="2.200" stroke-linecap="round"/>' +
    '<path d="M95.300 211l.6 5" stroke="#2A2624" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M91 190.500l5 2" stroke="#2A2624" stroke-width="2" stroke-linecap="round"/><circle cx="97.500" cy="193.500" r="3.200" fill="#2A2624"/>' +
    '<path d="M56 214h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="#F4F0E4" stroke="#8E8A80"/>' +
    '<rect x="57" y="214.500" width="14" height="2.200" fill="#6B3A1F"/>' +
    '<rect x="18" y="222" width="88" height="14" rx="3" fill="#D5D0C5"/>' +
    '<rect x="21" y="222" width="82" height="3.400" rx="1.500" fill="#8E8A80"/>' +
    '<path d="M25 223.700h74" stroke="#4A4541" stroke-width="1.400" stroke-dasharray="3 2"/>' +
    '<rect x="54" y="229.500" width="16" height="2.400" rx="1.200" fill="#A39F95"/>' +
    '</g>';

  /* single-dose grinder: black cylinder leaning forwards on a flat base, silver collar and dial ring, bellows with a wooden lid, chute over a clear dosing cup */
  var GRINDER =
    '<g class="' + C + '__obj" style="--d:140ms">' +
    '<rect x="116" y="229" width="50" height="7" rx="3.500" fill="#1E1C1A"/>' +
    '<path d="M150 226.500h17" stroke="#1E1C1A" stroke-width="2.600" stroke-linecap="round"/>' +
    '<path d="M153.500 207h12l-1.400 16.500a2 2 0 0 1-2 1.800h-5.200a2 2 0 0 1-2-1.800z" fill="#FAF9F5" fill-opacity=".8" stroke="#A39F95"/>' +
    '<path d="M154.500 218h10l-.5 5.500a1.500 1.500 0 0 1-1.500 1.300h-6a1.500 1.500 0 0 1-1.500-1.300z" fill="#6B3A1F"/>' +
    '<g transform="translate(-2 0) rotate(6 139 229)">' +
    '<path d="M151 186l11 3.500-2 12.500h-9z" fill="#1E1C1A"/>' +
    '<path d="M126 177h26v50a3 3 0 0 1-3 3h-20a3 3 0 0 1-3-3z" fill="#2A2624"/>' +
    '<path d="M130 182v40" stroke="#4A4541" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="141" cy="217" r="3" fill="#DAD6CC" stroke="#8E8A80"/>' +
    '<rect x="124.500" y="171" width="29" height="6.500" rx="1.500" fill="#DAD6CC"/><rect x="124.500" y="171" width="29" height="2" rx="1" fill="#F0EDE6"/>' +
    '<rect x="123.500" y="163.500" width="31" height="7.500" rx="1.500" fill="#2A2624"/>' +
    '<path d="M128 167.200h1.800M133.500 167.200h1.800M139 167.200h1.800M144.500 167.200h1.800M150 167.200h1.800" stroke="#FAF9F5" stroke-width="1.300"/>' +
    '<rect x="125.500" y="161.500" width="27" height="2" fill="#C8C4BA"/>' +
    '<rect x="126" y="157.500" width="26" height="4.400" rx="2.200" fill="#2A2624"/><rect x="127.500" y="153.500" width="23" height="4.400" rx="2.200" fill="#3A3633"/><rect x="126" y="149.500" width="26" height="4.400" rx="2.200" fill="#2A2624"/>' +
    '<rect x="125" y="144" width="28" height="6" rx="2.500" fill="#C99A5B"/><rect x="127" y="145" width="24" height="1.600" rx=".8" fill="#DDB57C"/>' +
    '</g>' +
    '</g>';

  var KETTLE =
    '<g class="' + C + '__obj" style="--d:220ms">' +
    '<path d="M183 194c-16-1-17 20-6 28" fill="none" stroke="#2A2624" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M224 222c13 0 10-14 12-25s5-13 9-13" fill="none" stroke="#2A2624" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="181" y="228" width="40" height="8" rx="3" fill="#55524A"/>' +
    '<path d="M186 190h30a2 2 0 0 1 2 1.600l6.600 34a2 2 0 0 1-2 2.400h-43.200a2 2 0 0 1-2-2.400l6.600-34a2 2 0 0 1 2-1.600z" fill="#2A2624"/>' +
    '<path d="M190 196l-5 26" stroke="#55524A" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="184" y="185" width="34" height="6" rx="3" fill="#3F3A36"/>' +
    '<circle cx="201" cy="181" r="4" fill="#C98A4B"/>' +
    '</g>';

  /* immersion dripper: ribbed glass cone in a black base that waists and flares to a flat flange, with its switch lever, on a server */
  var POUROVER =
    '<g class="' + C + '__obj" style="--d:300ms">' +
    '<rect x="243" y="204.300" width="11" height="3.200" rx="1.600" fill="#FAF9F5" stroke="#A39F95"/>' +
    '<path d="M258 210h28l4 20a5 5 0 0 1-5 5.500h-26a5 5 0 0 1-5-5.500z" fill="#FAF9F5" fill-opacity=".85" stroke="#B4AD9A" stroke-width="1.500"/>' +
    '<g clip-path="url(#hc-coffee-bar-server)"><g class="' + C + '__brew"><rect x="250" y="219" width="44" height="20" fill="#6B3A1F"/><rect x="250" y="219" width="44" height="2.500" fill="#B9763F"/></g></g>' +
    '<circle class="' + C + '__drip" cx="272" cy="211" r="1.700" fill="#6B3A1F"/>' +
    '<path d="M260.500 213l-2 14" stroke="#FAF9F5" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M254 172h36l-10 24h-16z" fill="#FAF9F5" fill-opacity=".6" stroke="#B4AD9A" stroke-width="1.300" stroke-linejoin="round"/>' +
    '<path d="M263.500 189h17l-2.700 6.500h-11.600z" fill="#8A5530"/>' +
    '<path d="M259 174.500c3 8 6 14 10 19M268 174.500c2 8 4 13 7 18M277.500 174.500c1 6 2 10 4 13M286 174.500c0 3 .5 5 1 6.500" fill="none" stroke="#B4AD9A" stroke-width="1.100" stroke-linecap="round"/>' +
    '<path d="M253 172h38" stroke="#A39F95" stroke-width="2.200" stroke-linecap="round"/>' +
    '<path d="M262.500 195h19l-1.500 5c0 3 10 4 12 7v2.500h-40V207c2-3 12-4 12-7z" fill="#2A2624"/>' +
    '<path d="M254 207.800h36" stroke="#4A4541" stroke-linecap="round"/>' +
    '</g>';

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 300 272" width="300" height="272" aria-hidden="true">' +
    '<defs><clipPath id="hc-coffee-bar-server"><path d="M258 210h28l4 20a5 5 0 0 1-5 5.500h-26a5 5 0 0 1-5-5.500z"/></clipPath></defs>' +
    WALL + MACHINE + GRINDER + KETTLE + POUROVER +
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

  window.HeroCards.register("coffee-bar", {
    width: 300,
    height: 272,
    anchor: { x: 7, y: 110 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = ART;
      card.appendChild(textBlock(item));
      root.appendChild(card);
    },
    open: function (root) {
      var card = root.querySelector("." + C + "__card");
      card.classList.remove("is-open");
      card.classList.toggle("is-reduced", window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      void card.offsetWidth;
      card.classList.add("is-open");
    },
    close: function (root) {
      root.querySelector("." + C + "__card").classList.remove("is-open");
    }
  });
})();
