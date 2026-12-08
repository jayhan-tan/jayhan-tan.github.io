/* telegram-bot-api: a chat with a bot. A command is sent and read, the bot's reply bubble arrives holding the sentence and points, and the link is its inline keyboard button. */
(function () {
  var C = "hc-telegram-bot-api";

  var PLANE =
    '<svg viewBox="0 0 24 24" width="32" height="32"><circle cx="12" cy="12" r="11" fill="#FFFFFF"/><path fill="#26A5E4" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>';

  var TICKS = '<svg viewBox="0 0 18 10" width="18" height="10"><path d="M1 5.500l3 3 6-7" fill="none" stroke="#2F7D4E" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/><path class="' + C + '__read" d="M8.500 8l.5.500 6-7" fill="none" stroke="#2F7D4E" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function deco(node) { node.setAttribute("aria-hidden", "true"); return node; }

  window.HeroCards.register("telegram-bot-api", {
    width: 300,
    height: 314,
    anchor: { x: 2, y: 24 },
    mount: function (root, item) {
      var card = el("div", C + "__card");

      var head = el("div", C + "__head");
      var avatar = deco(el("span", C + "__avatar"));
      avatar.innerHTML = PLANE;
      head.appendChild(avatar);
      var title = el("div", C + "__title");
      title.appendChild(el("p", C + "__kind", item.kindLabel || item.kind));
      title.appendChild(el("h3", C + "__name", item.name));
      head.appendChild(title);
      card.appendChild(head);

      var sent = deco(el("div", C + "__sent"));
      sent.appendChild(el("span", null, "/start"));
      var ticks = el("span", C + "__ticks");
      ticks.innerHTML = TICKS;
      sent.appendChild(ticks);
      card.appendChild(sent);

      var reply = el("div", C + "__reply");
      reply.appendChild(el("p", C + "__sentence", item.sentence));
      if (item.points && item.points.length) {
        var list = el("ul", C + "__points");
        item.points.forEach(function (point) { list.appendChild(el("li", null, point)); });
        reply.appendChild(list);
      }
      card.appendChild(reply);

      if (item.target && item.target.href) {
        var link = el("a", C + "__link", item.target.label || "Open");
        link.href = item.target.href;
        link.appendChild(deco(el("span", null, "↗")));
        card.appendChild(link);
      }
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
