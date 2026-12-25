"use strict";
/* بطاقة مشاركة مصورة (1080×1350) لواتساب وستوري وإنستغرام — بدون أي تصوير بشري */
(() => {
  if (window.__khutaShareCard) return;
  window.__khutaShareCard = true;

  function wrapText(ctx, text, maxW, maxLines) {
    const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (maxLines && lines.length >= maxLines) break;
      } else {
        cur = test;
      }
    }
    if (cur && (!maxLines || lines.length < maxLines)) lines.push(cur);
    if (maxLines && lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 4) {
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S+$/, "") + "…";
    }
    return lines;
  }

  async function renderAndShare({ badge, title, body, source, filename }) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch(e) {}
    }
    const cv = document.createElement("canvas");
    const W = 1080, H = 1350;
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");

    // Background parchment + deep emerald top & bottom ribbons
    ctx.fillStyle = "#fbf7ec";
    ctx.fillRect(0, 0, W, H);

    const topGrad = ctx.createLinearGradient(0, 0, W, 250);
    topGrad.addColorStop(0, "#0b463a");
    topGrad.addColorStop(1, "#12382e");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 235);

    ctx.fillStyle = "#0b463a";
    ctx.fillRect(0, H - 125, W, 125);

    // Ornamental double gold frame (pure Islamic geometry)
    ctx.strokeStyle = "#c9963b";
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = "rgba(201,150,59,0.4)";
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    // Subtle geometric diamonds at corners
    [[52,52],[W-52,52],[52,H-52],[W-52,H-52]].forEach(([x,y]) => {
      ctx.save(); ctx.translate(x,y); ctx.rotate(Math.PI/4);
      ctx.fillStyle = "#d9a94e"; ctx.fillRect(-10,-10,20,20);
      ctx.restore();
    });

    ctx.direction = "rtl";
    ctx.textAlign = "center";

    // Header brand
    ctx.fillStyle = "#f7e0aa";
    ctx.font = '700 44px "Amiri","Noto Naskh Arabic",serif';
    ctx.fillText("على خُطى الحبيب المصطفى ﷺ", W / 2, 122);

    ctx.fillStyle = "#d8ebe3";
    ctx.font = '600 24px "IBM Plex Sans Arabic",system-ui,sans-serif';
    ctx.fillText(badge || "موسوعة السيرة النبوية والصحيحين", W / 2, 178);

    // Title
    let y = 325;
    if (title) {
      ctx.fillStyle = "#0d4a3d";
      ctx.font = '700 44px "Amiri","Noto Naskh Arabic",serif';
      const tLines = wrapText(ctx, title, W - 180, 2);
      for (const ln of tLines) {
        ctx.fillText(ln, W / 2, y);
        y += 64;
      }
      ctx.strokeStyle = "#c9963b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(W/2 - 140, y - 18); ctx.lineTo(W/2 + 140, y - 18); ctx.stroke();
      y += 42;
    }

    // Main quote/matn body with adaptive font size
    const cleanBody = String(body || "").replace(/\s+/g, " ").trim().slice(0, 520);
    const maxW = W - 190;
    const availH = (H - 275) - y;
    let fs = 40, lines = [];
    do {
      ctx.font = '600 ' + fs + 'px "Amiri","Noto Naskh Arabic",serif';
      lines = wrapText(ctx, cleanBody, maxW, 13);
      if (lines.length * fs * 1.68 > availH) fs -= 3;
      else break;
    } while (fs > 24);

    const lh = fs * 1.68;
    const blockH = lines.length * lh;
    let startY = y + Math.max(10, (availH - blockH) / 2) + fs * 0.4;
    ctx.fillStyle = "#182c24";
    for (const ln of lines) {
      ctx.fillText(ln, W / 2, startY);
      startY += lh;
    }

    // Verified Source Pill
    if (source) {
      const sText = String(source).replace(/\s+/g, " ").trim().slice(0, 88);
      ctx.font = '700 26px "IBM Plex Sans Arabic",system-ui,sans-serif';
      const pillW = Math.min(W - 160, ctx.measureText(sText).width + 64);
      ctx.fillStyle = "#eaf3ed";
      ctx.fillRect(W/2 - pillW/2, H - 228, pillW, 56);
      ctx.strokeStyle = "#0d5042"; ctx.lineWidth = 2;
      ctx.strokeRect(W/2 - pillW/2, H - 228, pillW, 56);
      ctx.fillStyle = "#0d5042";
      ctx.fillText(sText, W / 2, H - 191);
    }

    // Footer domain
    ctx.fillStyle = "#f7e0aa";
    ctx.font = '700 28px "IBM Plex Sans Arabic",system-ui,sans-serif';
    ctx.fillText("alakhuta.top  ·  موسوعة مجانية وموثّقة بالصحيحين", W / 2, H - 56);

    const blob = await new Promise(res => cv.toBlob(res, "image/png"));
    if (!blob) return;
    const fname = (filename || "alakhuta-card") + ".png";
    let file = null;
    try { file = new File([blob], fname, { type: "image/png" }); } catch(e) {}

    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: title || document.title, text: (title ? title + " — " : "") + "https://alakhuta.top" });
        return;
      } catch(e) { /* user cancelled or desktop fallback */ }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function makeBtn(payload, extraStyle) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kh-share-card-btn";
    btn.textContent = "🖼️ حفظ كبطاقة للمشاركة";
    btn.setAttribute("style",
      "display:inline-flex;align-items:center;gap:.3rem;margin-top:.55rem;padding:.42rem .85rem;" +
      "border-radius:999px;border:1px solid #c98a2c;background:#fbf5e4;color:#6e4710;" +
      "font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;" + (extraStyle || ""));
    btn.addEventListener("click", async () => {
      const old = btn.textContent;
      btn.disabled = true; btn.textContent = "جارٍ تجهيز البطاقة…";
      try { await renderAndShare(payload); btn.textContent = "تم حفظ البطاقة ✓"; }
      catch(e) { btn.textContent = "تعذّر التجهيز"; }
      finally { setTimeout(() => { btn.disabled = false; btn.textContent = old; }, 1800); }
    });
    return btn;
  }

  function attachAll() {
    // 1. Rare situations (.mq-card)
    document.querySelectorAll(".mq-card:not([data-sc-done])").forEach((card, i) => {
      card.dataset.scDone = "1";
      const title = card.querySelector("h2,h3")?.textContent?.trim() || "";
      const body = card.querySelector(".mq-hadith,blockquote,p")?.textContent?.trim() || "";
      const source = card.querySelector(".mq-src,.mq-badge")?.textContent?.trim() || "مواقف نبوية حياتية نادرة";
      card.appendChild(makeBtn({ badge: "مواقف نبوية حياتية نادرة · الصحيحان", title, body, source, filename: "mawqif-" + (i+1) }));
    });

    // 2. Sunan & Adhkar cards (article inside .sa-chapter or .sa-card)
    document.querySelectorAll(".sa-chapter article:not([data-sc-done]), .sa-card:not([data-sc-done])").forEach((card, i) => {
      card.dataset.scDone = "1";
      const title = card.querySelector("h3,h4")?.textContent?.trim() || "";
      const body = card.querySelector(".dhikr,.hadith,blockquote,p")?.textContent?.trim() || "";
      const source = card.querySelector(".source,.sa-grade")?.textContent?.trim() || "السنن والأذكار النبوية";
      card.appendChild(makeBtn({ badge: "السنن والأذكار في مواقف الحياة", title, body, source, filename: "sunnah-" + (i+1) }));
    });

    // 3. How He Treated Them cards (.cards .card)
    document.querySelectorAll("#cards .card:not([data-sc-done])").forEach((card, i) => {
      card.dataset.scDone = "1";
      const title = card.querySelector("h2")?.textContent?.trim() || "";
      const body = card.querySelector(".summary p,.note p,p")?.textContent?.trim() || "";
      const source = card.querySelector(".source-note,.category")?.textContent?.trim() || "كيف كان يعاملهم ﷺ";
      const act = card.querySelector(".actions") || card;
      act.appendChild(makeBtn({ badge: "كيف كان النبي ﷺ يعامل الناس؟", title, body, source, filename: "muamala-" + (i+1) }, "margin-inline-start:.5rem;"));
    });

    // 4. Miracles / Study pages with data-share-title or mujiza-*
    const study = document.querySelector(".study[data-share-title]:not([data-sc-done])");
    if (study) {
      study.dataset.scDone = "1";
      const title = study.dataset.shareTitle || document.querySelector("h1")?.textContent?.trim() || "";
      const source = study.dataset.shareSource || "معجزاته ﷺ ودلائل النبوة";
      const body = study.querySelector(".standfirst,.qa-answer p,blockquote")?.textContent?.trim() || "";
      const rh = study.querySelector(".readhead");
      if (rh) rh.appendChild(makeBtn({ badge: "معجزاته ﷺ ودلائل النبوة الثابتة", title, body, source, filename: "mujiza-card" }));
    }

    // 5. Worker Hadith pages (/h/bukhari/... or /h/muslim/...)
    const hBox = document.querySelector(".h-matn:not([data-sc-done]), main blockquote.matn:not([data-sc-done])");
    if (hBox) {
      hBox.dataset.scDone = "1";
      const title = document.querySelector("h1")?.textContent?.trim() || "حديث شريف";
      const body = hBox.textContent.trim();
      const source = document.querySelector(".h-ref,.eyebrow")?.textContent?.trim() || "الصحيحان · البخاري ومسلم";
      hBox.after(makeBtn({ badge: "مكتبة الصحيحين — البخاري ومسلم", title, body, source, filename: "hadith-card" }));
    }

    // 6. Explicit declarative triggers [data-share-card]
    document.querySelectorAll("[data-share-card]:not([data-sc-done])").forEach(btn => {
      btn.dataset.scDone = "1";
      btn.addEventListener("click", () => renderAndShare({
        badge: btn.dataset.scBadge || "على خطى الحبيب المصطفى ﷺ",
        title: btn.dataset.scTitle || "",
        body: btn.dataset.scBody || "",
        source: btn.dataset.scSource || "",
        filename: btn.dataset.scFile || "alakhuta-daily"
      }));
    });
  }

  window.KhutaShareCard = { renderAndShare, attachAll };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attachAll);
  else attachAll();
  document.addEventListener("kh:cards-rendered", attachAll);
})();
