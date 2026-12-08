/* nginx: the front door. One line of traffic arrives at the green hexagon and fans out to the points behind it; afterwards single requests keep being routed to each in turn. */
(function () {
  var C = "hc-nginx";
  var ROW = 28;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  function routePath(cy, y) { return "M49 " + cy + "C82 " + cy + " 74 " + y + " 104 " + y; }

  /* The diagram is drawn for however many points there are. */
  function diagram(count) {
    var h = count * ROW;
    var cy = h / 2;
    var svg = '<svg class="' + C + '__art" viewBox="0 0 118 ' + h + '" width="118" height="' + h + '">' +
      '<path d="M0 ' + cy + 'h12" stroke="#141413" stroke-width="2"/>';
    var i, y;
    for (i = 0; i < count; i++) {
      y = ROW / 2 + i * ROW;
      svg += '<path class="' + C + '__route" style="--hc-nginx-d:' + (0.2 + i * 0.06).toFixed(2) + 's" pathLength="1" d="' + routePath(cy, y) + '" fill="none" stroke="#141413" stroke-width="1.600"/>' +
        '<circle class="' + C + '__end" style="--hc-nginx-d:' + (0.36 + i * 0.06).toFixed(2) + 's" cx="108" cy="' + y + '" r="4" fill="#00843A"/>';
    }
    svg += '<circle class="' + C + '__in" cx="0" cy="' + cy + '" r="3.500" fill="#00843A"/>' +
      '<g class="' + C + '__hex"><path d="M30 ' + (cy - 23) + 'l20 11.500v23l-20 11.500-20-11.500v-23z" fill="#009639"/>' +
      '<path d="M23 ' + (cy + 9.500) + 'v-19l14 19v-19" fill="none" stroke="#FFFFFF" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="round"/></g></svg>';
    return svg;
  }

  window.HeroCards.register("nginx", {
    width: 300,
    height: 246,
    anchor: { x: 0, y: 155 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.appendChild(deco(el("div", C + "__panel")));
      var text = el("div", C + "__text");
      text.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      text.appendChild(el("h3", C + "__name", item.name));
      text.appendChild(el("p", C + "__sentence", item.sentence));

      if (item.points && item.points.length) {
        var count = item.points.length;
        var routes = el("div", C + "__routes");
        var art = deco(el("div", C + "__diagram"));
        art.innerHTML = diagram(count);
        item.points.forEach(function (point, i) {
          var packet = el("span", C + "__packet");
          packet.style.offsetPath = "path('" + routePath(count * ROW / 2, ROW / 2 + i * ROW) + "')";
          packet.style.animationDelay = (1 + i * 1.2).toFixed(1) + "s";
          packet.style.animationDuration = (count * 1.2).toFixed(1) + "s";
          art.appendChild(packet);
        });
        routes.appendChild(art);
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        routes.appendChild(list);
        text.appendChild(routes);
      }

      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        text.appendChild(link);
      }
      card.appendChild(text);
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
