"use strict";
/* أدوات صفحات الأحاديث الفردية: نسخ بالتشكيل والتخريج، بطاقة مشاركة مصورة، مشاركة فورية */
(() => {
  if (window.__khHadithPageInit) return;
  window.__khHadithPageInit = true;

  function boot() {
    const bar = document.querySelector(".h-actions");
    if (!bar) return;
    const matnEl = document.querySelector(".hmatn");
    const srcEl = document.querySelector(".hsrc");
    const h1El = document.querySelector("h1");
    const stEl = bar.querySelector(".h-copy-st");

    const setStatus = msg => {
      if (!stEl) return;
      stEl.textContent = msg;
      setTimeout(() => { if (stEl.textContent === msg) stEl.textContent = ""; }, 2600);
    };

    const buildText = () => {
      const matn = (matnEl ? matnEl.textContent : "").replace(/\s+/g, " ").trim();
      const src = (srcEl ? srcEl.textContent : "").replace(/\s+/g, " ").trim();
      return `«${matn}»\n[${src}]\n${location.href}`;
    };

    const copyStr = async (txt, msg) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(txt);
          setStatus(msg);
          return;
        }
      } catch {}
      try {
        const ta = document.createElement("textarea");
        ta.value = txt;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        setStatus(msg);
      } catch {
        setStatus("تعذّر النسخ");
      }
    };

    bar.addEventListener("click", async e => {
      const btn = e.target.closest("button[data-h-act]");
      if (!btn) return;
      const act = btn.dataset.hAct;
      const title = (h1El ? h1El.textContent : document.title).replace(/\s+/g, " ").trim();
      const matn = (matnEl ? matnEl.textContent : "").replace(/\s+/g, " ").trim();
      const src = (srcEl ? srcEl.textContent : "الصحيحان · البخاري ومسلم").replace(/\s+/g, " ").trim();

      if (act === "copy-hadith") {
        await copyStr(buildText(), "نُسخ الحديث بالتشكيل والتخريج ✓");
      } else if (act === "copy-link") {
        await copyStr(location.href, "نُسخ الرابط ✓");
      } else if (act === "card") {
        if (window.KhutaShareCard && window.KhutaShareCard.renderAndShare) {
          const old = btn.textContent;
          btn.disabled = true;
          btn.textContent = "جارٍ تجهيز البطاقة…";
          try {
            const slug = (location.pathname.split("/").pop() || "hadith").replace(/\.html$/i, "");
            await window.KhutaShareCard.renderAndShare({
              badge: "مكتبة الصحيحين · البخاري ومسلم",
              title,
              body: matn,
              source: src,
              filename: slug
            });
            setStatus("تم تجهيز البطاقة ✓");
          } catch {
            setStatus("تعذّر تجهيز البطاقة");
          } finally {
            btn.disabled = false;
            btn.textContent = old;
          }
        }
      } else if (act === "wa") {
        window.open("https://wa.me/?text=" + encodeURIComponent(buildText()), "_blank", "noopener,noreferrer");
      } else if (act === "tg") {
        window.open("https://t.me/share/url?url=" + encodeURIComponent(location.href) + "&text=" + encodeURIComponent(`«${matn.slice(0, 400)}»\n[${src}]`), "_blank", "noopener,noreferrer");
      } else if (act === "print") {
        window.print();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
