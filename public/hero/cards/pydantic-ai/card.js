/* pydantic-ai: a scribbled blob of raw model output is fed into the top of a typed form; the card's own words are the fields, and each one is ticked as it validates. */
(function () {
  var C = "hc-pydantic-ai";

  var BLOB =
    '<svg viewBox="0 0 150 66" width="150" height="66">' +
    '<path d="M14 20C10 6 34 2 52 6c16-7 40-4 58 2 20-4 32 10 24 24 8 16-6 34-26 30-22 6-52 6-74 0C14 64 2 44 14 20z" fill="#F1D3C8"/>' +
    '<g fill="none" stroke="#141413" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M24 20c4-5 6 5 10 0s6 5 10 0 5 4 9 1"/><path d="M66 17c3 2 5-4 8 0 3 3 6-3 9 1l5-2 5 3"/><path d="M108 16l6 5m0-5l-6 5"/>' +
    '<path d="M22 33c6 3 8-4 14 0 5 3 9-3 14 0"/><path d="M60 31q4-6 6 0t6 0 6 0 6 0"/><path d="M96 28c-5 0-5 8 0 8m8-8c5 0 5 8 0 8"/><path d="M114 33h10"/>' +
    '<path d="M30 46c5-4 9 4 14 0s9 3 13 0"/><path d="M68 44l4 5 4-6 4 6 4-5"/><path d="M96 45c6-3 10 4 16 0"/></g></svg>';

  var LOGO =
    '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="#FFFFFF" d="m23.826 17.316-4.23-5.866-6.847-9.496c-.348-.48-1.151-.48-1.497 0l-6.845 9.494-4.233 5.868a.925.925 0 0 0 .46 1.417l11.078 3.626h.002a.92.92 0 0 0 .572 0h.002l11.077-3.626c.28-.092.5-.31.59-.592a.916.916 0 0 0-.13-.825h.002ZM12.001 4.07l4.44 6.158-4.152-1.36c-.032-.01-.066-.008-.098-.016a.8.8 0 0 0-.096-.016c-.032-.004-.062-.016-.094-.016s-.062.012-.094.016a.74.74 0 0 0-.096.016c-.032.006-.066.006-.096.016L7.59 10.221l-.026.008 4.44-6.158h-.002Zm-6.273 8.7 4.834-1.583.516-.168v9.19L2.41 17.372l3.317-4.6Zm7.197 7.437V11.02l5.35 1.752 3.316 4.598-8.666 2.838Z"/></svg>';

  var TICK = '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="8" fill="#2A7A4B"/><path d="M4.500 8.300l2.400 2.400 4.600-5.200" fill="none" stroke="#FFFFFF" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  function field(label, type, value) {
    var row = el("div", C + "__field");
    var head = deco(el("div", C + "__label"));
    head.appendChild(el("span", null, label));
    head.appendChild(el("span", C + "__type", ": " + type));
    var tick = el("span", C + "__tick");
    tick.innerHTML = TICK;
    head.appendChild(tick);
    row.appendChild(head);
    row.appendChild(value);
    return row;
  }

  window.HeroCards.register("pydantic-ai", {
    width: 300,
    height: 295,
    anchor: { x: 0, y: 60 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var blob = deco(el("div", C + "__blob"));
      blob.innerHTML = BLOB;
      card.appendChild(blob);

      var sheet = el("div", C + "__sheet");
      var bar = deco(el("div", C + "__bar"));
      bar.innerHTML = LOGO;
      bar.appendChild(el("span", null, "output_type=Card"));
      sheet.appendChild(bar);

      var form = el("div", C + "__form");
      form.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      form.appendChild(field("name", "str", el("h3", C + "__name", item.name)));
      form.appendChild(field("summary", "str", el("p", C + "__sentence", item.sentence)));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        form.appendChild(field("projects", "list[str]", list));
      }
      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        form.appendChild(link);
      }
      sheet.appendChild(form);
      card.appendChild(sheet);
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
