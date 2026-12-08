/* storefront: a small shopfront; the awning drops, the shutter rolls up on the words, and the counter below is a chat bubble holding the link. */
(function () {
  var C = "hc-storefront";

  function awning() {
    var s = '<g class="' + C + '__awning">';
    for (var i = 0; i < 7; i++) {
      var top0 = (14 + i * 272 / 7).toFixed(1);
      var top1 = (14 + (i + 1) * 272 / 7).toFixed(1);
      var bot0 = (i * 300 / 7).toFixed(1);
      var bot1 = ((i + 1) * 300 / 7).toFixed(1);
      var fill = i % 2 ? "#FBF8EF" : "#BE5B40";
      s += '<path d="M' + top0 + ' 2H' + top1 + 'L' + bot1 + ' 36v6a21.4 14 0 0 1-42.8 0v-6z" fill="' + fill + '"/>';
    }
    s += '<path d="M0 36h300" stroke="#8A3C28" stroke-opacity=".28" stroke-width="1.500"/>' +
      '<rect x="12" y="0" width="276" height="5" rx="2.500" fill="#8A3C28"/></g>';
    return s;
  }

  function art() {
    return '<svg class="' + C + '__art" viewBox="0 0 300 306" width="300" height="306" aria-hidden="true">' +
      '<rect x="2" y="294" width="296" height="12" rx="3" fill="#B9AE93"/>' +
      '<rect x="8" y="16" width="284" height="280" rx="4" fill="#EDE4CF"/>' +
      '<path d="M8 276h284v20H8z" fill="#DDD2B8"/>' +
      /* window frame and the box the shutter rolls into */
      '<rect x="16" y="62" width="268" height="166" rx="5" fill="#6F8870"/>' +
      '<rect x="12" y="56" width="276" height="14" rx="4" fill="#8E8A80"/><rect x="12" y="56" width="276" height="5" rx="2.500" fill="#A39F95"/>' +
      /* counter */
      '<rect x="10" y="226" width="280" height="12" rx="3" fill="#A8603F"/><rect x="10" y="234" width="280" height="4" rx="2" fill="#8A4A2E"/>' +
      awning() +
      '</svg>';
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  window.HeroCards.register("storefront", {
    width: 300,
    height: 306,
    anchor: { x: 8, y: 150 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = art();
      var pane = el("div", C + "__window");
      var text = el("div", C + "__text");
      text.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      text.appendChild(el("h3", C + "__name", item.name));
      text.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        text.appendChild(list);
      }
      pane.appendChild(text);
      var shutter = el("div", C + "__shutter");
      shutter.setAttribute("aria-hidden", "true");
      pane.appendChild(shutter);
      card.appendChild(pane);
      if (item.target && item.target.href) {
        var bubble = el("div", C + "__bubble");
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(el("span", C + "__arrow", "→"));
        link.lastChild.setAttribute("aria-hidden", "true");
        bubble.appendChild(link);
        card.appendChild(bubble);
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
  });
})();
