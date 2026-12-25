"use strict";
/* أدوات التعلّم داخل الدرس V9:
   1. دفتر فوائد وملاحظات شخصي (مع دعم كامل للوضع الليلي)
   2. بطاقة ملخص الدرس PNG بالتفاف سطور ذكي وانتظار تحميل الخط العربي
   3. معاينة نص الحديث الحقيقي داخل نافذة جانبية دون مغادرة الدرس
   4. مسار الأطفال التفاعلي: النجوم + نشاط اليوم في البيت + تكبير الخط */
(() => {
  const study = document.querySelector(".study");
  const h1 = study?.querySelector("h1");
  if (!study || !h1) return;
  const slug = (location.pathname.split("/").pop() || "").replace(/\.html$/i, "");
  if (!slug.startsWith("lesson-")) return;
  const isKids = slug.startsWith("lesson-t2-");

  if (!document.getElementById("v9-lt-css")) {
    const st = document.createElement("style");
    st.id = "v9-lt-css";
    st.textContent = `
.kh-lt-kids{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem;margin:.85rem 0;padding:.85rem 1.05rem;border-radius:14px;background:linear-gradient(135deg,#fff9e8,#f2faf6);border:1.5px solid #e0be70;color:#2e2410}
.kh-lt-kids strong{color:#0b493e}.kh-lt-kids small{color:#614b1c}
.kh-lt-btn{padding:.38rem .85rem;border-radius:999px;border:1px solid #0b493e;background:#fff;color:#0b493e;font:inherit;font-weight:800;font-size:.83rem;cursor:pointer}
.kh-lt-btn-gold{border:0;background:#b87e22;color:#fff!important}
.kh-lt-act{margin:1.3rem 0;padding:1.05rem 1.2rem;border-radius:16px;background:#fffaf0;border:1.5px solid #e5c67e;color:#3d2b0b;line-height:1.85}
.kh-lt-box{margin:1.4rem 0;padding:1.15rem 1.25rem;border-radius:16px;background:#f5faf7;border:1px solid #cfe0d7;color:#112921}
.kh-lt-box h3{margin:0;font-family:'Amiri',serif;color:#0b493e;font-size:1.25rem}
.kh-lt-ta{width:100%;box-sizing:border-box;padding:.68rem .85rem;border:1px solid #c3d5cb;border-radius:10px;font:inherit;background:#fff;color:#112921}
.kh-lt-st{display:block;margin-top:.32rem;color:#4f665c}
.kh-hd-ov{position:fixed;inset:0;z-index:1150;background:rgba(10,25,20,.62);display:flex;align-items:center;justify-content:center;padding:1rem}
.kh-hd-dlg{background:#fffefa;color:#112921;max-width:640px;width:100%;max-height:82vh;overflow-y:auto;border-radius:18px;padding:1.3rem 1.45rem;box-shadow:0 20px 50px rgba(0,0,0,.32);direction:rtl}
.kh-hd-hdr{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.7rem;border-bottom:1px solid #dce6e0;padding-bottom:.55rem}
.kh-hd-hdr strong{color:#0b493e}.kh-hd-hdr button{border:0;background:transparent;font-size:1.25rem;cursor:pointer;color:#0b493e}
.kh-hd-body{font-family:KhutaText,'Amiri',serif;font-size:1.22rem;line-height:2.05;color:#112921}
.kh-hd-full{display:inline-block;padding:.45rem 1rem;border-radius:999px;background:#0b493e;color:#fff!important;text-decoration:none;font-weight:700;font-size:.86rem}
html[data-theme="dark"] .kh-lt-kids{background:linear-gradient(135deg,#1d2b1c,#142b24);border-color:#7c6330;color:#f2e6c9}
html[data-theme="dark"] .kh-lt-kids strong{color:#8be4c5}html[data-theme="dark"] .kh-lt-kids small{color:#d8c493}
html[data-theme="dark"] .kh-lt-act{background:#231e12;border-color:#7a6029;color:#f3e5c5}
html[data-theme="dark"] .kh-lt-box{background:#132520;border-color:#27473d;color:#e7f3ed}
html[data-theme="dark"] .kh-lt-box h3{color:#8be4c5}
html[data-theme="dark"] .kh-lt-ta{background:#0e1d19;border-color:#2b4f44;color:#eef7f2}
html[data-theme="dark"] .kh-lt-st{color:#a8c5b8}
html[data-theme="dark"] .kh-lt-btn{background:#172f28;border-color:#5ebea0;color:#8be4c5}
html[data-theme="dark"] .kh-hd-dlg{background:#132520;color:#e7f3ed;border:1px solid #2b5045}
html[data-theme="dark"] .kh-hd-hdr{border-color:#27473d}
html[data-theme="dark"] .kh-hd-hdr strong,html[data-theme="dark"] .kh-hd-hdr button{color:#8be4c5}
html[data-theme="dark"] .kh-hd-body{color:#eff8f4}`;
    document.head.append(st);
  }

  // 1. Kids Interactive Banner + Home Family Activity
  if (isKids) {
    let passedKids = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (/^khuta:academy:v2:unit-t2-/.test(k)) {
          const v = JSON.parse(localStorage.getItem(k) || "null");
          if (v && v.passed) passedKids++;
        }
      }
    } catch {}
    const kb = document.createElement("div");
    kb.className = "kh-lt-kids";
    const infoD = document.createElement("div");
    const stEl = document.createElement("strong");
    stEl.textContent = "⭐ رصيد نجومك في مسار الأطفال: " + new Intl.NumberFormat("ar-EG-u-nu-arab").format(passedKids) + " نجمة";
    const smEl = document.createElement("small");
    smEl.textContent = " (كل درس تجتازه يضيف نجمة جديدة لوسامك!)";
    infoD.append(stEl, smEl);
    const bigBtn = document.createElement("button");
    bigBtn.type = "button"; bigBtn.className = "kh-lt-btn"; bigBtn.textContent = "🔍 خط كبير للأطفال";
    let big = false;
    bigBtn.onclick = () => {
      big = !big;
      document.documentElement.style.setProperty("--read-size", big ? "26px" : "21px");
      bigBtn.textContent = big ? "✓ الخط الكبير مفعّل" : "🔍 خط كبير للأطفال";
    };
    kb.append(infoD, bigBtn);
    const rh = study.querySelector(".readhead");
    if (rh) rh.after(kb);

    const quizSec = study.querySelector("section.quiz, form[data-grade]");
    const actCard = document.createElement("aside");
    actCard.className = "kh-lt-act";
    actCard.innerHTML = `<strong style="display:block;font-size:1.05rem;margin-bottom:.3rem">🏡 نشاط اليوم في البيت (مع الوالدين)</strong>
      <p style="margin:0">بعد قراءة الدرس، احكِ لوالديك أو إخوتك في دقيقتين أجمل موقف تعلمته اليوم عن النبي ﷺ، واتفقوا على خلق عملي واحد من الدرس تطبقونه معًا هذا الأسبوع!</p>`;
    if (quizSec) quizSec.before(actCard); else study.append(actCard);
  }

  // 2. Personal Lesson Notes + Wrapped PNG Summary Card
  const noteKey = "khuta:note:" + slug;
  const box = document.createElement("section");
  box.className = "kh-lt-box";
  box.innerHTML = `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.6rem">
    <h3>📝 دفتر فوائدك وملاحظاتك في هذا الدرس</h3>
    <div style="display:flex;gap:.45rem;flex-wrap:wrap">
      <button type="button" id="kh-sum-card" class="kh-lt-btn kh-lt-btn-gold">🖼 بطاقة ملخص الدرس (PNG)</button>
      <button type="button" id="kh-note-copy" class="kh-lt-btn">📋 نسخ فوائدي</button>
    </div>
  </div>
  <textarea id="kh-note-ta" class="kh-lt-ta" rows="3" placeholder="سجّل هنا أهم فائدة أو سؤال أو تطبيق عملي استوقفتك في هذا الدرس (تُحفظ تلقائيًا)..."></textarea>
  <small id="kh-note-st" class="kh-lt-st"></small>`;
  study.append(box);

  const ta = box.querySelector("#kh-note-ta");
  const st = box.querySelector("#kh-note-st");
  try { ta.value = localStorage.getItem(noteKey) || ""; } catch {}
  ta.addEventListener("input", () => {
    try { localStorage.setItem(noteKey, ta.value); st.textContent = "تم الحفظ تلقائيًا ✓"; } catch {}
  });
  box.querySelector("#kh-note-copy").addEventListener("click", async () => {
    const txt = `فوائدي من درس: ${h1.textContent.trim()}\n${ta.value.trim() || "(لا توجد ملاحظات بعد)"}\nhttps://alakhuta.top${location.pathname}`;
    try { await navigator.clipboard.writeText(txt); st.textContent = "تم نسخ ملاحظاتك ✓"; } catch {}
  });

  function wrapLines(ctx, text, maxW, maxLines) {
    const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const out = []; let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > maxW && cur) {
        out.push(cur); cur = w;
        if (maxLines && out.length >= maxLines) break;
      } else cur = test;
    }
    if (cur && (!maxLines || out.length < maxLines)) out.push(cur);
    return out;
  }

  box.querySelector("#kh-sum-card").addEventListener("click", async () => {
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch {} }
    const objs = [...study.querySelectorAll("ol li")].slice(0, 3).map((li, i) => `${i + 1}. ${li.textContent.trim().slice(0, 120)}`);
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1080;
    const ctx = cv.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, "#0b493e"); g.addColorStop(1, "#185b4d");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = "#deb15a"; ctx.lineWidth = 8; ctx.strokeRect(42, 42, 996, 996);
    ctx.direction = "rtl"; ctx.textAlign = "center";
    ctx.fillStyle = "#f4d186"; ctx.font = "bold 32px Amiri, serif";
    ctx.fillText("بطاقة ملخص الدرس · أكاديمية السيرة النبوية", 540, 125);
    ctx.fillStyle = "#fffefa"; ctx.font = "bold 46px Amiri, serif";
    const titleLines = wrapLines(ctx, h1.textContent.trim(), 880, 2);
    titleLines.forEach((ln, idx) => ctx.fillText(ln, 540, 215 + idx * 62));

    ctx.textAlign = "right"; ctx.font = "600 30px Amiri, serif"; ctx.fillStyle = "#e6f4ee";
    let y = 355;
    const items = objs.length ? objs : ["خلاصة موثّقة من القرآن الكريم والصحيحين."];
    for (const item of items) {
      const wls = wrapLines(ctx, item, 880, 2);
      for (const ln of wls) { ctx.fillText(ln, 960, y); y += 50; }
      y += 22;
    }
    if (ta.value.trim()) {
      ctx.fillStyle = "#f4d186"; ctx.font = "bold 28px Amiri, serif";
      const nls = wrapLines(ctx, "فائدتي: " + ta.value.trim(), 880, 2);
      nls.forEach((ln, idx) => ctx.fillText(ln, 960, Math.min(815, y + 25) + idx * 46));
    }
    ctx.textAlign = "center"; ctx.fillStyle = "#f4d186"; ctx.font = "bold 28px sans-serif";
    ctx.fillText("alakhuta.top/academy", 540, 968);
    const a = document.createElement("a"); a.download = slug + "-summary.png"; a.href = cv.toDataURL("image/png"); a.click();
  });

  // 3. In-Lesson Hadith Quick Preview Drawer (supports BOTH local /hadith-* AND sunnah.com/bukhari|muslim links!)
  const hadithLinks = [...study.querySelectorAll('a[data-hadith-ref], a[href*="hadith-bukhari-"], a[href*="hadith-muslim-"], a[href*="sunnah.com/bukhari:"], a[href*="sunnah.com/muslim:"]')];
  if (hadithLinks.length) {
    let drawer = null, smapP = null;
    const getSmap = () => smapP || (smapP = fetch("/h/idx/scholarly-map.json").then(r => r.ok ? r.json() : null).catch(() => null));
    hadithLinks.forEach(a => {
      a.title = "اضغط لمعاينة نص الحديث كاملًا هنا";
      a.addEventListener("click", async e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (!drawer) {
          drawer = document.createElement("div");
          drawer.className = "kh-hd-ov";
          drawer.innerHTML = `<div class="kh-hd-dlg" role="dialog" aria-modal="true">
            <div class="kh-hd-hdr"><strong id="kh-hd-title">معاينة الحديث الشريف</strong><button type="button" id="kh-hd-x" aria-label="إغلاق">✕</button></div>
            <div id="kh-hd-body" class="kh-hd-body">جارٍ تحميل نص الحديث وتخريجه...</div>
            <p style="margin:1rem 0 0"><a id="kh-hd-full" class="kh-hd-full" href="#">افتح صفحة الحديث في الموسوعة ←</a></p>
          </div>`;
          document.body.append(drawer);
          drawer.querySelector("#kh-hd-x").onclick = () => { drawer.style.display = "none"; };
          drawer.addEventListener("click", ev => { if (ev.target === drawer) drawer.style.display = "none"; });
        }
        const refAttr = a.dataset.hadithRef || "";
        const mExt = refAttr.match(/^(bukhari|muslim):([0-9]+)$/i) || a.href.match(/(?:sunnah\.com\/|hadith-)(bukhari|muslim)[:\-]([0-9]+)/i);
        const bk = mExt ? mExt[1].toLowerCase() : null;
        const num = mExt ? mExt[2] : null;
        drawer.style.display = "flex";
        drawer.querySelector("#kh-hd-title").textContent = a.textContent.trim() || (bk ? (bk === "bukhari" ? "صحيح البخاري " : "صحيح مسلم ") + num : "معاينة الحديث الشريف");
        drawer.querySelector("#kh-hd-full").href = bk && num ? `/h/?book=${bk}&num=${num}` : a.href;
        drawer.querySelector("#kh-hd-body").textContent = "جارٍ تحميل نص الحديث بالتشكيل...";
        try {
          let loadedText = "";
          if (bk && num) {
            const bIdx = Math.min(4, Math.floor((parseInt(num, 10) || 0) / 1600));
            const bKey = (bk === "bukhari" ? "b" : "m") + bIdx;
            window.__khPBCache = window.__khPBCache || {};
            if (!window.__khPBCache[bKey]) {
              window.__khPBCache[bKey] = fetch(`/h/idx/p/${bKey}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
            }
            const bData = await window.__khPBCache[bKey];
            const entry = bData && bData[num];
            if (entry) {
              loadedText = entry[0] || "";
              drawer.querySelector("#kh-hd-full").href = `/h/${bk}-${entry[1]}#h-${entry[2]}`;
            } else {
              const sm = await getSmap();
              const loc = sm && sm[bk] && sm[bk][num];
              if (loc) {
                drawer.querySelector("#kh-hd-full").href = `/h/${bk}-${loc[0]}#h-${loc[1]}`;
              }
            }
          }
          if (!loadedText && a.href.includes(location.origin)) {
            const html = await fetch(a.href).then(r => r.text());
            const doc = new DOMParser().parseFromString(html, "text/html");
            let matnEl = doc.querySelector(".hadith-matn, .matn, .hadith-block, blockquote");
            if (!matnEl) {
              const ps = [...doc.querySelectorAll("main p")].filter(p => !p.closest("nav, .crumb, header.readhead"));
              matnEl = ps.find(p => p.textContent.includes("«") && p.textContent.trim().length > 35)
                    || ps.find(p => !/^مكتبة الأحاديث|صحيح البخاري، حديث|صحيح مسلم، حديث/.test(p.textContent.trim()) && p.textContent.trim().length > 55)
                    || ps[2] || ps[0];
            }
            if (matnEl) loadedText = matnEl.textContent.trim();
          }
          drawer.querySelector("#kh-hd-body").textContent = loadedText || "افتح الحديث في باحث الصحيحين أدناه لقراءة نصه الكامل بالتشكيل.";
        } catch {
          drawer.querySelector("#kh-hd-body").textContent = "تعذّر التحميل السريع — اضغط الزر أدناه لفتح الحديث في باحث الصحيحين.";
        }
      });
    });
  }
})();
/* V10-W5-TBL-FILTER-START */
;(()=>{
  document.addEventListener('input',ev=>{
    const inp=ev.target.closest('.kh-tbl-filter');
    if(!inp)return;
    const det=inp.closest('details');
    if(!det)return;
    const term=inp.value.trim().replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
    const rows=[...det.querySelectorAll('tbody tr, tr')];
    rows.forEach((tr,i)=>{
      if(tr.querySelector('th'))return;
      const txt=tr.textContent.replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
      tr.hidden=!!term && !txt.includes(term);
    });
  });
})();
/* V10-W5-TBL-FILTER-END */
