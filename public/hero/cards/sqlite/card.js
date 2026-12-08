/* sqlite: the whole database is one file. The dog-eared file unfolds downwards, a query runs, and the points fold out as the rows of its table. */
(function () {
  var C = "hc-sqlite";

  var DISK =
    '<svg viewBox="0 0 16 18" width="16" height="18"><path d="M1 4v10c0 1.700 3.100 3 7 3s7-1.300 7-3V4" fill="#BFDDEE" stroke="#0B5C8C" stroke-width="1.300"/>' +
    '<ellipse cx="8" cy="4" rx="7" ry="3" fill="#E6F2F8" stroke="#0B5C8C" stroke-width="1.300"/><path d="M1 9c0 1.700 3.100 3 7 3s7-1.300 7-3" fill="none" stroke="#0B5C8C" stroke-width="1.300"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  window.HeroCards.register("sqlite", {
    width: 300,
    height: 318,
    anchor: { x: 0, y: 28 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var fold = el("div", C + "__fold");
      fold.appendChild(deco(el("div", C + "__paper")));
      fold.appendChild(deco(el("div", C + "__ear")));

      var body = el("div", C + "__body");
      var file = deco(el("div", C + "__file"));
      file.innerHTML = DISK;
      file.appendChild(el("span", null, "projects.db"));
      body.appendChild(file);
      body.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      body.appendChild(el("h3", C + "__name", item.name));
      body.appendChild(el("p", C + "__sentence", item.sentence));

      if (item.points && item.points.length) {
        var query = deco(el("div", C + "__query"));
        query.appendChild(el("span", C + "__prompt", "sqlite> "));
        query.appendChild(el("span", C + "__kw", "SELECT"));
        query.appendChild(el("span", null, " name "));
        query.appendChild(el("span", C + "__kw", "FROM"));
        query.appendChild(el("span", null, " projects;"));
        body.appendChild(query);

        var table = el("div", C + "__table");
        var head = deco(el("div", C + "__head"));
        head.appendChild(el("span", C + "__id", "id"));
        head.appendChild(el("span", null, "name"));
        table.appendChild(head);
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        table.appendChild(list);
        body.appendChild(table);
      }

      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        body.appendChild(link);
      }
      fold.appendChild(body);
      card.appendChild(fold);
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
