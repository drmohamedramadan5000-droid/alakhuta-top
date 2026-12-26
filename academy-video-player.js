if(document.getElementById('kh-t1-native-vid')||document.getElementById('kh-ac-promo-vid')){/* native video already rendered */}
else{
"use strict";
/* Khuta Academy Video Player:
   - Mounts Academy Promo Video + Track 1 Video Lessons Showcase on /academy
   - Mounts Inline Video Explanation Player above lesson text on every /lesson-* page */
(async () => {
  const path = location.pathname.replace(/\.html$/, "");
  const slug = path.split("/").pop() || "";
  if (slug !== "academy" && !slug.startsWith("lesson-")) return;

  const mf = await fetch("/data/academy-videos.json?v=1").then(r => r.ok ? r.json() : null).catch(() => null);
  if (!mf) return;

  const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  const fmtDur = s => { const m = Math.floor((s || 0) / 60), sc = Math.round((s || 0) % 60); return `${ar(m)}:${ar(String(sc).padStart(2, "0"))}`; };

  if (!document.getElementById("kh-avp-css")) {
    const st = document.createElement("style");
    st.id = "kh-avp-css";
    st.textContent = `
.kh-vid-box{margin:1.15rem 0 1.5rem;padding:1.2rem 1.3rem;border-radius:18px;background:linear-gradient(135deg,#0b493e,#145a49);color:#fffefa;border:2px solid #c9963b;box-shadow:0 12px 28px rgba(11,73,62,.18)}
.kh-vid-box h2{margin:.2rem 0 .45rem;font-family:"Amiri",serif;font-size:1.5rem;color:#f7dfa3}
.kh-vid-box p{margin:0 0 .85rem;color:#dceee6;font-size:.93rem;line-height:1.75}
.kh-vid-frame{width:100%;aspect-ratio:16/9;max-height:460px;border-radius:12px;background:#071b16;overflow:hidden;border:1px solid rgba(247,223,163,.35)}
.kh-vid-frame video,.kh-vid-frame iframe{width:100%;height:100%;display:block;border:0}
.kh-vid-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(235px,1fr));gap:.65rem;margin-top:.95rem}
.kh-vid-tile{display:flex;flex-direction:column;gap:.2rem;padding:.78rem .9rem;border-radius:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);color:#fffefa;text-decoration:none}
.kh-vid-tile:hover{background:rgba(255,255,255,.18);border-color:#f7dfa3}
.kh-vid-tile strong{font-size:.92rem;color:#f7dfa3;line-height:1.45}
.kh-vid-tile small{font-size:.79rem;color:#d6ece3}
.kh-vid-soon{margin:1rem 0 1.25rem;padding:.95rem 1.15rem;border-radius:14px;background:#f5faf7;border:1.5px solid #cde0d5;color:#142a22;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem}
html[data-theme="dark"] .kh-vid-soon{background:#132621!important;border-color:#294d42!important;color:#edf4f0!important}`;
    document.head.appendChild(st);
  }

  function renderMedia(item) {
    if (item.youtubeId) {
      return `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtubeId)}?rel=0" title="${item.title || "شرح الدرس"}" allowfullscreen></iframe>`;
    }
    const pname = (item.mp4 || "").split("/").pop().replace(/\.[^.]+$/, "");
    return `<video controls preload="metadata" playsinline${pname ? ` poster="/assets/poster/${pname}.jpg"` : ""} src="${item.mp4}"></video>`;
  }

  // 1) /academy page — mount Academy Promo Video + Track 1 Video Lessons Grid
  if (slug === "academy") {
    const main = document.querySelector("main");
    if (!main || document.getElementById("kh-acad-video-hub")) return;
    const sec = document.createElement("section");
    sec.id = "kh-acad-video-hub";
    sec.className = "kh-vid-box";
    const t1List = Object.values(mf.lessons || {}).sort((a, b) => (a.order || 0) - (b.order || 0));
    sec.innerHTML = `
      <span style="display:inline-block;padding:.18rem .72rem;border-radius:999px;background:#c98a2c;color:#fff;font-size:.8rem;font-weight:800">🎬 شرح مرئي + قراءة موثّقة · مضبوط التشكيل وبلا موسيقى</span>
      <h2>شاهد تعريف الأكاديمية + فيديوهات شرح المسار الأول (${ar(t1List.length)} فيديو جاهز)</h2>
      <p>لمن يفضّل المشاهدة والفهم المرئي قبل القراءة والاختبار: شاهد الفيديو التعريفي للأكاديمية، أو ادخل مباشرة على أي درس من المسار التأسيسي «ما لا يسع المسلم جهله» لتجد فيديو الشرح جاهزًا داخل الدرس.</p>
      ${(mf.academyPromo && !document.getElementById("kh-ac-promo-vid")) ? `<div class="kh-vid-frame kh-vid-frame-promo">${renderMedia(mf.academyPromo)}</div>` : ""}
      ${t1List.length ? `<div class="kh-vid-grid">${t1List.map(v => `
        <a class="kh-vid-tile" href="/${v.slug}">
          <strong>▶ الدرس ${ar(v.order)}: ${v.title}</strong>
          <small>⏱ ${fmtDur(v.dur)} · فيديو شرح + نص + ٥ أسئلة</small>
        </a>`).join("")}</div>` : ""}`;
    const hero = main.querySelector(".v3-hero, .hero, .readhead, h1");
    if (hero) hero.after(sec); else main.prepend(sec);
    const dropDupPromo = () => {
      if (document.getElementById("kh-ac-promo-vid")) {
        const f = sec.querySelector(".kh-vid-frame-promo");
        if (f) f.remove();
      }
    };
    dropDupPromo();
    setTimeout(dropDupPromo, 600);
    setTimeout(dropDupPromo, 1800);
    setTimeout(dropDupPromo, 3500);
    return;
  }

  // 2) Individual /lesson-* page — mount Inline Lesson Video Player!
  const study = document.querySelector(".study") || document.querySelector("main");
  if (!study || document.getElementById("kh-lesson-vid")) return;
  const rh = study.querySelector(".readhead, h1");
  const entry = mf.lessons && mf.lessons[slug];

  if (entry) {
    const box = document.createElement("section");
    box.id = "kh-lesson-vid";
    box.className = "kh-vid-box";
    box.setAttribute("aria-label", "فيديو شرح الدرس");
    box.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.45rem;margin-bottom:.4rem">
        <span style="display:inline-block;padding:.18rem .72rem;border-radius:999px;background:#c98a2c;color:#fff;font-size:.8rem;font-weight:800">🎬 فيديو شرح الدرس · ⏱ ${fmtDur(entry.dur)} · مضبوط التشكيل</span>
        <a href="/academy" style="color:#f7dfa3;font-size:.84rem;font-weight:700;text-decoration:none">كل دروس الأكاديمية ←</a>
      </div>
      <h2>شاهد شرح الدرس بالفيديو قبل القراءة والاختبار</h2>
      <div class="kh-vid-frame">${renderMedia(entry)}</div>`;
    if (rh) rh.after(box); else study.prepend(box);
  } else {
    const note = document.createElement("div");
    note.id = "kh-lesson-vid";
    note.className = "kh-vid-soon";
    note.innerHTML = `<div><strong style="color:#0d5042">🎬 فيديوهات شرح الأكاديمية قيد الإضافة تباعًا</strong><small style="display:block;color:#4f665c">تم تجهيز كامل المسار الأول (١٤ فيديو شرح)، ويمكنك الآن الاستماع لهذا الدرس عبر زر «🎧 استماع» أو تصفّح السيرة الصوتية الكاملة.</small></div>
      <div style="display:flex;gap:.45rem;flex-wrap:wrap"><a href="/lesson-t1-01-ismuhu-nasabuhu" style="padding:.4rem .85rem;border-radius:999px;background:#0d5042;color:#fff;text-decoration:none;font-size:.83rem;font-weight:700">شاهد فيديوهات المسار ١ ←</a><a href="/audio-seerah" style="padding:.4rem .85rem;border-radius:999px;border:1px solid #0d5042;color:#0d5042;text-decoration:none;font-size:.83rem;font-weight:700">🎧 السيرة الصوتية</a></div>`;
    if (rh) rh.after(note);
  }
})();

}
