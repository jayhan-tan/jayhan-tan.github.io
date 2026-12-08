/* fastapi: an API docs panel. A request streaks across the endpoint row and straight back, the status snaps to 200 OK and the points arrive as the response body. */
(function () {
  var C = "hc-fastapi";

  var BOLT =
    '<svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="22" fill="#00897B"/><circle cx="22" cy="22" r="18" fill="none" stroke="#7FCBC1" stroke-width="1.500"/>' +
    '<path class="' + C + '__bolt" d="M25 7L12 24.500h8.500L18.500 37 32 19h-8.500z" fill="#FBF8EF"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  window.HeroCards.register("fastapi", {
    width: 300,
    height: 318,
    anchor: { x: 0, y: 144 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var panel = el("div", C + "__panel");
      var badge = deco(el("div", C + "__badge"));
      badge.innerHTML = BOLT;
      card.appendChild(badge);

      panel.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      panel.appendChild(el("h3", C + "__name", item.name));
      panel.appendChild(el("p", C + "__sentence", item.sentence));

      var row = deco(el("div", C + "__endpoint"));
      row.appendChild(el("span", C + "__method", "GET"));
      row.appendChild(el("span", C + "__path", "/projects"));
      var status = el("span", C + "__status");
      status.appendChild(el("span", C + "__wait", "…"));
      status.appendChild(el("span", C + "__ok", "200 OK"));
      row.appendChild(status);
      row.appendChild(el("span", C + "__streak"));
      panel.appendChild(row);

      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        panel.appendChild(list);
      }

      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        panel.appendChild(link);
      }
      card.appendChild(panel);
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
