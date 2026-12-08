/* pan-sauce: a steel pan from above, given one swirl; the sauce comes round, and a tag on the handle keeps a five-stroke tally. */
(function () {
  var C = "hc-pan-sauce";

  var TAG =
    '<g class="' + C + '__tag">' +
    '<path d="M260.600 33.400L261 56" stroke="#BE5B40" stroke-width="1.400" stroke-linecap="round"/>' +
    '<path d="M251 50h20l7 8v38a4 4 0 0 1-4 4h-26a4 4 0 0 1-4-4V58z" fill="#EAD7AE"/>' +
    '<path d="M251 50h20l7 8v38a4 4 0 0 1-4 4h-26a4 4 0 0 1-4-4V58z" fill="none" stroke="#C9B181"/>' +
    '<circle cx="261" cy="57.500" r="2.300" fill="#FAF9F5" stroke="#C9B181"/>' +
    '<g fill="none" stroke="#2A2624" stroke-width="2.200" stroke-linecap="round">' +
    '<path class="' + C + '__tally" style="--d:440ms" pathLength="1" d="M251.500 67v17"/>' +
    '<path class="' + C + '__tally" style="--d:510ms" pathLength="1" d="M257.500 66.500v17.500"/>' +
    '<path class="' + C + '__tally" style="--d:580ms" pathLength="1" d="M263.500 67v17"/>' +
    '<path class="' + C + '__tally" style="--d:650ms" pathLength="1" d="M269.500 66.500v17.500"/>' +
    '<path class="' + C + '__tally" style="--d:730ms" pathLength="1" d="M248.500 81l24-11.500"/>' +
    '</g>' +
    '</g>';

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 300 294" width="300" height="294" aria-hidden="true">' +
    '<defs><clipPath id="hc-pan-sauce-base"><circle cx="122" cy="172" r="96"/></clipPath></defs>' +
    '<g class="' + C + '__pan">' +
    /* handle, drawn level and turned up to the right */
    '<g transform="rotate(-45 122 172)">' +
    '<path fill-rule="evenodd" d="M232 163h87a9 9 0 0 1 0 18h-87zM314 172a4 4 0 1 0 8 0a4 4 0 1 0-8 0z" fill="#C2BDB1"/>' +
    '<path d="M250 167.500h54" stroke="#EFECE5" stroke-width="2.400" stroke-linecap="round"/>' +
    '<path d="M250 177h54" stroke="#A39F95" stroke-width="1.600" stroke-linecap="round"/>' +
    '<rect x="222" y="159" width="26" height="26" rx="5" fill="#A39F95"/>' +
    '</g>' +
    '<circle cx="122" cy="172" r="118" fill="#C2BDB1"/>' +
    '<circle cx="122" cy="172" r="114.500" fill="#EFECE5"/>' +
    '<circle cx="122" cy="172" r="108" fill="#CFCAC0"/>' +
    '<circle cx="122" cy="172" r="96" fill="#E9E6DD"/>' +
    '<g transform="rotate(-45 122 172)"><circle cx="224" cy="166" r="2.600" fill="#8E8A80"/><circle cx="224" cy="178" r="2.600" fill="#8E8A80"/></g>' +
    '<path d="M44 150a82 82 0 0 1 34-48" fill="none" stroke="#F6F4EE" stroke-width="4" stroke-linecap="round"/>' +
    '<g clip-path="url(#hc-pan-sauce-base)"><g class="' + C + '__sauce">' +
    '<path d="M20 233c18-9 34 3 52-1s30-9 50-4 34 6 52 0 24-6 50-4v56H20z" fill="#A85A24"/>' +
    '<path d="M78 252c22 8 54 9 82 1" fill="none" stroke="#D08A45" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="' + C + '__simmer"><circle cx="152" cy="240" r="3.200" fill="#B96A2C" stroke="#E3A865" stroke-width="1.200"/><circle cx="170" cy="247" r="2.200" fill="#B96A2C" stroke="#E3A865" stroke-width="1.200"/></g>' +
    '</g></g>' +
    '<g class="' + C + '__spoon">' +
    '<path d="M98 238.500L15 262" stroke="#D2A66A" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M92 242.500L17 263.500" stroke="#B5823F" stroke-width="1.600" stroke-linecap="round"/>' +
    '<ellipse cx="107" cy="236" rx="14.500" ry="10" transform="rotate(-16 107 236)" fill="#D2A66A"/>' +
    '<ellipse cx="108" cy="236" rx="11" ry="7" transform="rotate(-16 108 236)" fill="#BF9150"/>' +
    '<ellipse cx="109.500" cy="237" rx="7" ry="4" transform="rotate(-16 109.500 237)" fill="#8F4A1C"/>' +
    '<path d="M105 234.500c2-1.400 5-2 7.500-1.600" fill="none" stroke="#D08A45" stroke-width="1.400" stroke-linecap="round"/>' +
    '</g>' +
    TAG +
    '</g>' +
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

  window.HeroCards.register("pan-sauce", {
    width: 300,
    height: 294,
    anchor: { x: 5, y: 172 },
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
