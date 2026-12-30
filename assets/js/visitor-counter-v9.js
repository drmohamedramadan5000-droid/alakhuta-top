"use strict";
/* عدّاد صامت للزوار الفريدين: يسجّل الزيارة اليومية في قاعدة البيانات (D1) دون عرض أي أرقام للزوار. الأرقام للمالك فقط في /stats */
(() => {
  if (window.__khutaVisitorCounter) return;
  window.__khutaVisitorCounter = true;
  const host = location.hostname;
  const isProd = host === "alakhuta.top" || host === "www.alakhuta.top" || host.endsWith(".pages.dev");
  const isLocal = host === "localhost" || host === "127.0.0.1";
  if (!isProd && !isLocal) return;

  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get("owner_ignore") === "1" || sp.get("owner") === "1") {
      localStorage.setItem("khuta_owner_ignore", "1");
      fetch("/api/owner-ignore", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ignore: true }),
        credentials: "same-origin"
      }).catch(() => {});
    } else if (sp.get("owner_ignore") === "0" || sp.get("owner") === "0") {
      localStorage.removeItem("khuta_owner_ignore");
      fetch("/api/owner-ignore", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ignore: false }),
        credentials: "same-origin"
      }).catch(() => {});
    }
  } catch (e) {}

  const isOwner = (() => {
    try { return localStorage.getItem("khuta_owner_ignore") === "1"; } catch (e) { return false; }
  })();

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
        .then(d => {
          if (d && d.ok) {
            try { localStorage.setItem("khuta_vis_day", today); } catch (e) {}
          }
        })
        .catch(() => {});
    }
  }

  // لا نعرض أي عدّادات زوار أو مسجلين للزوار العاديين؛ فقط رابط صغير للوحة الإحصائيات للمالك.
  if (isOwner) {
    const mountOwnerLink = () => {
      const footer = document.querySelector("footer.kh-v3-foot, footer.kfeet, #foot, footer");
      if (!footer || document.querySelector("[data-owner-stats-link]")) return;
      const box = document.createElement("div");
      box.setAttribute("data-owner-stats-link", "1");
      box.style.cssText = "width:100%;text-align:center;font-size:.8rem;padding:.5rem 0 0;border-top:1px dashed rgba(13,80,66,.16);margin-top:.55rem";
      const a = document.createElement("a");
      a.href = "/stats";
      a.style.cssText = "color:#8f5e16;font-weight:700;text-decoration:underline";
      a.textContent = "لوحة الإحصائيات (للمالك)";
      box.appendChild(a);
      footer.appendChild(box);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountOwnerLink);
    } else {
      mountOwnerLink();
    }
  }
})();
