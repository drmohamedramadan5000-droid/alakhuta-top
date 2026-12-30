"use strict";
/* عدّاد حقيقي من قاعدة بيانات الموقع (D1): يحسب الزوار الفريدين فقط بلا تكرار، وبلا روبوتات، وبلا زيارات صاحب الموقع. */
(() => {
  if (window.__khutaVisitorCounter) return;
  window.__khutaVisitorCounter = true;
  const host = location.hostname;
  const isProd = host === "alakhuta.top" || host === "www.alakhuta.top" || host.endsWith(".pages.dev");
  const isLocal = host === "localhost" || host === "127.0.0.1";
  if (!isProd && !isLocal) return;

  // Allow owner quick URL flag: ?owner_ignore=1 or ?owner=1
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get("owner_ignore") === "1" || sp.get("owner") === "1") {
      localStorage.setItem("khuta_owner_ignore", "1");
      fetch("/api/owner-ignore", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ignore: true }), credentials: "same-origin" }).catch(() => {});
    } else if (sp.get("owner_ignore") === "0" || sp.get("owner") === "0") {
      localStorage.removeItem("khuta_owner_ignore");
      fetch("/api/owner-ignore", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ignore: false }), credentials: "same-origin" }).catch(() => {});
    }
  } catch (e) {}

  const isOwner = (() => {
    try { return localStorage.getItem("khuta_owner_ignore") === "1"; } catch (e) { return false; }
  })();

  // Record a unique visit at most once per calendar day per browser (and never for owner)
  const today = new Date().toISOString().slice(0, 10);
  if (!isOwner && !document.querySelector('meta[name="robots"][content*="noindex"]')) {
    let lastDay = "";
    try { lastDay = localStorage.getItem("khuta_vis_day") || ""; } catch (e) {}
    let hitDisabled = false;
    try { hitDisabled = sessionStorage.getItem("khuta_hit_disabled") === "1"; } catch (e) {}
    if (lastDay !== today && !hitDisabled) {
      fetch("/api/visitors/hit", { method: "POST", credentials: "same-origin", keepalive: true })
        .then(r => {
          if (r.status === 404 || r.status === 405) {
            try { sessionStorage.setItem("khuta_hit_disabled", "1"); } catch (e) {}
            return null;
          }
          return r.ok ? r.json() : null;
        })
        .then(d => { if (d && d.ok) { try { localStorage.setItem("khuta_vis_day", today); } catch (e) {} } })
        .catch(() => {});
    }
  }

  const fmt = n => new Intl.NumberFormat("ar-EG").format(Number(n || 0));
  const mountFooterStats = d => {
    if (!d || typeof d.unique_visitors !== "number") return;
    const footer = document.querySelector("footer.kh-v3-foot, footer.kfeet, #foot, footer");
    if (!footer) return;
    let box = document.querySelector("[data-visitor-counter]");
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("data-visitor-counter", "1");
      box.style.cssText = "width:100%;text-align:center;font-size:.84rem;color:#55665e;padding:.55rem 0 0;border-top:1px dashed rgba(13,80,66,.16);margin-top:.55rem";
      footer.appendChild(box);
    }
    const MIN_PUBLIC = 100;
    if (d.unique_visitors >= MIN_PUBLIC || isOwner) {
      box.innerHTML =
        '<span>الزوار الحقيقيون: <strong style="color:#0d5042">' + fmt(d.unique_visitors) + '</strong></span>' +
        ' · <span>المسجّلون: <strong style="color:#0d5042">' + fmt(d.registered_users) + '</strong></span>' +
        ' · <span>طلاب الأكاديمية: <strong style="color:#0d5042">' + fmt(d.course_enrollees) + '</strong></span>' +
        (isOwner ? ' · <a href="/stats" style="color:#8f5e16;font-weight:700;text-decoration:underline">لوحة الإحصائيات</a>' : '');
    } else {
      box.innerHTML =
        '<span>موسوعة إسلامية علمية مجانية موثّقة بالقرآن الكريم وصحيحي البخاري ومسلم</span>';
    }
  };

  fetch("/api/stats", { credentials: "same-origin" })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (d && !d.error) mountFooterStats(d); })
    .catch(() => {});
})();
