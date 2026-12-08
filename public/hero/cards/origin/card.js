/* origin: an editor window with hello.c open; the printf line types itself, the program runs, and the words sit below the output. */
(function () {
  var C = "hc-origin";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function line(parts, cls) {
    var row = el("span", C + "__line" + (cls ? " " + cls : ""));
    parts.forEach(function (part) { row.appendChild(el("span", part[0] ? C + "__" + part[0] : null, part[1])); });
    return row;
  }

  function code() {
    var box = el("div", C + "__code");
    box.setAttribute("aria-hidden", "true");
    box.appendChild(line([["kw", "int"], [null, " main("], ["kw", "void"], [null, ")"]]));
    box.appendChild(line([[null, "{"]]));
    var typed = line([["fn", "printf"], [null, "("], ["str", "\"hello, world\\n\""], [null, ");"]], C + "__typed");
    var row = el("span", C + "__line");
    row.appendChild(el("span", null, "    "));
    row.appendChild(typed);
    box.appendChild(row);
    box.appendChild(line([[null, "}"]]));
    box.appendChild(line([["prompt", "$ "], [null, "./hello"]], C + "__run"));
    var out = line([["out", "hello, world"]], C + "__output");
    out.appendChild(el("span", C + "__cursor"));
    box.appendChild(out);
    return box;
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
      link.appendChild(el("span", C + "__arrow", "→"));
      link.lastChild.setAttribute("aria-hidden", "true");
      box.appendChild(link);
    }
    return box;
  }

  window.HeroCards.register("origin", {
    width: 344,
    height: 330,
    anchor: { x: 0, y: 176 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      var tab = el("div", C + "__tab", "hello.c");
      tab.setAttribute("aria-hidden", "true");
      card.appendChild(tab);
      var win = el("div", C + "__window");
      var bar = el("div", C + "__bar");
      bar.setAttribute("aria-hidden", "true");
      bar.appendChild(el("i"));
      bar.appendChild(el("i"));
      bar.appendChild(el("i"));
      win.appendChild(bar);
      win.appendChild(code());
      win.appendChild(textBlock(item));
      card.appendChild(win);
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
