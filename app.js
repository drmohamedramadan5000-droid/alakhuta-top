"use strict";

const numberFormat = new Intl.NumberFormat("ar-EG");

function normalizeArabic(value) {
  return value
    .normalize("NFKD")
    .replace(/\p{Mark}|ـ/gu, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/[ىی]/g, "ي")
    .replace(/[٠-٩۰-۹]/g, digit => "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹".indexOf(digit) % 10)
    .toLowerCase();
}

const controls = document.querySelector("[data-filters]");
let resetSearch;

if (controls) {
  const input = controls.querySelector("input");
  const form = controls.querySelector("form");
  const filterButtons = Array.from(controls.querySelectorAll("[data-f]"));
  const topicButtons = Array.from(controls.querySelectorAll("[data-t]"));
  const cards = Array.from(document.querySelectorAll("#list .card"), card => ({
    element: card,
    book: card.dataset.book,
    topics: (card.dataset.t || "").split(" ").filter(Boolean),
    searchable: normalizeArabic([
      card.querySelector(".st")?.textContent || "",
      card.querySelector(".matn")?.textContent || "",
      card.querySelector(".note")?.textContent || ""
    ].join(" "))
  }));
  const status = controls.querySelector(".match-count");
  const empty = document.querySelector(".empty-state");
  const params = new URLSearchParams(location.search);
  let book = filterButtons.find(button => button.dataset.f === params.get("book"))?.dataset.f || "all";
  let topic = "all";
  if (input) input.value = params.get("q") || "";

  function apply() {
    const terms = normalizeArabic(input?.value || "").trim().split(/\s+/).filter(Boolean);
    let count = 0;
    filterButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.f === book));
    });
    topicButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.t === topic));
    });
    cards.forEach(({element, book: source, topics, searchable}) => {
      const match = (book === "all" || book === source) && (topic === "all" || topics.includes(topic)) && terms.every(term => searchable.includes(term));
      element.hidden = !match;
      if (match) count += 1;
    });
    if (empty) empty.hidden = count > 0;
    if (status) status.textContent = `عدد الأحاديث المعروضة ${numberFormat.format(count)} من ${numberFormat.format(cards.length)}`;
  }

  function updateUrl() {
    if (location.protocol === "file:") return;
    const url = new URL(location.href);
    const query = input.value.trim();
    query ? url.searchParams.set("q", query) : url.searchParams.delete("q");
    book !== "all" ? url.searchParams.set("book", book) : url.searchParams.delete("book");
    history.replaceState(null, "", url);
  }

  function filter() {
    apply();
    updateUrl();
  }

  resetSearch = () => {
    input.value = "";
    book = "all";
    topic = "all";
    filter();
  };

  input.addEventListener("input", filter);
  form.addEventListener("submit", event => {
    event.preventDefault();
    filter();
  });
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      book = button.dataset.f;
      filter();
    });
  });
  topicButtons.forEach(button => {
    button.addEventListener("click", () => {
      topic = button.dataset.t;
      filter();
    });
  });
  apply();
  controls.hidden = false;
}

function showLinkedEntry() {
  const id = location.hash.slice(1);
  if (!/^[hc]\d+$/.test(id)) return;
  const entry = document.getElementById(id);
  if (!(entry instanceof HTMLDetailsElement)) return;
  if (entry.hidden) resetSearch?.();
  entry.open = true;
  requestAnimationFrame(() => entry.scrollIntoView({block: "start"}));
}

showLinkedEntry();
window.addEventListener("hashchange", showLinkedEntry);

/* تسجيل عامل الخدمة للتسريع والقراءة دون انقطاع (موقع ويب فقط — بدون شريط تثبيت تطبيق) */
if ("serviceWorker" in navigator && location.hostname === "alakhuta.top") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}


/* نسخ نص الحديث من زر النسخ في بطاقات الأحاديث */
document.addEventListener("click", event => {
  const btn = event.target.closest(".hd-cp");
  if (!btn) return;
  const txt = btn.getAttribute("data-copy") || "";
  const done = () => {
    btn.textContent = "تم النسخ ✓";
    setTimeout(() => { btn.textContent = "نسخ الحديث"; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done, () => {});
  } else {
    const ta = document.createElement("textarea");
    ta.value = txt;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
});

/* تشغيل المقطع داخل الصفحة عند الضغط على الغلاف */
document.addEventListener("click", event => {
  const link = event.target.closest(".video-link");
  if (!link) return;
  const id = (link.href.match(/(?:shorts\/|watch\?v=)([A-Za-z0-9_-]{6,})/) || [])[1];
  if (!id) return;
  event.preventDefault();
  const visual = link.querySelector(".video-visual");
  if (!visual || visual.querySelector("iframe")) return;
  const frame = document.createElement("iframe");
  frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
  frame.title = link.getAttribute("aria-label") || "مقطع من قناة على خطى الحبيب المصطفى";
  frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  frame.allowFullscreen = true;
  frame.loading = "lazy";
  visual.append(frame);
});

/* عدّاد الزوار: وحدة واحدة محروسة من التكرار */
if (!window.__khutaVisitorCounter) {
  const vc = document.createElement("script");
  vc.src = "/visitor-counter.js?v=5"; vc.defer = true; document.head.append(vc);
}
