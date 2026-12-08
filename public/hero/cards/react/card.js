/* react: the card is its own component tree. Each nested box mounts outside-in with a render highlight, then only the Projects branch re-renders. */
(function () {
  var C = "hc-react";

  var ATOM =
    '<svg viewBox="-14 -14 28 28" width="28" height="28"><g fill="none" stroke="#149ECA" stroke-width="1.300">' +
    '<ellipse rx="12" ry="4.600"/><ellipse rx="12" ry="4.600" transform="rotate(60)"/><ellipse rx="12" ry="4.600" transform="rotate(120)"/></g><circle r="2.300" fill="#149ECA"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  function box(name, tag) {
    var node = el("div", C + "__box " + C + "__box--" + name);
    node.appendChild(deco(el("span", C + "__tag", tag)));
    return node;
  }

  window.HeroCards.register("react", {
    width: 300,
    height: 302,
    anchor: { x: 0, y: 120 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var atom = deco(el("div", C + "__atom"));
      atom.innerHTML = ATOM;
      card.appendChild(atom);

      var tree = box("card", "<Card>");
      var title = box("title", "<Title>");
      title.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      title.appendChild(el("h3", C + "__name", item.name));
      tree.appendChild(title);
      var fact = box("fact", "<Fact>");
      fact.appendChild(el("p", C + "__sentence", item.sentence));
      tree.appendChild(fact);
      if (item.points && item.points.length) {
        var projects = box("projects", "<Projects count={" + item.points.length + "}>");
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        projects.appendChild(list);
        tree.appendChild(projects);
      }
      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        tree.appendChild(link);
      }
      card.appendChild(tree);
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
