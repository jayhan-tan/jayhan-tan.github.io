/* python: a notebook page. The run button is pressed, the loop prints each point as a line of output, and the cell counter settles from [*] to [1]. */
(function () {
  var C = "hc-python";

  var LOGO =
    '<svg class="' + C + '__logo" viewBox="0 0 128 128" width="22" height="22" aria-hidden="true"><g transform="translate(0 10.26)">' +
    '<path fill="#3776AB" d="M63.391 1.988c-4.222.02-8.252.379-11.8 1.007-10.45 1.846-12.346 5.71-12.346 12.837v9.411h24.693v3.137H29.977c-7.176 0-13.46 4.313-15.426 12.521-2.268 9.405-2.368 15.275 0 25.096 1.755 7.311 5.947 12.519 13.124 12.519h8.491V67.234c0-8.151 7.051-15.34 15.426-15.34h24.665c6.866 0 12.346-5.654 12.346-12.548V15.833c0-6.693-5.646-11.72-12.346-12.837-4.244-.706-8.645-1.027-12.866-1.008zM50.037 9.557c2.55 0 4.634 2.117 4.634 4.721 0 2.593-2.083 4.69-4.634 4.69-2.56 0-4.633-2.097-4.633-4.69-.001-2.604 2.073-4.721 4.633-4.721z"/>' +
    '<path fill="#F2C53D" d="M91.682 28.38v10.966c0 8.5-7.208 15.655-15.426 15.655H51.591c-6.756 0-12.346 5.783-12.346 12.549v23.515c0 6.691 5.818 10.628 12.346 12.547 7.816 2.297 15.312 2.713 24.665 0 6.216-1.801 12.346-5.423 12.346-12.547v-9.412H63.938v-3.138h37.012c7.176 0 9.852-5.005 12.348-12.519 2.578-7.735 2.467-15.174 0-25.096-1.774-7.145-5.161-12.521-12.348-12.521h-9.268zM77.809 87.927c2.561 0 4.634 2.097 4.634 4.692 0 2.602-2.074 4.719-4.634 4.719-2.55 0-4.633-2.117-4.633-4.719 0-2.595 2.083-4.692 4.633-4.692z"/>' +
    '</g></svg>';

  var RUN = '<svg viewBox="0 0 28 28" width="28" height="28"><circle cx="14" cy="14" r="14" fill="#3776AB"/><circle cx="14" cy="14" r="11" fill="none" stroke="#FBF8EF" stroke-opacity=".35"/><path d="M11 8.500v11l9-5.500z" fill="#FBF8EF"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  function codeLine(parts) {
    var row = el("span", C + "__line");
    parts.forEach(function (part) { row.appendChild(el("span", part[0] ? C + "__" + part[0] : null, part[1])); });
    return row;
  }

  window.HeroCards.register("python", {
    width: 300,
    height: 330,
    anchor: { x: 2, y: 137 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.appendChild(deco(el("div", C + "__page")));
      var logo = deco(el("div", C + "__mark"));
      logo.innerHTML = LOGO;
      card.appendChild(logo);

      var col = el("div", C + "__col");
      col.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      col.appendChild(el("h3", C + "__name", item.name));
      col.appendChild(el("p", C + "__sentence", item.sentence));

      var cell = deco(el("div", C + "__cell"));
      var run = el("span", C + "__run");
      run.innerHTML = RUN;
      cell.appendChild(run);
      cell.appendChild(codeLine([["kw", "for"], [null, " name "], ["kw", "in"], [null, " projects:"]]));
      var second = codeLine([[null, "    "], ["fn", "print"], [null, "(name)"]]);
      second.appendChild(el("span", C + "__caret"));
      cell.appendChild(second);
      col.appendChild(cell);

      if (item.points && item.points.length) {
        var out = el("div", C + "__out");
        var count = deco(el("span", C + "__count"));
        count.appendChild(el("span", C + "__busy", "[*]"));
        count.appendChild(el("span", C + "__done", "[1]"));
        out.appendChild(count);
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        out.appendChild(list);
        col.appendChild(out);
      }

      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        col.appendChild(link);
      }
      card.appendChild(col);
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
