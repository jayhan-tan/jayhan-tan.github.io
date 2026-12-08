/* nextjs: a file tree rises from behind a browser window; each page file lights up and becomes a tab, and the last one opens as the page holding the words. */
(function () {
  var C = "hc-nextjs";

  var LOGO =
    '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="11" fill="#141413" stroke="#EDEAE2" stroke-width="1.200"/>' +
    '<path d="M8.200 16.500v-9l8.600 11M15.800 7.500v6" fill="none" stroke="#FBF8EF" stroke-width="1.500"/></svg>';

  var FILES = [["├ ", "page.tsx", "/"], ["├ ", "about/page.tsx", "/about"], ["└ ", "projects/page.tsx", "/projects"]];

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  window.HeroCards.register("nextjs", {
    width: 300,
    height: 300,
    anchor: { x: 14, y: 50 },
    mount: function (root, item) {
      var card = el("div", C + "__card");

      var tree = deco(el("div", C + "__tree"));
      var logo = el("span", C + "__logo");
      logo.innerHTML = LOGO;
      tree.appendChild(logo);
      tree.appendChild(el("span", C + "__row " + C + "__dir", "app/"));
      FILES.forEach(function (file) {
        var row = el("span", C + "__row " + C + "__file");
        row.appendChild(el("span", C + "__twig", file[0]));
        row.appendChild(el("span", null, file[1]));
        tree.appendChild(row);
      });
      card.appendChild(tree);

      var browser = el("div", C + "__browser");
      var tabs = deco(el("div", C + "__tabs"));
      FILES.forEach(function (file) { tabs.appendChild(el("span", C + "__tab", file[2])); });
      browser.appendChild(tabs);

      var page = el("div", C + "__page");
      page.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      page.appendChild(el("h3", C + "__name", item.name));
      page.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        page.appendChild(list);
      }
      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "→")));
        page.appendChild(link);
      }
      browser.appendChild(page);
      card.appendChild(browser);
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
