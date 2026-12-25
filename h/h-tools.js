"use strict";
(() => {
  const main = document.querySelector("main.hd");
  if (!main) return;
  const pathM = location.pathname.match(/\/h\/(bukhari|muslim)-(\d+)/);
  if (!pathM) return;
  const book = pathM[1], part = Number(pathM[2]);
  const maxPart = book === "bukhari" ? 73 : 75;
  const bookAr = book === "bukhari" ? "صحيح البخاري" : "صحيح مسلم";

  // 1. Add compact Quick Jump & Back-to-Searcher bar at top of part page
  const bar = document.createElement("div");
  bar.className = "hd-qbar";
  const backA = document.createElement("a");
  backA.href = "/h/";
  backA.className = "hd-qbtn";
  backA.style.cssText = "background:#0b493e;color:#ffffff!important;text-decoration:none";
  backA.textContent = "🔍 باحث الصحيحين وفهرس الكتب";

  const sel = document.createElement("select");
  sel.className = "hd-qsel";
  sel.setAttribute("aria-label", "انتقل إلى جزء في " + bookAr);
  for (let i = 1; i <= maxPart; i++) {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = bookAr + " — الجزء " + i + " من " + maxPart;
    if (i === part) o.selected = true;
    sel.append(o);
  }
  sel.addEventListener("change", () => { location.href = `/h/${book}-${sel.value}`; });

  const numInp = document.createElement("input");
  numInp.type = "number"; numInp.min = "1"; numInp.max = "7563";
  numInp.placeholder = "رقم الحديث...";
  numInp.className = "hd-qnum";
  const goBtn = document.createElement("button");
  goBtn.type = "button"; goBtn.className = "hd-qbtn"; goBtn.textContent = "انتقل ←";
  let smapCache = null;
  const smapReady = fetch("/h/idx/scholarly-map.json").then(r => r.ok ? r.json() : null).then(d => { smapCache = d; return d; }).catch(() => null);
  goBtn.addEventListener("click", async () => {
    const n = String(numInp.value || "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632));
    if (!n) return;
    const sm = smapCache || await smapReady;
    const mapped = sm && sm[book] && sm[book][n];
    if (mapped) {
      if (mapped[0] === part) {
        const el = document.getElementById("h-" + mapped[1]);
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      }
      location.href = `/h/${book}-${mapped[0]}#h-${mapped[1]}`;
      return;
    }
    location.href = `/h/?book=${book}&num=${encodeURIComponent(n)}`;
  });

  bar.append(backA, sel, numInp, goBtn);
  const h1 = main.querySelector("h1");
  if (h1) h1.after(bar); else main.prepend(bar);

  // 2. Add 1-click "Copy with Diacritics & Takhrij" button on every hadith article
  const articles = [...main.querySelectorAll("article.hadith")];
  articles.forEach(art => {
    const h2 = art.querySelector("h2");
    const matn = art.querySelector(".matn");
    if (!h2 || !matn) return;
    const foot = document.createElement("div");
    foot.className = "hd-actions";
    const cp = document.createElement("button");
    cp.type = "button"; cp.className = "hd-cpbtn";
    cp.textContent = "📋 نسخ بالتشكيل والتخريج";
    cp.addEventListener("click", async () => {
      const txt = `«${matn.textContent.trim()}»\n[${bookAr} — ${h2.textContent.trim()}]\nhttps://alakhuta.top${location.pathname}#${art.id}`;
      try {
        await navigator.clipboard.writeText(txt);
        cp.textContent = "تم النسخ ✓";
        setTimeout(() => { cp.textContent = "📋 نسخ بالتشكيل والتخريج"; }, 2200);
      } catch { cp.textContent = "تعذّر النسخ"; }
    });
    foot.append(cp);
    art.append(foot);
  });

  // 3. Lazy-load Reverse Knowledge Graph (Hadith -> Seerah Babs/Ghazawat/Lessons)
  fetch("/h/idx/seerah-graph.json").then(r => r.ok ? r.json() : null).then(kg => {
    if (!kg) return;
    articles.forEach(art => {
      const idNum = (art.id || "").replace(/^h-/, "");
      const links = kg[`${book}:${idNum}`];
      if (!links || !links.length) return;
      const box = document.createElement("div");
      box.className = "hd-kg";
      box.append(Object.assign(document.createElement("span"), { textContent: "ذُكر هذا الحديث في السيرة: " }));
      links.forEach(item => {
        const a = document.createElement("a");
        a.href = item.u; a.textContent = item.t;
        a.style.cssText = "background:#0b493e;color:#ffffff!important;text-decoration:none";
        box.append(a);
      });
      art.append(box);
    });
  }).catch(() => {});
})();
