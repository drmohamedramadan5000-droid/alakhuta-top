"use strict";
/* بحث استرجاعي آمن وتصفية فهارس السيرة والأشخاص والأماكن والأحداث — بلا توليد آلي */
(() => {
  if (window.__khSearch7Init) return;
  window.__khSearch7Init = true;

  const AR_DIGITS_MAP = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
  const toEnDigits = s => String(s || "").replace(/[٠-٩]/g, d => AR_DIGITS_MAP[d] || d);
  const arFmt = n => new Intl.NumberFormat("ar-EG-u-nu-arab").format(n);

  const normalize = s => toEnDigits(String(s || ""))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  const esc = s => String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const safeHref = u => {
    const s = String(u || "").trim();
    return (/^(\/(?!\/)|#|[a-z0-9\-_])/i.test(s) && !/^javascript:/i.test(s)) ? s : "#";
  };

  function injectStyles() {
    if (document.getElementById("s7-runtime-css")) return;
    const st = document.createElement("style");
    st.id = "s7-runtime-css";
    st.textContent = `
#s7-controls{margin:1rem 0 1.35rem;padding:1rem 1.15rem;border-radius:16px;background:#f4f8f5;border:1px solid #cfe0d7}
#s7-filter{display:flex;flex-wrap:wrap;gap:.75rem;align-items:flex-end}
#s7-filter label{display:flex;flex-direction:column;gap:.3rem;font-size:.86rem;font-weight:700;color:#0b493e;flex:1 1 170px;min-width:150px}
#s7-filter input,#s7-filter select{width:100%;box-sizing:border-box;padding:.52rem .75rem;border-radius:10px;border:1.5px solid #bdd0c6;background:#fff;color:#172e25;font:inherit;font-size:.92rem}
#s7-filter button[type="reset"]{padding:.54rem 1rem;border-radius:999px;border:1.5px solid #0b493e;background:transparent;color:#0b493e;font:inherit;font-size:.86rem;font-weight:800;cursor:pointer;white-space:nowrap}
#s7-filter button[type="reset"]:hover{background:#0b493e;color:#fff}
#s7-count{margin:.7rem 0 0;font-size:.88rem;font-weight:700;color:#3d584d}
.s7-target-hit{outline:3px solid #c98a2c;box-shadow:0 0 0 6px rgba(201,138,44,.16)!important;transition:box-shadow .3s}
#s7-search .s7-examples{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:.7rem 0;font-size:.9rem;color:#4a6157}
#s7-search .s7-examples a{padding:.22rem .7rem;border-radius:999px;background:#eef6f1;color:#0b493e;text-decoration:none;font-weight:700;border:1px solid #cce0d5}
#s7-search .s7-examples a:hover{background:#0b493e;color:#fff}
#s7-search .s7-deep{display:inline-flex;align-items:center;gap:.45rem;margin:.35rem 0 .65rem;font-size:.9rem;font-weight:600;color:#28443a;cursor:pointer}
#s7-note{margin:.35rem 0 .85rem;padding:.55rem .9rem;border-radius:12px;background:#fbf7ea;border:1px solid #ead8ae;color:#624715;font-size:.86rem;font-weight:600}
#kind-tabs{display:flex;flex-wrap:wrap;gap:.45rem;margin:.75rem 0 1rem}
.s7-tab{padding:.38rem .85rem;border-radius:999px;border:1.5px solid #c6d7ce;background:#fff;color:#0b493e;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer}
.s7-tab.active{background:#0b493e;border-color:#0b493e;color:#fff}
#search-summary{margin:.2rem 0 .85rem;font-size:.9rem;font-weight:700;color:#3d584d}
#results{display:grid;gap:.8rem}
.s7-direct{padding:1rem 1.2rem;border-radius:16px;background:linear-gradient(135deg,#0b493e,#145646);color:#fffefa;border:1.5px solid #c9963b;display:grid;gap:.5rem}
.s7-direct strong{color:#f7dfa3;font-size:.95rem}
.s7-direct-links{display:flex;flex-wrap:wrap;gap:.5rem}
.s7-direct-links a{display:inline-block;padding:.4rem .9rem;border-radius:999px;background:#fffefa;color:#0b493e!important;text-decoration:none;font-weight:800;font-size:.86rem}
.s7-direct-links a.alt{background:rgba(255,255,255,.16);color:#fffefa!important;border:1px solid rgba(255,255,255,.35)}
.s7-card{display:block;padding:1rem 1.15rem;border-radius:15px;background:#fffefa;border:1px solid #d6e2db;text-decoration:none;color:#172e25;transition:border-color .15s,transform .12s}
.s7-card:hover{border-color:#0b493e;transform:translateY(-1px)}
.s7-card-head{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin-bottom:.3rem}
.s7-kind{font-size:.75rem;font-weight:800;padding:.14rem .58rem;border-radius:999px;background:#e5f3eb;color:#0b493e}
.s7-card h2{margin:0;font-size:1.08rem;color:#0b493e;line-height:1.5}
.s7-card p{margin:.3rem 0 0;font-size:.9rem;color:#3f554c;line-height:1.7}
.s7-card mark{background:#f8e6b4;color:#2b2009;padding:0 .12rem;border-radius:4px}
#s7-next{display:inline-flex;align-items:center;justify-content:center;margin:1.25rem auto 0;padding:.58rem 1.4rem;border-radius:999px;border:0;background:#0b493e;color:#fff;font:inherit;font-weight:800;cursor:pointer}
html[data-theme="dark"] #s7-controls{background:#132520;border-color:#26453c}
html[data-theme="dark"] #s7-filter label{color:#8be4c5}
html[data-theme="dark"] #s7-filter input,html[data-theme="dark"] #s7-filter select{background:#0e1d19;border-color:#2b4f44;color:#e8f3ee}
html[data-theme="dark"] #s7-filter button[type="reset"]{border-color:#5ec4a4;color:#8be4c5}
html[data-theme="dark"] #s7-count,html[data-theme="dark"] #search-summary,html[data-theme="dark"] #s7-search .s7-deep{color:#b9d3c7}
html[data-theme="dark"] #s7-note{background:#231e12;border-color:#634e21;color:#f3dcaa}
html[data-theme="dark"] #s7-search .s7-examples a{background:#17322a;border-color:#2a5246;color:#92e8ca}
html[data-theme="dark"] .s7-tab{background:#152c26;border-color:#294d42;color:#d6ebe2}
html[data-theme="dark"] .s7-tab.active{background:#1d765f;border-color:#2ca184;color:#fff}
html[data-theme="dark"] .s7-card{background:#132520;border-color:#26453c;color:#e8f3ee}
html[data-theme="dark"] .s7-card h2{color:#8be4c5}
html[data-theme="dark"] .s7-card p{color:#bfd6cb}
html[data-theme="dark"] .s7-kind{background:#1a4135;color:#8ee8c8}
html[data-theme="dark"] .s7-card mark{background:#5d481b;color:#fff3d2}
`;
    document.head.appendChild(st);
  }

  /* -------------------------------------------------------------
     Mode 1: Index Filtering (events.html, people.html, places.html)
     ------------------------------------------------------------- */
  function initIndexFilter() {
    const controls = document.getElementById("s7-controls");
    const form = document.getElementById("s7-filter");
    const items = [...document.querySelectorAll(".s7-item")];
    if (!controls || !form || !items.length) return false;

    injectStyles();
    controls.hidden = false;

    const qInput = form.querySelector('input[name="q"]');
    const selects = [...form.querySelectorAll("select[name]")];
    const countEl = document.getElementById("s7-count");

    const indexed = items.map(el => ({
      el,
      text: normalize(el.textContent)
    }));

    function applyFilter() {
      const terms = normalize(qInput ? qInput.value : "").split(" ").filter(Boolean);
      const activeSelects = selects
        .map(s => [s.name, s.value])
        .filter(([, val]) => val !== "");

      let shown = 0;
      for (const item of indexed) {
        let ok = true;
        for (const [name, val] of activeSelects) {
          const attr = item.el.getAttribute("data-s7-" + name) || "";
          if (attr !== val) { ok = false; break; }
        }
        if (ok && terms.length) {
          for (const t of terms) {
            if (!item.text.includes(t)) { ok = false; break; }
          }
        }
        item.el.hidden = !ok;
        if (ok) shown++;
      }
      if (countEl) {
        const total = indexed.length;
        countEl.textContent = shown === 0
          ? "لا توجد نتائج مطابقة لخيارات البحث الحالية."
          : `المعروض ${arFmt(shown)} من ${arFmt(total)} عنصرًا.`;
      }
    }

    if (qInput) qInput.addEventListener("input", applyFilter);
    selects.forEach(s => s.addEventListener("change", applyFilter));
    form.addEventListener("submit", e => { e.preventDefault(); applyFilter(); });
    form.addEventListener("reset", () => { setTimeout(applyFilter, 0); });

    // Support URL hash highlight
    const highlightHash = () => {
      document.querySelectorAll(".s7-target-hit").forEach(n => n.classList.remove("s7-target-hit"));
      const id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
      if (!id) return;
      const target = document.getElementById(id);
      if (target && target.classList.contains("s7-item")) {
        target.hidden = false;
        target.classList.add("s7-target-hit");
        setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
      }
    };
    window.addEventListener("hashchange", highlightHash);
    applyFilter();
    highlightHash();
    return true;
  }

  /* -------------------------------------------------------------
     Mode 2: Global Safe Retrieval Search (search.html)
     ------------------------------------------------------------- */
  function initGlobalSearch() {
    const host = document.getElementById("s7-search");
    const form = document.getElementById("search-form");
    if (!host || !form) return false;

    injectStyles();

    const qInput = document.getElementById("q") || form.querySelector('input[type="search"]');
    const deepCb = document.getElementById("s7-more");
    const noteEl = document.getElementById("s7-note");
    const tabsEl = document.getElementById("kind-tabs");
    const summaryEl = document.getElementById("search-summary");
    const resultsEl = document.getElementById("results");
    const nextBtn = document.getElementById("s7-next");

    const KIND_LABELS = {
      all: "الكل",
      seerah: "السيرة",
      ghazwa: "الغزوات",
      hadith: "الأحاديث",
      event: "الأحداث",
      person: "الأشخاص",
      place: "الأماكن",
      shamail: "الشمائل والمعجزات",
      lesson: "الأكاديمية",
      sunan: "السنن والمواقف",
      question: "الأسئلة"
    };
    const KIND_ORDER = ["all", "seerah", "ghazwa", "hadith", "event", "person", "place", "shamail", "lesson", "sunan", "question"];

    if (noteEl) {
      noteEl.textContent = "البحث استرجاعي مباشر من صفحات الموسوعة الموثّقة فقط (بلا توليد آلي).";
    }

    let indexData = null;
    let scholarlyMap = null;
    let reviewedSet = new Set();
    let loadingPromise = null;
    let curKind = "all";
    let curHits = [];
    let curLimit = 24;

    function loadData() {
      if (loadingPromise) return loadingPromise;
      loadingPromise = Promise.all([
        fetch("/search-index.json").then(r => r.ok ? r.json() : { items: [] }).catch(() => ({ items: [] })),
        fetch("/h/idx/scholarly-map.json").then(r => r.ok ? r.json() : null).catch(() => null)
      ]).then(([idx, smap]) => {
        const raw = Array.isArray(idx) ? idx : (idx.items || []);
        indexData = raw.map(it => ({
          ...it,
          nt: normalize(it.t),
          nd: normalize(it.d),
          nx: normalize(it.x)
        }));
        reviewedSet = new Set(indexData.map(it => it.u));
        scholarlyMap = smap;
      });
      return loadingPromise;
    }

    function detectHadithQuery(rawQ) {
      const q = normalize(rawQ);
      if (!q) return [];
      const matches = [];
      let m = q.match(/^(?:صحيح\s+)?(?:ال)?(بخاري|مسلم)\s*(?:حديث|رقم|برقم)?\s*(\d{1,4})$/);
      if (m) {
        const book = m[1] === "بخاري" ? "bukhari" : "muslim";
        matches.push({ book, num: String(parseInt(m[2], 10)) });
        return matches;
      }
      m = q.match(/^(\d{1,4})\s*(?:في\s+)?(?:صحيح\s+)?(?:ال)?(بخاري|مسلم)$/);
      if (m) {
        const book = m[2] === "بخاري" ? "bukhari" : "muslim";
        matches.push({ book, num: String(parseInt(m[1], 10)) });
        return matches;
      }
      if (/^\d{1,4}$/.test(q)) {
        const num = String(parseInt(q, 10));
        matches.push({ book: "bukhari", num }, { book: "muslim", num });
      }
      return matches;
    }

    function buildDirectCards(rawQ) {
      if (!scholarlyMap) return [];
      const reqs = detectHadithQuery(rawQ);
      const cards = [];
      for (const req of reqs) {
        const loc = scholarlyMap[req.book] && scholarlyMap[req.book][req.num];
        const bookAr = req.book === "bukhari" ? "صحيح البخاري" : "صحيح مسلم";
        const standaloneUrl = `/hadith-${req.book}-${req.num}`;
        const hasStandalone = reviewedSet.has(standaloneUrl);
        if (!loc && !hasStandalone) continue;

        const links = [];
        if (loc) {
          links.push(`<a href="/h/${req.book}-${loc[0]}#h-${esc(loc[1])}">افتح الحديث ${arFmt(req.num)} في باحث ${bookAr} ←</a>`);
        }
        if (hasStandalone) {
          links.push(`<a class="alt" href="${standaloneUrl}">صفحة الحديث المشروح والمُراجَع</a>`);
        }
        cards.push(
          `<div class="s7-direct">` +
            `<strong>الانتقال المباشر للحديث — ${bookAr} (رقم ${arFmt(req.num)})</strong>` +
            `<div class="s7-direct-links">${links.join("")}</div>` +
          `</div>`
        );
      }
      return cards;
    }

    function highlightSnippet(text, terms) {
      const safe = esc(text || "");
      if (!terms.length || !safe) return safe;
      // Safe plain-word highlight only for terms without regex special chars
      const uniq = [...new Set(terms.filter(t => t.length >= 2))];
      let out = safe;
      for (const t of uniq.slice(0, 4)) {
        const rxSafe = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        try {
          out = out.replace(new RegExp(`(${rxSafe})`, "gi"), "<mark>$1</mark>");
        } catch {}
      }
      return out;
    }

    function renderTabs(counts) {
      if (!tabsEl) return;
      tabsEl.replaceChildren();
      for (const k of KIND_ORDER) {
        const c = k === "all" ? curHits.length : (counts[k] || 0);
        if (k !== "all" && c === 0) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "s7-tab" + (curKind === k ? " active" : "");
        btn.setAttribute("aria-pressed", String(curKind === k));
        btn.textContent = `${KIND_LABELS[k] || k} (${arFmt(c)})`;
        btn.addEventListener("click", () => {
          curKind = k;
          curLimit = 24;
          renderResults(qInput ? qInput.value : "");
        });
        tabsEl.appendChild(btn);
      }
    }

    function renderResults(rawQ) {
      if (!resultsEl) return;
      const nq = normalize(rawQ);
      const terms = nq.split(" ").filter(Boolean);
      const counts = {};
      for (const h of curHits) counts[h.it.k] = (counts[h.it.k] || 0) + 1;
      renderTabs(counts);

      const directCards = buildDirectCards(rawQ);
      const filtered = curKind === "all" ? curHits : curHits.filter(h => h.it.k === curKind);
      const slice = filtered.slice(0, curLimit);

      const html = [...directCards];
      for (const { it } of slice) {
        html.push(
          `<a class="s7-card" href="${esc(safeHref(it.u))}">` +
            `<div class="s7-card-head"><span class="s7-kind">${esc(KIND_LABELS[it.k] || it.k)}</span><h2>${highlightSnippet(it.t, terms)}</h2></div>` +
            (it.d ? `<p>${highlightSnippet(it.d, terms)}</p>` : "") +
          `</a>`
        );
      }
      resultsEl.innerHTML = html.join("");

      if (summaryEl) {
        if (!rawQ.trim()) {
          summaryEl.textContent = `جاهز للبحث في ${arFmt(indexData ? indexData.length : 0)} مادة موثّقة، أو اكتب رقم حديث في البخاري أو مسلم.`;
        } else if (!filtered.length && !directCards.length) {
          summaryEl.textContent = `لا توجد نتائج مطابقة لـ «${rawQ.trim()}». جرّب كلمات أبسط أو فعّل خيار البحث العميق.`;
        } else {
          summaryEl.textContent = `عرض ${arFmt(slice.length)} من ${arFmt(filtered.length)} نتيجة مطابقة${directCards.length ? " + انتقال مباشر للصحيحين" : ""}.`;
        }
      }
      if (nextBtn) {
        nextBtn.hidden = filtered.length <= curLimit;
      }
    }

    async function runSearch(rawQ, pushUrl) {
      const q = String(rawQ || "").trim();
      if (pushUrl) {
        const u = new URL(location.href);
        if (q) u.searchParams.set("q", q);
        else u.searchParams.delete("q");
        history.replaceState(null, "", u.pathname + u.search);
      }
      if (summaryEl && !indexData) summaryEl.textContent = "جارٍ تحميل فهرس الموسوعة…";
      await loadData();

      curKind = "all";
      curLimit = 24;
      if (!q) {
        curHits = [];
        renderResults("");
        return;
      }

      const nq = normalize(q);
      const terms = nq.split(" ").filter(Boolean);
      const useDeep = !!(deepCb && deepCb.checked);

      const hits = [];
      for (const it of indexData) {
        let score = 0;
        let allMatched = true;
        if (it.nt === nq) score += 120;
        else if (it.nt.includes(nq)) score += 60;
        else if (it.nd.includes(nq)) score += 28;
        else if (useDeep && it.nx && it.nx.includes(nq)) score += 14;

        for (const t of terms) {
          let hitT = false;
          if (it.nt.includes(t)) { score += 18; hitT = true; }
          if (it.nd.includes(t)) { score += 8; hitT = true; }
          if (useDeep && it.nx && it.nx.includes(t)) { score += 4; hitT = true; }
          if (!hitT) { allMatched = false; break; }
        }
        if (allMatched && score > 0) {
          hits.push({ it, score });
        }
      }
      hits.sort((a, b) => b.score - a.score || a.it.t.length - b.it.t.length);
      curHits = hits;
      renderResults(q);
    }

    form.addEventListener("submit", e => {
      e.preventDefault();
      runSearch(qInput ? qInput.value : "", true);
    });
    if (deepCb) {
      deepCb.addEventListener("change", () => runSearch(qInput ? qInput.value : "", false));
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        curLimit += 24;
        renderResults(qInput ? qInput.value : "");
      });
    }
    document.querySelectorAll(".s7-examples a").forEach(a => {
      a.addEventListener("click", e => {
        const href = a.getAttribute("href") || "";
        const m = href.match(/[?&]q=([^&#]+)/);
        if (m && qInput) {
          e.preventDefault();
          qInput.value = decodeURIComponent(m[1].replace(/\+/g, " "));
          runSearch(qInput.value, true);
        }
      });
    });

    const params = new URLSearchParams(location.search);
    const initQ = params.get("q") || "";
    if (qInput && initQ) qInput.value = initQ;
    runSearch(initQ, false);
    return true;
  }

  function boot() {
    if (!initGlobalSearch()) {
      initIndexFilter();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
