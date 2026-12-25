"use strict";
/* Khuta Global Experience Layer (loaded cleanly via site3.js):
   1. Instant Global Search Modal (Ctrl+K / / shortcut + Quick-Search trigger)
   2. Site-wide In-Page Hadith Preview Drawer (for all localized data-hadith-ref links)
   3. Persistent Floating Audio Mini-Player with Sleep Timer & Curated Playlists
   4. Smart Contextual Next-Step Recommendation Bar on reading pages
*/
(() => {
  if (window.__khGlobalInit) return;
  window.__khGlobalInit = true;

  const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "")
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, d => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)])
    .toLowerCase()
    .trim();

  // Inject compact global styles once
  if (!document.getElementById("kh-gt-css")) {
    const st = document.createElement("style");
    st.id = "kh-gt-css";
    st.textContent = `
.kh-qs-ov,.kh-hp-ov{position:fixed;inset:0;z-index:1250;background:rgba(7,22,18,.68);backdrop-filter:blur(3px);display:none;align-items:flex-start;justify-content:center;padding:clamp(1rem,6vh,4rem) 1rem 1rem}
.kh-qs-ov.open,.kh-hp-ov.open{display:flex}
.kh-qs-box{background:#fffefa;color:#142a22;width:100%;max-width:660px;border-radius:18px;border:1.5px solid #c9963b;box-shadow:0 24px 60px rgba(0,0,0,.38);overflow:hidden;direction:rtl}
.kh-qs-top{display:flex;align-items:center;gap:.55rem;padding:.75rem 1rem;border-bottom:1px solid #e2e8e4;background:#f7faf8}
.kh-qs-top input{flex:1;border:0;background:transparent;font:inherit;font-size:1.05rem;color:inherit;outline:none}
.kh-qs-top button{border:1px solid #cdd9d2;background:#fff;color:#0d5042;border-radius:9px;padding:.28rem .65rem;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}
.kh-qs-body{max-height:64vh;overflow-y:auto;padding:.75rem 1rem 1rem}
.kh-qs-chips{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.75rem}
.kh-qs-chips a{padding:.32rem .75rem;border-radius:999px;background:#eef6f1;color:#0d5042;text-decoration:none;font-size:.82rem;font-weight:700;border:1px solid #d4e3db}
.kh-qs-list{display:flex;flex-direction:column;gap:.4rem}
.kh-qs-item{display:block;padding:.65rem .85rem;border-radius:12px;border:1px solid #e4ebe6;text-decoration:none;color:inherit;background:#fff}
.kh-qs-item:hover,.kh-qs-item:focus{border-color:#0d5042;background:#f2faf6;outline:none}
.kh-qs-item strong{display:block;color:#0d5042;font-size:.96rem}
.kh-qs-item small{display:block;color:#556b62;font-size:.82rem;margin-top:.15rem}
.kh-hp-dlg{background:#fffefa;color:#142a22;width:100%;max-width:640px;max-height:80vh;overflow-y:auto;border-radius:18px;border:1.5px solid #c9963b;padding:1.2rem 1.35rem;box-shadow:0 24px 60px rgba(0,0,0,.38);direction:rtl}
.kh-hp-hdr{display:flex;justify-content:space-between;align-items:center;gap:.5rem;border-bottom:1px solid #dde6e0;padding-bottom:.55rem;margin-bottom:.75rem}
.kh-hp-hdr strong{color:#0d5042;font-size:1.05rem}
.kh-hp-hdr button{border:0;background:transparent;font-size:1.25rem;cursor:pointer;color:#0d5042}
.kh-hp-matn{font-family:"Amiri",serif;font-size:1.28rem;line-height:2.1;color:#112921;margin:0 0 1rem}
.kh-hp-acts{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.kh-hp-btn{padding:.44rem .95rem;border-radius:999px;border:1px solid #0d5042;background:#0d5042;color:#fff!important;text-decoration:none;font:inherit;font-size:.85rem;font-weight:700;cursor:pointer}
.kh-hp-btn.sec{background:#fff;color:#0d5042!important}
.kh-aud-fab{position:fixed;bottom:74px;right:14px;z-index:940;padding:.46rem .88rem;border-radius:999px;border:1.5px solid #c9963b;background:#0d5042;color:#fffefa;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;box-shadow:0 8px 22px rgba(11,73,62,.28);display:inline-flex;align-items:center;gap:.35rem}
.kh-aud-dock{position:fixed;bottom:74px;right:14px;z-index:960;width:min(350px,calc(100vw - 28px));background:#fffefa;color:#142a22;border:1.5px solid #c9963b;border-radius:16px;padding:.85rem 1rem;box-shadow:0 16px 40px rgba(0,0,0,.28);direction:rtl;display:none}
.kh-aud-dock.open{display:block}
.kh-aud-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.4rem;margin-bottom:.5rem}
.kh-aud-ctl{display:flex;flex-wrap:wrap;gap:.35rem;margin:.45rem 0}
.kh-aud-ctl button,.kh-aud-ctl select{padding:.32rem .68rem;border-radius:9px;border:1px solid #c9d8d0;background:#f4f9f6;color:#0d5042;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer}
.kh-aud-ctl button.pri{background:#0d5042;color:#fff;border-color:#0d5042}
.kh-next-smart{max-width:920px;margin:1.5rem auto;padding:1.15rem 1.25rem;border-radius:16px;background:linear-gradient(135deg,#f6faf7,#fcf7eb);border:1px solid #d5e0d9;direction:rtl}
.kh-next-smart h2{margin:0 0 .65rem;font-family:"Amiri",serif;font-size:1.3rem;color:#0d5042}
.kh-next-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:.65rem}
.kh-next-card{display:block;padding:.75rem .9rem;border-radius:12px;background:#fff;border:1px solid #dce5df;text-decoration:none;color:#142a22}
.kh-next-card:hover{border-color:#0d5042}
.kh-next-card strong{display:block;color:#0d5042;font-size:.93rem}
.kh-next-card small{display:block;color:#556b62;font-size:.8rem;margin-top:.15rem}
html[data-theme="dark"] .kh-qs-box,html[data-theme="dark"] .kh-hp-dlg,html[data-theme="dark"] .kh-aud-dock{background:#122520!important;color:#edf4f0!important;border-color:#9e7730!important}
html[data-theme="dark"] .kh-qs-top{background:#0d1c18!important;border-bottom-color:#26463d!important}
html[data-theme="dark"] .kh-qs-top button,html[data-theme="dark"] .kh-aud-ctl button,html[data-theme="dark"] .kh-aud-ctl select{background:#17322a!important;border-color:#2d5549!important;color:#8be4c5!important}
html[data-theme="dark"] .kh-qs-item,html[data-theme="dark"] .kh-next-card{background:#162e27!important;border-color:#284a40!important;color:#edf4f0!important}
html[data-theme="dark"] .kh-qs-item strong,html[data-theme="dark"] .kh-hp-hdr strong,html[data-theme="dark"] .kh-next-smart h2,html[data-theme="dark"] .kh-next-card strong{color:#8be4c5!important}
html[data-theme="dark"] .kh-hp-matn{color:#eff7f3!important}
html[data-theme="dark"] .kh-qs-chips a{background:#17322a!important;border-color:#2b5146!important;color:#8be4c5!important}
html[data-theme="dark"] .kh-next-smart{background:#11231e!important;border-color:#284a40!important}
html[data-theme="dark"] .kh-hp-btn.sec{background:#162e27!important;color:#8be4c5!important;border-color:#5ebea0!important}
@media print{.kh-aud-fab,.kh-aud-dock,.kh-qs-ov,.kh-hp-ov,.kh-next-smart{display:none!important}}
`;
    document.head.appendChild(st);
  }

  /* ===========================================================
     1. INSTANT GLOBAL SEARCH MODAL (Ctrl+K / / / Quick Button)
     =========================================================== */
  let qsOverlay = null, qsIndexP = null;
  const loadSearchIndex = () => qsIndexP || (qsIndexP = fetch("/search-index.json").then(r => r.ok ? r.json() : []).catch(() => []));

  function ensureQuickSearch() {
    if (qsOverlay) return qsOverlay;
    qsOverlay = document.createElement("div");
    qsOverlay.className = "kh-qs-ov";
    qsOverlay.setAttribute("role", "dialog");
    qsOverlay.setAttribute("aria-modal", "true");
    qsOverlay.setAttribute("aria-label", "البحث الفوري في الموسوعة");
    qsOverlay.innerHTML = `<div class="kh-qs-box">
      <div class="kh-qs-top">
        <span aria-hidden="true">🔍</span>
        <input id="kh-qs-inp" type="search" placeholder="ابحث في السيرة، الغزوات، الأحاديث، أو اكتب: البخاري 1 / مسلم 2586…" autocomplete="off"/>
        <button type="button" id="kh-qs-close">إغلاق (Esc)</button>
      </div>
      <div class="kh-qs-body">
        <div class="kh-qs-chips">
          <a href="/compass">🧭 بوصلة حالتك</a>
          <a href="/seerah-15min">⏱ السيرة في ١٥ دقيقة</a>
          <a href="/mashhur-lam-yathbut">🔍 فاحص القصص</a>
          <a href="/khateeb-kit">🎙 حقيبة الخطيب</a>
          <a href="/kids">🌟 مسار الأطفال</a>
          <a href="/h/">📚 الصحيحان</a>
          <a href="/academy">🎓 الأكاديمية</a>
        </div>
        <div id="kh-qs-res" class="kh-qs-list"><p style="margin:.4rem 0;color:#5a6e65;font-size:.88rem">اكتب أي كلمة أو رقم حديث للوصول الفوري — أو اضغط Enter للبحث الكامل.</p></div>
      </div>
    </div>`;
    document.body.appendChild(qsOverlay);
    const inp = qsOverlay.querySelector("#kh-qs-inp");
    const res = qsOverlay.querySelector("#kh-qs-res");
    const close = () => qsOverlay.classList.remove("open");
    qsOverlay.querySelector("#kh-qs-close").onclick = close;
    qsOverlay.addEventListener("click", e => { if (e.target === qsOverlay) close(); });

    let timer = null;
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter" && inp.value.trim()) {
        location.href = "/search?q=" + encodeURIComponent(inp.value.trim());
      }
    });
    inp.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const raw = inp.value.trim();
        const q = norm(raw);
        if (!q) {
          res.innerHTML = '<p style="margin:.4rem 0;color:#5a6e65;font-size:.88rem">اكتب أي كلمة أو رقم حديث للوصول الفوري…</p>';
          return;
        }
        const out = [];
        // Instant Bukhari/Muslim direct number jump
        const hm = q.match(/(?:البخاري|بخاري|bukhari|مسلم|muslim)\s*[:#\-]?\s*(\d{1,4})/) || q.match(/^(\d{1,4})$/);
        if (hm) {
          const num = hm[1];
          const isM = /مسلم|muslim/.test(q);
          const isB = /بخاري|bukhari/.test(q);
          if (!isM) out.push(`<a class="kh-qs-item" href="/h/?book=bukhari&num=${num}"><strong>📖 صحيح البخاري — حديث رقم ${esc(num)}</strong><small>فتح مباشر في باحث الصحيحين بالتشكيل والربط بالسيرة</small></a>`);
          if (!isB) out.push(`<a class="kh-qs-item" href="/h/?book=muslim&num=${num}"><strong>📖 صحيح مسلم — حديث رقم ${esc(num)}</strong><small>فتح مباشر في باحث الصحيحين بالتشكيل والربط بالسيرة</small></a>`);
        }
        const idx = await loadSearchIndex();
        const list = Array.isArray(idx) ? idx : (idx.items || []);
        const tokens = q.split(/\s+/).filter(Boolean);
        const scored = [];
        for (const it of list) {
          const t = it.t || it.title || "";
          const d = it.d || it.desc || it.s || "";
          const u = it.u || it.url || "";
          const nt = norm(t), nd = norm(d);
          let sc = 0;
          if (nt.includes(q)) sc += 12;
          else if (tokens.every(tk => nt.includes(tk) || nd.includes(tk))) sc += 5;
          if (sc > 0) scored.push({ sc, t, d, u });
        }
        scored.sort((a, b) => b.sc - a.sc);
        for (const s of scored.slice(0, 10)) {
          out.push(`<a class="kh-qs-item" href="${esc(s.u)}"><strong>${esc(s.t)}</strong><small>${esc(s.d.slice(0, 120))}</small></a>`);
        }
        out.push(`<a class="kh-qs-item" href="/search?q=${encodeURIComponent(raw)}" style="text-align:center;font-weight:800;color:#0d5042">عرض كل نتائج «${esc(raw)}» في صفحة البحث الشامل ←</a>`);
        res.innerHTML = out.join("");
      }, 110);
    });
    return qsOverlay;
  }

  function openQuickSearch() {
    const ov = ensureQuickSearch();
    ov.classList.add("open");
    loadSearchIndex();
    const inp = ov.querySelector("#kh-qs-inp");
    if (inp) setTimeout(() => inp.focus(), 40);
  }

  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openQuickSearch();
    } else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || "")) {
      e.preventDefault();
      openQuickSearch();
    } else if (e.key === "Escape") {
      if (qsOverlay) qsOverlay.classList.remove("open");
      if (hpOv) hpOv.classList.remove("open");
    }
  });

  // Add subtle Ctrl+K button next to header tools without breaking /search link
  const ktools = document.querySelector("header.kh .ktools");
  if (ktools && !document.getElementById("kh-qs-trig")) {
    const sLink = ktools.querySelector('a[href="/search"]');
    if (sLink && location.pathname !== "/search") {
      sLink.title = "البحث السريع (Ctrl+K)";
      sLink.addEventListener("click", e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        openQuickSearch();
      });
    }
  }

  /* ===========================================================
     2. SITE-WIDE IN-PAGE HADITH PREVIEW DRAWER (data-hadith-ref)
     =========================================================== */
  let hpOv = null;
  const isLessonPage = /^\/lesson-/.test(location.pathname);
  if (!isLessonPage) {
    document.addEventListener("click", async e => {
      const a = e.target.closest("a[data-hadith-ref]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const m = (a.dataset.hadithRef || "").match(/^(bukhari|muslim):(\d+)$/i);
      if (!m) return;
      e.preventDefault();
      const bk = m[1].toLowerCase(), num = m[2];
      if (!hpOv) {
        hpOv = document.createElement("div");
        hpOv.className = "kh-hp-ov";
        hpOv.setAttribute("role", "dialog");
        hpOv.setAttribute("aria-modal", "true");
        hpOv.innerHTML = `<div class="kh-hp-dlg">
          <div class="kh-hp-hdr"><strong id="kh-hp-t">معاينة الحديث الشريف</strong><button type="button" id="kh-hp-x" aria-label="إغلاق">✕</button></div>
          <p id="kh-hp-m" class="kh-hp-matn">جارٍ تحميل نص الحديث بالتشكيل…</p>
          <div class="kh-hp-acts">
            <a id="kh-hp-go" class="kh-hp-btn" href="#">افتح الحديث كاملًا في الصحيحين ←</a>
            <button type="button" id="kh-hp-copy" class="kh-hp-btn sec">📋 نسخ المتن</button>
          </div>
        </div>`;
        document.body.appendChild(hpOv);
        hpOv.querySelector("#kh-hp-x").onclick = () => hpOv.classList.remove("open");
        hpOv.addEventListener("click", ev => { if (ev.target === hpOv) hpOv.classList.remove("open"); });
      }
      const bookAr = bk === "bukhari" ? "صحيح البخاري" : "صحيح مسلم";
      hpOv.querySelector("#kh-hp-t").textContent = `${bookAr} — حديث رقم ${num}`;
      hpOv.querySelector("#kh-hp-go").href = a.getAttribute("href") || `/h/?book=${bk}&num=${num}`;
      const mEl = hpOv.querySelector("#kh-hp-m");
      mEl.textContent = "جارٍ تحميل نص الحديث بالتشكيل…";
      hpOv.classList.add("open");
      try {
        const bIdx = Math.min(4, Math.floor((parseInt(num, 10) || 0) / 1600));
        const bKey = (bk === "bukhari" ? "b" : "m") + bIdx;
        window.__khPBCache = window.__khPBCache || {};
        if (!window.__khPBCache[bKey]) {
          window.__khPBCache[bKey] = fetch(`/h/idx/p/${bKey}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
        }
        const bData = await window.__khPBCache[bKey];
        const entry = bData && bData[num];
        if (entry && entry[0]) {
          mEl.textContent = entry[0];
          hpOv.querySelector("#kh-hp-go").href = `/h/${bk}-${entry[1]}#h-${entry[2]}`;
        } else {
          mEl.textContent = "اضغط على الزر أدناه لفتح نص الحديث الكامل في باحث الصحيحين.";
        }
      } catch {
        mEl.textContent = "اضغط على الزر أدناه لفتح نص الحديث الكامل في باحث الصحيحين.";
      }
      hpOv.querySelector("#kh-hp-copy").onclick = async () => {
        const txt = `${mEl.textContent}\n(${bookAr}، حديث ${num}) — https://alakhuta.top${hpOv.querySelector("#kh-hp-go").getAttribute("href")}`;
        try { await navigator.clipboard.writeText(txt); hpOv.querySelector("#kh-hp-copy").textContent = "تم النسخ ✓"; setTimeout(() => { hpOv.querySelector("#kh-hp-copy").textContent = "📋 نسخ المتن"; }, 1600); } catch {}
      };
    });
  }

  /* ===========================================================
     3. FLOATING PERSISTENT AUDIO MINI-PLAYER + SLEEP TIMER
     =========================================================== */
  if ("speechSynthesis" in window && document.querySelector("main") && !document.getElementById("kh-aud-fab") && location.pathname.replace(/\.html$/, "") !== "/audio-seerah") {
    const fab = document.createElement("button");
    fab.id = "kh-aud-fab";
    fab.type = "button";
    fab.className = "kh-aud-fab";
    fab.textContent = "🎧 استماع";
    fab.title = "مشغّل السيرة الصوتي ومؤقت النوم";
    document.body.appendChild(fab);

    const dock = document.createElement("aside");
    dock.className = "kh-aud-dock";
    dock.setAttribute("aria-label", "المشغّل الصوتي العائم");
    dock.innerHTML = `
      <div class="kh-aud-row">
        <strong style="color:#0d5042;font-size:.93rem">🎧 مشغّل القراءة ومؤقت النوم</strong>
        <button type="button" id="kh-aud-x" style="border:0;background:transparent;font-size:1.1rem;cursor:pointer;color:inherit">✕</button>
      </div>
      <div id="kh-aud-st" style="font-size:.82rem;color:#556b62;margin-bottom:.4rem">جاهز لقراءة هذه الصفحة أو اختيار قائمة تشغيل</div>
      <div class="kh-aud-ctl">
        <button type="button" id="kh-aud-play" class="pri">▶ تشغيل الصفحة</button>
        <button type="button" id="kh-aud-stop">⏹ إيقاف</button>
        <select id="kh-aud-rate" aria-label="سرعة القراءة">
          <option value="0.85">٠.٨٥×</option>
          <option value="0.96" selected>١.٠× عادي</option>
          <option value="1.12">١.١٥×</option>
          <option value="1.28">١.٣×</option>
        </select>
        <select id="kh-aud-sleep" aria-label="مؤقت النوم">
          <option value="0">بلا مؤقت</option>
          <option value="10">🌙 ١٠ دقائق</option>
          <option value="20">🌙 ٢٠ دقيقة</option>
          <option value="30">🌙 ٣٠ دقيقة</option>
        </select>
      </div>
      <div style="border-top:1px dashed #d5e0da;padding-top:.45rem;margin-top:.45rem;font-size:.8rem">
        <span style="font-weight:700;display:block;margin-bottom:.3rem">قوائم سريعة للمواصلات وقبل النوم:</span>
        <div style="display:flex;flex-wrap:wrap;gap:.35rem">
          <a href="/audio-seerah" style="color:#8e5d19;font-weight:800;text-decoration:none">🎧 السيرة الصوتية (٤٦)</a> · <a href="/seerah-15min" style="color:#0d5042;font-weight:700;text-decoration:none">⏱ ملخص ١٥ دقيقة</a> ·
          <a href="/mawaqif-nadira" style="color:#0d5042;font-weight:700;text-decoration:none">🌙 مواقف قبل النوم</a> ·
          <a href="/kids" style="color:#0d5042;font-weight:700;text-decoration:none">🌟 قصص للأطفال</a>
        </div>
      </div>`;
    document.body.appendChild(dock);

    let playing = false, chunks = [], cIdx = 0, sleepTimer = null, sleepEnd = 0, sleepTick = null;
    const stEl = dock.querySelector("#kh-aud-st");
    const playBtn = dock.querySelector("#kh-aud-play");
    const rateSel = dock.querySelector("#kh-aud-rate");
    const sleepSel = dock.querySelector("#kh-aud-sleep");

    function stopAudio(msg) {
      playing = false;
      try { window.speechSynthesis.cancel(); } catch {}
      playBtn.textContent = "▶ تشغيل الصفحة";
      if (msg) stEl.textContent = msg;
    }

    function speakNext() {
      if (!playing || cIdx >= chunks.length) {
        stopAudio(cIdx >= chunks.length && chunks.length ? "اكتملت قراءة الصفحة ✓" : "تم الإيقاف.");
        return;
      }
      const u = new SpeechSynthesisUtterance(chunks[cIdx]);
      u.lang = "ar-SA";
      u.rate = parseFloat(rateSel.value) || 0.96;
      u.onend = () => { if (playing) { cIdx++; speakNext(); } };
      u.onerror = () => { if (playing) { cIdx++; speakNext(); } };
      stEl.textContent = `جارٍ القراءة… (${cIdx + 1} / ${chunks.length})`;
      window.speechSynthesis.speak(u);
    }

    function armSleep() {
      if (sleepTimer) clearTimeout(sleepTimer);
      if (sleepTick) clearInterval(sleepTick);
      const mins = parseInt(sleepSel.value, 10) || 0;
      if (!mins) return;
      sleepEnd = Date.now() + mins * 60000;
      sleepTimer = setTimeout(() => { stopAudio("🌙 انتهى مؤقت النوم — تصبح على خير."); sleepSel.value = "0"; }, mins * 60000);
      sleepTick = setInterval(() => {
        if (!playing) return;
        const rem = Math.max(0, Math.ceil((sleepEnd - Date.now()) / 60000));
        if (rem > 0) fab.textContent = `🎧 ${rem}د`;
        else { clearInterval(sleepTick); fab.textContent = "🎧 استماع"; }
      }, 15000);
    }

    fab.onclick = () => dock.classList.toggle("open");
    dock.querySelector("#kh-aud-x").onclick = () => dock.classList.remove("open");
    dock.querySelector("#kh-aud-stop").onclick = () => { stopAudio("تم الإيقاف."); fab.textContent = "🎧 استماع"; };
    sleepSel.onchange = armSleep;
    playBtn.onclick = () => {
      if (playing) { stopAudio("تم الإيقاف المؤقت."); return; }
      const main = document.querySelector("main");
      const rawEls = [...(main ? main.querySelectorAll("h1,h2,h3,p,blockquote") : [])]
        .filter(el => !el.closest("nav,.kh-share,.kh-next-smart,.kh-aud-dock,script,style") && el.textContent.trim().length > 12);
      chunks = rawEls.map(el => el.textContent.replace(/\s+/g, " ").trim()).slice(0, 80);
      if (!chunks.length) { stEl.textContent = "لا يوجد نص قرائي في هذه الصفحة."; return; }
      cIdx = 0;
      playing = true;
      playBtn.textContent = "⏸ إيقاف مؤقت";
      armSleep();
      speakNext();
    };
  }

  /* ===========================================================
     4. SMART CONTEXTUAL "NEXT STEP" BAR ON READING PAGES
     =========================================================== */
  const path = location.pathname.replace(/\.html$/, "");
  const isReadingArticle = /^\/(?:bab-|ghazwa-|shamail-|mujiza-|ahadith-|seerah-\d|ref-|yawm-)/.test(path);
  const foot = document.querySelector("footer.kfeet");
  if (isReadingArticle && foot && !document.querySelector(".kh-next-smart")) {
    let cards = [];
    if (/^\/(?:bab-|seerah-\d)/.test(path)) {
      cards = [
        { u: "/sira-year-by-year", t: "🧭 عِش الحدث على الخريطة الزمنية", s: "شاهد موقع هذا الباب في تسلسل السيرة سنة بسنة" },
        { u: "/academy", t: "🎓 اختبر فهمك في الأكاديمية", s: "٥ أسئلة سريعة + شهادة إتمام مجانية بـ QR" },
        { u: "/family-session", t: "🏡 شاركه في جلسة العائلة", s: "١٢ جلسة جمعة جاهزة للقصة والنقاش والطباعة" }
      ];
    } else if (/^\/ghazwa-/.test(path)) {
      cards = [
        { u: "/atlas", t: "🗺 قِس المسافات في أطلس السيرة الحيّ", s: "خريطة تفاعلية بالمسافات والمدد الزمنية" },
        { u: "/quiz-2min", t: "⏱ تحدي السيرة في دقيقتين", s: "اختبر معلوماتك وشارك بطاقة نتيجتك" },
        { u: "/khateeb-kit", t: "🎙 حوّله لدرس أو كلمة مسجد", s: "حقيبة الخطيب والمعلم للطباعة بورقة واحدة" }
      ];
    } else if (/^\/ahadith-/.test(path)) {
      cards = [
        { u: "/compass", t: "🧭 بوصلة حالتك الآن", s: "اختر موقفك اليوم لتصل للهدي والدعاء الصحيح" },
        { u: "/khateeb-kit", t: "🎙 حقيبة الخطيب والمعلم", s: "اجمع أحاديث هذا الباب في ورقة طباعة جاهزة" },
        { u: "/muqarana", t: "📚 مقارن الصحيحين وربط السيرة", s: "اكتشف أين ورد الحديث في حياة النبي ﷺ" }
      ];
    } else {
      cards = [
        { u: "/compass", t: "🧭 بوصلة حالتك الآن", s: "هدي النبي ﷺ العملي لمواقفك اليومية" },
        { u: "/mashhur-lam-yathbut", t: "🔍 فاحص القصص المنتشرة", s: "تثبّت من روايات واتساب وانسخ ردًا مهذّبًا" },
        { u: "/group-challenge", t: "🤝 ابدأ تحدي قراءة مع أسرتك", s: "أنشئ رابط تحدٍ مشترك لختم السيرة أو ٤٠ حديثًا" }
      ];
    }
    const sec = document.createElement("section");
    sec.className = "kh-next-smart";
    sec.setAttribute("aria-label", "الخطوة التالية المقترحة");
    sec.innerHTML = `<h2>✨ خطوتك التالية بعد هذه الصفحة</h2><div class="kh-next-grid">${cards.map(c =>
      `<a class="kh-next-card" href="${c.u}"><strong>${c.t}</strong><small>${c.s}</small></a>`
    ).join("")}</div>`;
    foot.before(sec);
  }
})();
