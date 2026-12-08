/* api-key-bot: the bot's chat, drawn as one large speech bubble; three members join in turn and each is handed a masked key of their own. */
(function () {
  var C = "hc-api-key-bot";

  var BOT =
    '<svg class="' + C + '__bot" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">' +
    '<circle cx="18" cy="18" r="18" fill="#BE5B40"/>' +
    '<path d="M18 6v4" stroke="#FBF8EF" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="5.500" r="2" fill="#FBF8EF"/>' +
    '<rect x="8" y="10.500" width="20" height="15" rx="5" fill="#FBF8EF"/>' +
    '<circle cx="14" cy="17.500" r="2" fill="#141413"/><circle cx="22" cy="17.500" r="2" fill="#141413"/>' +
    '<path d="M14.500 21.800h7" stroke="#141413" stroke-width="1.600" stroke-linecap="round"/>' +
    '</svg>';

  /* the members who join: avatar tint and the made-up tail of their masked key */
  var MEMBERS = [["#A8BBA4", "4f2a"], ["#EBCB6B", "9c1e"], ["#E8AFA3", "b07d"]];

  function memberRow(member, i) {
    return '<li class="' + C + '__row" style="--i:' + i + '">' +
      '<svg class="' + C + '__who" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="12" fill="' + member[0] + '"/><circle cx="12" cy="9.500" r="3.800" fill="#FBF8EF"/><path d="M4.800 20a7.600 7.600 0 0 1 14.400 0 12 12 0 0 1-14.400 0z" fill="#FBF8EF"/></svg>' +
      '<svg class="' + C + '__hand" viewBox="0 0 22 12" width="22" height="12"><path d="M1 6h18M15 2l4 4-4 4" fill="none" stroke="#8E8A80" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span class="' + C + '__chip">sk-••••••' + member[1] + '</span>' +
      '<svg class="' + C + '__done" viewBox="0 0 18 18" width="18" height="18"><circle cx="9" cy="9" r="9" fill="#4E8A55"/><path class="' + C + '__tick" pathLength="1" d="M5 9.300l2.800 2.900L13 6.400" fill="none" stroke="#FBF8EF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</li>';
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  window.HeroCards.register("api-key-bot", {
    width: 300,
    height: 318,
    anchor: { x: 2, y: 150 },
    mount: function (root, item) {
      var card = el("div", C + "__card");
      card.insertAdjacentHTML("beforeend", '<svg class="' + C + '__tail" viewBox="0 0 34 26" width="34" height="26" aria-hidden="true"><path d="M0 0h34C28 12 16 22 2 26 6 18 6 8 0 0z" fill="#FBF8EF"/></svg>');
      var panel = el("div", C + "__panel");
      var head = el("div", C + "__head");
      head.insertAdjacentHTML("beforeend", BOT);
      var title = el("div", C + "__title");
      title.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      title.appendChild(el("h3", C + "__name", item.name));
      head.appendChild(title);
      panel.appendChild(head);
      var body = el("div", C + "__body");
      body.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        body.appendChild(list);
      }
      var rows = el("ul", C + "__rows");
      rows.setAttribute("aria-hidden", "true");
      rows.innerHTML = MEMBERS.map(memberRow).join("");
      body.appendChild(rows);
      panel.appendChild(body);
      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(el("span", C + "__arrow", "→"));
        link.lastChild.setAttribute("aria-hidden", "true");
        panel.appendChild(link);
      }
      card.appendChild(panel);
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
