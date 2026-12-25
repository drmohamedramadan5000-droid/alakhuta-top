(function () {
  var box = document.getElementById('saSearch');
  var out = document.getElementById('saCount');
  if (!box) return;
  function norm(s) {
    return (s || '')
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/[^\u0621-\u064A0-9a-zA-Z]/g, '');
  }
  var cards = [].slice.call(document.querySelectorAll('article.sit'));
  var data = cards.map(function (c) {
    return { el: c, hay: norm(c.textContent), chap: c.closest('details.sa-chapter') };
  });
  var chapters = [].slice.call(document.querySelectorAll('details.sa-chapter'));
  function apply() {
    var q = norm(box.value.trim());
    var shown = 0;
    data.forEach(function (d) {
      var hit = !q || d.hay.indexOf(q) >= 0;
      if (hit) { d.el.removeAttribute('hidden'); shown++; } else { d.el.setAttribute('hidden', ''); }
    });
    chapters.forEach(function (ch) {
      if (ch.querySelector('article.sit:not([hidden])')) { ch.removeAttribute('hidden'); ch.open = true; } else { ch.setAttribute('hidden', ''); ch.open = false; }
    });
    if (out) { out.textContent = q ? (shown + ' نتيجة') : ''; }
  }
  box.addEventListener('input', apply);
  box.addEventListener('search', apply);
})();
