/* smu: a student card on a lanyard; it swings down and settles, then the four-year line fills from the first year to today. */
(function () {
  var C = "hc-smu";
  var HERE = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");

  var ART =
    '<svg class="' + C + '__art" viewBox="0 0 300 276" width="300" height="276" aria-hidden="true">' +
    /* lanyard */
    '<path d="M196 0h-18l-36 50 12 8z" fill="#151D52"/>' +
    '<path d="M104 0h18l36 50-12 8z" fill="#1E2A6E"/>' +
    '<path d="M110 0h5l36 51-4 3z" fill="#8C734B"/>' +
    /* card */
    '<rect x="0" y="62" width="300" height="214" rx="12" fill="#E4DAC3"/>' +
    '<rect x="0" y="60" width="300" height="212" rx="12" fill="#FFFEFA"/>' +
    '<path d="M0 252h300v8a12 12 0 0 1-12 12H12A12 12 0 0 1 0 260z" fill="#1E2A6E"/>' +
    '<path d="M0 248h300v4H0z" fill="#8C734B"/>' +
    '<rect x="130" y="70" width="40" height="9" rx="4.500" fill="#CFC8B6"/>' +
    /* clip */
    '<rect x="141" y="44" width="18" height="16" rx="3" fill="#B5B1A7"/><rect x="141" y="44" width="18" height="6" rx="3" fill="#C9C6BE"/>' +
    '<path d="M146 60v10a4 4 0 0 0 8 0V60" fill="none" stroke="#8E8A80" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* "2025 to 2029": a tick per year between the two the sentence names; the filled part ends at today's date */
  function timeline(sentence) {
    var years = (sentence.match(/\b20\d\d\b/g) || []).map(Number);
    if (years.length < 2 || years[1] <= years[0]) return "";
    var first = years[0];
    var last = years[1];
    var span = last - first;
    var x0 = 16;
    var x1 = 252;
    /* the course runs from the middle of the first year to the middle of the last */
    var start = new Date(first, 6, 1).getTime();
    var end = new Date(last, 6, 1).getTime();
    var done = Math.min(1, Math.max(0, (Date.now() - start) / (end - start)));
    var nowX = x0 + (x1 - x0) * done;
    var s = '<svg class="' + C + '__line" viewBox="0 0 268 46" width="268" height="46" aria-hidden="true">' +
      '<path d="M' + x0 + ' 18H' + x1 + '" stroke="#DDD6C4" stroke-width="6" stroke-linecap="round"/>' +
      '<path class="' + C + '__fill" pathLength="1" d="M' + x0 + ' 18H' + nowX.toFixed(1) + '" stroke="#1E2A6E" stroke-width="6" stroke-linecap="round"/>';
    for (var y = first; y <= last; y++) {
      var x = x0 + (x1 - x0) * (y - first) / span;
      var past = x <= nowX + 0.5;
      s += '<circle cx="' + x.toFixed(1) + '" cy="18" r="2" fill="' + (past ? "#FFFEFA" : "#A39F95") + '"/>' +
        '<text x="' + x.toFixed(1) + '" y="42" text-anchor="middle" font-family="\'IBM Plex Mono\',ui-monospace,Consolas,monospace" font-size="12" fill="#55524A">' + y + '</text>';
    }
    if (done > 0 && done < 1) {
      s += '<g class="' + C + '__now"><path d="M' + nowX.toFixed(1) + ' 18l-6-11a6.800 6.800 0 1 1 12 0z" fill="#AE4F36"/><circle cx="' + nowX.toFixed(1) + '" cy="4" r="2.400" fill="#FFFEFA"/></g>';
    }
    return s + '</svg>';
  }

  window.HeroCards.register("smu", {
    width: 300,
    height: 276,
    anchor: { x: 2, y: 150 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var swing = el("div", C + "__swing");
      swing.innerHTML = ART;
      var logo = el("img", C + "__logo");
      logo.src = HERE + "smu-logo.png";
      logo.alt = "";
      logo.width = 58;
      logo.height = 75;
      swing.appendChild(logo);
      var text = el("div", C + "__text");
      text.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      text.appendChild(el("h3", C + "__name", item.name));
      text.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        text.appendChild(list);
      }
      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        text.appendChild(link);
      }
      swing.appendChild(text);
      swing.insertAdjacentHTML("beforeend", timeline(item.sentence));
      card.appendChild(swing);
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
