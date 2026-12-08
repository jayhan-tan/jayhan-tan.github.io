/* typescript: an editor catches a wrong type. A red squiggle draws under the value, the compiler's message pops up, then the value is fixed and the error sticker turns green. */
(function () {
  var C = "hc-typescript";

  var LOGO =
    '<svg viewBox="0 0 16 16" width="16" height="16"><rect width="16" height="16" rx="2.500" fill="#3178C6"/>' +
    '<path d="M4.400 8h4.400M6.600 8v5.200M13.700 8.700c-.6-.9-2.900-1.100-2.900.4 0 1.500 3 .8 3 2.500 0 1.500-2.600 1.400-3.300.3" fill="none" stroke="#FFFFFF" stroke-width="1.300"/></svg>';

  var SQUIGGLE = '<svg viewBox="0 0 16 4" width="16" height="4" preserveAspectRatio="none"><path d="M0 3l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2" fill="none" stroke="#C8402D" stroke-width="1.200"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  function line(number, parts) {
    var row = el("span", C + "__line");
    row.appendChild(el("span", C + "__no", String(number)));
    parts.forEach(function (part) {
      row.appendChild(typeof part[1] === "string" ? el("span", part[0] ? C + "__" + part[0] : null, part[1]) : part[1]);
    });
    return row;
  }

  function value() {
    var box = el("span", C + "__value");
    box.appendChild(el("span", C + "__bad", "42"));
    box.appendChild(el("span", C + "__good", "\"ok\""));
    var wave = el("span", C + "__squiggle");
    wave.innerHTML = SQUIGGLE;
    box.appendChild(wave);
    return box;
  }

  function editor() {
    var box = deco(el("div", C + "__editor"));
    var bar = el("div", C + "__bar");
    var logo = el("span", C + "__logo");
    logo.innerHTML = LOGO;
    bar.appendChild(logo);
    bar.appendChild(el("span", null, "project.ts"));
    box.appendChild(bar);
    var code = el("div", C + "__code");
    code.appendChild(line(1, [["kw", "type"], ["ty", " Project"], [null, " = { name: "], ["ty", "string"], [null, " }"]]));
    code.appendChild(line(2, [["kw", "const"], [null, " p: "], ["ty", "Project"], [null, " = { name: "], [null, value()], [null, " }"]]));
    code.appendChild(line(3, []));
    code.appendChild(line(4, [[null, "console.log(p.name.toUpperCase())"]]));
    var tip = el("div", C + "__tip");
    tip.appendChild(el("span", null, "Type 'number' is not assignable\nto type 'string'."));
    tip.appendChild(el("span", C + "__code-no", " ts(2322)"));
    code.appendChild(tip);
    box.appendChild(code);
    return box;
  }

  window.HeroCards.register("typescript", {
    width: 300,
    height: 318,
    anchor: { x: 0, y: 78 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.appendChild(editor());
      var sticker = deco(el("div", C + "__sticker"));
      sticker.appendChild(el("span", C + "__err", "✕ 1 error"));
      sticker.appendChild(el("span", C + "__fine", "✓ 0 errors"));
      card.appendChild(sticker);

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
