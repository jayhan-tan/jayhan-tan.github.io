/* smu-bia: a small server rack; the units slide in one by one, their lamps come on and a patch cable links the two things he built and runs. */
(function () {
  var C = "hc-smu-bia";
  var HERE = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");

  var CABINET =
    '<svg class="' + C + '__cabinet" viewBox="0 0 300 330" width="300" height="330" aria-hidden="true">' +
    '<rect x="26" y="316" width="34" height="14" rx="4" fill="#55524A"/><rect x="240" y="316" width="34" height="14" rx="4" fill="#55524A"/>' +
    '<rect x="0" y="0" width="300" height="322" rx="12" fill="#1F1D1B"/>' +
    '<rect x="0" y="0" width="300" height="318" rx="12" fill="#2F2C29"/>' +
    '<rect x="8" y="8" width="284" height="302" rx="6" fill="#171614"/>' +
    '</svg>';

  var CABLE =
    '<svg class="' + C + '__cable" viewBox="0 0 40 80" width="40" height="80" aria-hidden="true">' +
    '<rect x="4" y="5" width="12" height="10" rx="2" fill="#2A2826"/><rect x="4" y="63" width="12" height="10" rx="2" fill="#2A2826"/>' +
    '<path class="' + C + '__wire" pathLength="1" d="M12 10c28 2 28 56 0 58" fill="none" stroke="#BE5B40" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="' + C + '__plug" fill="#8A3C28"><rect x="7" y="7" width="8" height="6" rx="1.500"/><rect x="7" y="65" width="8" height="6" rx="1.500"/></g>' +
    '</svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function unit(tag, mod, order) {
    var node = el(tag, C + "__unit " + C + "__unit--" + mod);
    node.style.setProperty("--i", order);
    return node;
  }

  window.HeroCards.register("smu-bia", {
    width: 300,
    height: 330,
    anchor: { x: 2, y: 70 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.innerHTML = CABINET;
      var rack = el("div", C + "__rack");
      var order = 0;

      var head = unit("div", "head", order++);
      var plate = el("span", C + "__plate");
      var logo = el("img", C + "__logo");
      logo.src = HERE + "smu-bia-logo.png";
      logo.alt = "";
      logo.width = 76;
      logo.height = 24;
      plate.appendChild(logo);
      head.appendChild(plate);
      head.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      head.appendChild(el("h3", C + "__name", item.name));
      head.appendChild(el("p", C + "__sentence", item.sentence));
      rack.appendChild(head);

      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) {
          var blade = unit("li", "point", order++);
          blade.appendChild(el("span", C + "__lamp"));
          blade.appendChild(el("span", C + "__point", point));
          list.appendChild(blade);
        });
        var bay = el("div", C + "__bay");
        bay.appendChild(list);
        if (item.points.length > 1) bay.insertAdjacentHTML("beforeend", CABLE);
        rack.appendChild(bay);
      }

      if (item.target && item.target.href) {
        var foot = unit("div", "link", order++);
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(el("span", C + "__arrow", "→"));
        link.lastChild.setAttribute("aria-hidden", "true");
        foot.appendChild(link);
        rack.appendChild(foot);
      }
      card.appendChild(rack);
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
