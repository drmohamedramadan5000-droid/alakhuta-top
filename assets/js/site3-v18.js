"use strict";
(() => {
  window.__khThemeInit = true;
  const root=document.documentElement;
  const getSavedTheme=()=>{
    try{
      const a=localStorage.getItem("khuta:theme");
      if(a!==null) return a==="light"?"":a;
      const b=localStorage.getItem("noor-theme");
      if(b==="dark") return "dark";
    }catch(e){}
    return "";
  };
  const applyTheme=val=>{
    const clean=(val==="dark"||val==="paper")?val:"";
    if(clean) root.dataset.theme=clean; else delete root.dataset.theme;
    try{
      localStorage.setItem("khuta:theme",clean);
      localStorage.setItem("noor-theme",clean==="dark"?"dark":"light");
    }catch(e){}
    document.querySelectorAll("[data-kh-theme-toggle]").forEach(btn=>{
      const isDark=clean==="dark";
      btn.innerHTML=isDark?'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-2px;margin-inline-end:4px"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg><span>الوضع النهاري</span>':'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-2px;margin-inline-end:4px"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><span>الوضع الليلي</span>';
      btn.setAttribute("aria-label",isDark?"التبديل إلى الوضع النهاري":"التبديل إلى الوضع الليلي");
      btn.setAttribute("aria-pressed",String(isDark));
    });
  };
  applyTheme(getSavedTheme());
  try{const s=localStorage.getItem("khuta:readsize"); if(s) root.style.setProperty("--read-size",s+"px");}catch(e){}

  const mountHeaderThemeBtn=()=>{
    const tools=document.querySelector("header.kh.kh-v3 .ktools");
    if(!tools || tools.querySelector("[data-kh-theme-toggle]")) return;
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="kh-theme-btn";
    btn.setAttribute("data-kh-theme-toggle","1");
    btn.addEventListener("click",()=>{
      applyTheme(root.dataset.theme==="dark"?"":"dark");
    });
    tools.appendChild(btn);
    applyTheme(root.dataset.theme||"");
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mountHeaderThemeBtn);
  else mountHeaderThemeBtn();

  // Share & Print helpers (WhatsApp, Telegram, Copy, Clean Print)
  const copyLink=(btn)=>{
    const url=location.href;
    const ok=()=>{ if(btn){ const prev=btn.textContent; btn.textContent="نُسخ الرابط ✓"; setTimeout(()=>{btn.textContent=prev;},2200); } };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(ok).catch(()=>{});
    }else{
      try{const ta=document.createElement("textarea");ta.value=url;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();ok();}catch(e){}
    }
  };
  const openShare=(kind)=>{
    const h1=document.querySelector("h1");
    const title=(h1?h1.textContent.trim():document.title).replace(/\s+/g," ");
    const url=location.href;
    const target=kind==="wa"
      ? "https://wa.me/?text="+encodeURIComponent(title+" — على خطى الحبيب المصطفى ﷺ\n"+url)
      : "https://t.me/share/url?url="+encodeURIComponent(url)+"&text="+encodeURIComponent(title+" — على خطى الحبيب المصطفى ﷺ");
    window.open(target,"_blank","noopener,noreferrer");
  };

  // Lightweight per-page Error Report Modal -> POST /api/report (D1 error_reports)
  const openQuickReport = () => {
    let bg = document.getElementById("kh-quick-report-modal");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "kh-quick-report-modal";
      bg.setAttribute("style", "position:fixed;inset:0;z-index:1200;background:rgba(10,25,20,.6);display:flex;align-items:center;justify-content:center;padding:1rem");
      bg.innerHTML = `<div style="background:#fffefa;color:#122820;max-width:460px;width:100%;border-radius:18px;padding:1.3rem 1.35rem;box-shadow:0 20px 48px rgba(0,0,0,.3);direction:rtl">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem">
          <strong style="color:#0b493e;font-size:1.05rem">🚩 أبلغ عن خطأ علمي أو إملائي في هذه الصفحة</strong>
          <button type="button" id="khr-x" style="border:0;background:transparent;font-size:1.2rem;cursor:pointer;color:#0b493e">✕</button>
        </div>
        <p style="margin:0 0 .7rem;font-size:.86rem;color:#4a6157">سيُسجَّل رابط هذه الصفحة تلقائيًا وتُراجع ملاحظتك في سجل التصحيحات:</p>
        <textarea id="khr-txt" rows="4" maxlength="1000" placeholder="اكتب موضع الخطأ أو الملاحظة باختصار..." style="width:100%;box-sizing:border-box;padding:.65rem;border:1.5px solid #bfd0c7;border-radius:10px;font:inherit"></textarea>
        <div style="display:flex;gap:.5rem;margin-top:.75rem;align-items:center">
          <button type="button" id="khr-send" style="padding:.52rem 1.15rem;border:0;border-radius:999px;background:#0b493e;color:#fff;font:inherit;font-weight:800;cursor:pointer">إرسال الملاحظة ←</button>
          <span id="khr-st" style="font-size:.84rem;font-weight:700;color:#0b493e"></span>
        </div>
      </div>`;
      document.body.append(bg);
      bg.querySelector("#khr-x").onclick = () => { bg.style.display = "none"; };
      bg.addEventListener("click", e => { if (e.target === bg) bg.style.display = "none"; });
      bg.querySelector("#khr-send").onclick = async () => {
        const txt = bg.querySelector("#khr-txt").value.trim();
        const st = bg.querySelector("#khr-st");
        if (txt.length < 5) { st.textContent = "اكتب ملاحظة واضحة (٥ أحرف فأكثر)."; return; }
        st.textContent = "جارٍ الإرسال…";
        try {
          const r = await fetch("/api/report", {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ page: location.pathname, kind: "content", details: txt })
          });
          if (!r.ok) throw new Error();
          st.textContent = "شكرًا لك! تم تسجيل ملاحظتك بنجاح ✓";
          bg.querySelector("#khr-txt").value = "";
          setTimeout(() => { bg.style.display = "none"; st.textContent = ""; }, 1800);
        } catch { st.textContent = "تعذّر الإرسال الآن — جرّب صفحة /report."; }
      };
    } else {
      bg.style.display = "flex";
    }
  };

  const triggerCleanPrint=()=>{
    try{
      document.querySelectorAll("section,article,.prose-block,.card,.bab-main,.ktiles>a").forEach(el=>{
        el.dataset.khPrevCv=el.style.contentVisibility||"";
        el.style.contentVisibility="visible";
      });
    }catch(e){}
    window.print();
  };
  window.addEventListener("beforeprint",()=>{
    try{
      document.querySelectorAll("section,article,.prose-block,.card,.bab-main,.ktiles>a").forEach(el=>{
        el.style.contentVisibility="visible";
      });
    }catch(e){}
  });
  window.addEventListener("afterprint",()=>{
    try{
      document.querySelectorAll("[data-kh-prev-cv]").forEach(el=>{
        el.style.contentVisibility=el.dataset.khPrevCv||"";
        delete el.dataset.khPrevCv;
      });
    }catch(e){}
  });

  // reading toolbar + WhatsApp/Telegram/Copy/Print + resume + favourites on content pages
  const study=document.querySelector(".study");
  const isFormPage=!!document.querySelector("[data-account-page], form[data-grade]");
  const pathSlug=(location.pathname.split("/").pop()||"").replace(/\.html$/i,"");
  const skipShareBar=new Set(["","index","search","login","progress","attempts","settings","guardian","favourites","certificate","report","404","stats","daily","quote-studio","quiz-2min","flashcards","plans","family-tree"]);

  function handleShareAction(act,btn){
    const h1=document.querySelector("h1");
    const sTitle=(h1?h1.textContent.trim():document.title).replace(/\s+/g," ");
    const meta={title:sTitle,url:location.href,section:location.pathname.split("/")[1]||"home",itemId:location.hash.replace(/^#/,"")||location.pathname,path:location.pathname+location.hash};
    if(act==="wa"){ if(window.KhutaShare) window.KhutaShare.shareWhatsApp(meta); else openShare("wa"); }
    else if(act==="fb"){ if(window.KhutaShare) window.KhutaShare.shareFacebook(meta); else window.open("https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(location.href),"_blank","noopener,noreferrer,width=640,height=520"); }
    else if(act==="ig"){ const qEl=document.querySelector(".hmatn,.kh-dlg-dhikr,.kh-dlg-matn,blockquote,.qa-answer p,meta[name='description']"); const qt=qEl?(qEl.textContent||qEl.getAttribute("content")||"").trim().slice(0,260):""; if(window.KhutaShare) window.KhutaShare.shareInstagramCard({...meta,badge:"على خُطى الحبيب المصطفى ﷺ",quote:qt},btn); else openShare("wa"); }
    else if(act==="tg"){ if(window.KhutaShare) window.KhutaShare.shareTelegram(meta); else openShare("tg"); }
    else if(act==="copy"){ if(window.KhutaShare) window.KhutaShare.track("share","copy",meta); copyLink(btn); }
  }

  if(study && !isFormPage && document.querySelector("h1")){
    const hasHeaderTheme = !!document.querySelector("header.kh [data-kh-theme-toggle], .kh-theme-btn");
    const hasNativePrint = !!document.querySelector(".gh-v14-print, .kp-actions button[data-act='print']");
    const hasNativeShare = !!document.querySelector(".kp-actions, .kh-share-bar");
    const bar=document.createElement("div"); bar.className="toolbar"; bar.setAttribute("aria-label","أدوات القراءة والمشاركة");
    bar.innerHTML='<button type="button" data-act="font-">تصغير الخط</button><button type="button" data-act="font+">تكبير الخط</button>'
      + (hasHeaderTheme ? '' : '<button type="button" data-act="theme">الوضع الليلي/النهاري</button>')
      + '<button type="button" data-act="fav">حفظ في مكتبتي</button>'
      + (hasNativeShare ? '' : '<button type="button" data-act="wa">واتساب</button><button type="button" data-act="fb">فيسبوك</button><button type="button" data-act="ig">📸 إنستجرام</button><button type="button" data-act="tg">تيليجرام</button><button type="button" data-act="copy">نسخ الرابط</button>')
      + (hasNativePrint ? '' : '<button type="button" data-act="print">🖨 طباعة</button>')
      + '<button type="button" data-act="rep">🚩 أبلغ عن خطأ</button>';
    const head=study.querySelector(".readhead")||study.firstElementChild;
    if(head) head.after(bar);
    bar.addEventListener("click",e=>{
      const btn=e.target.closest("button[data-act]"); if(!btn)return;
      const act=btn.dataset.act;
      try{
        if(act.startsWith("font")){let s=parseInt(getComputedStyle(root).getPropertyValue("--read-size"))||22; s=Math.min(28,Math.max(18,s+(act==="font+"?1:-1))); root.style.setProperty("--read-size",s+"px"); localStorage.setItem("khuta:readsize",s);}
        if(act==="theme"){const order=["","dark","paper"]; const cur=root.dataset.theme||""; const nxt=order[(order.indexOf(cur)+1)%3]; applyTheme(nxt);}
        if(act==="fav"){const item={u:location.pathname.split("/").pop(),t:document.title}; if(window.KhutaFavs){window.KhutaFavs.add(item);}else{const favs=JSON.parse(localStorage.getItem("noor-bookmarks")||"[]"); const flat=favs.map(f=>({u:f.u||f.url,t:f.t||f.title})); if(!flat.some(f=>f.u===item.u))flat.push(item); localStorage.setItem("noor-bookmarks",JSON.stringify(flat));} btn.textContent="حُفظ في مكتبتي ✓";}
        if(act==="wa"||act==="fb"||act==="ig"||act==="tg"||act==="copy"){handleShareAction(act,btn);}
        if(act==="print"){triggerCleanPrint();}if(act==="rep"){openQuickReport();}
      }catch(err){}
    });
    // resume reading: save scroll per page
    const key="khuta:scroll:"+location.pathname;
    try{const y=+localStorage.getItem(key); if(y>600){const b=document.createElement("button");b.type="button";b.textContent="أكمل من حيث توقفت";b.onclick=()=>scrollTo(0,y);bar.appendChild(b);}}catch(e){}
    let tick=false; addEventListener("scroll",()=>{if(!tick){tick=true;setTimeout(()=>{try{localStorage.setItem(key,scrollY)}catch(e){} tick=false;},800);}},{passive:true});
    try{localStorage.setItem("khuta:lastread",JSON.stringify({url:location.pathname.split("/").pop(),title:document.querySelector("h1").textContent.trim()}));}catch(e){}
  } else if(!isFormPage && !skipShareBar.has(pathSlug) && !document.querySelector(".kh-404") && document.querySelector("h1") && !document.querySelector(".kh-share-bar, .kp-actions")){
    const mountHost=document.querySelector("main .wrap, main .page, main .v3-wrap, main .section3, main");
    const anchor=mountHost && (mountHost.querySelector(".v3-hero, .hero, .readhead, .kh-hub-hero, h1"));
    if(anchor){
      const hasNativePrint = !!document.querySelector(".gh-v14-print");
      const sb=document.createElement("div"); sb.className="kh-share-bar"; sb.setAttribute("aria-label","مشاركة الصفحة وطباعتها");
      sb.innerHTML='<span>شارك الصفحة:</span><button type="button" data-act="wa">واتساب</button><button type="button" data-act="fb">فيسبوك</button><button type="button" data-act="ig">📸 إنستجرام</button><button type="button" data-act="tg">تيليجرام</button><button type="button" data-act="copy">نسخ الرابط</button>' + (hasNativePrint ? '' : '<button type="button" data-act="print">🖨 طباعة</button>') + '<button type="button" data-act="rep">🚩 أبلغ عن خطأ</button>';
      anchor.after(sb);
      sb.addEventListener("click",e=>{
        const btn=e.target.closest("button[data-act]"); if(!btn)return;
        const act=btn.dataset.act;
        if(act==="wa"||act==="fb"||act==="ig"||act==="tg"||act==="copy") handleShareAction(act,btn);
        else if(act==="print") triggerCleanPrint(); else if(act==="rep") openQuickReport();
      });
    }
  }

  // bab TOC (3-col layout)
  if(document.body.classList.contains("bab-page")&&study){
    const heads=[...study.querySelectorAll("h2")].filter(h=>h.textContent.trim());
    if(heads.length>2){
      const toc=document.createElement("nav"); toc.className="toc"; toc.setAttribute("aria-label","عناوين الباب");
      toc.innerHTML="<strong>عناوين الباب</strong>";
      heads.forEach((h,i)=>{h.id=h.id||("sec-"+i); const a=document.createElement("a"); a.href="#"+h.id; a.textContent=h.textContent.trim(); toc.appendChild(a);});
      const meta=document.createElement("aside"); meta.className="babmeta";
      meta.innerHTML='<strong>في هذا الباب</strong><p><a href="/hadiths">مكتبة الحديث</a></p><p><a href="/indexes">الفهارس</a></p><p><a href="/academy">الأكاديمية</a></p>';
      const wrap=document.createElement("div"); wrap.className="bab-main";
      [...study.children].forEach(c=>wrap.appendChild(c));
      study.append(toc,wrap,meta);
    }
  }

    // Compact single-row sticky header on scroll
  (() => {
    if (window.__khScrollCompact) return;
    window.__khScrollCompact = true;
    const onScroll = () => {
      document.documentElement.classList.toggle("kh-scrolled", window.scrollY > 85);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  // Floating Sticky TOC ONLY for long reading articles (never overlaps card grids on hubs)
  (() => {
    const main = document.querySelector("main");
    if (!main) return;
    const p = location.pathname.replace(/\.html$/, "");
    const hubDeny = /^\/(?:|index|seerah|ghazawat|how-he-treated-them|miracles-hub|shamail-hub|sahaba-hub|academy|sunan-adhkar|day-life|hadiths|plans|seasons|search|progress|favourites|certificate|stats|mawaqif-nadira|h\/?.*)$/;
    if (hubDeny.test(p) || document.querySelector(".kh-float-toc-btn") || document.body.classList.contains("h-part-page")) return;
    const heads = [...main.querySelectorAll("h2")].filter(h => h.textContent.trim().length > 2 && h.offsetParent !== null);
    if (heads.length < 6) return;
    heads.forEach((h, i) => { if (!h.id) h.id = "kh-sec-" + (i + 1); });

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kh-float-toc-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "📑 فهرس الأقسام (" + new Intl.NumberFormat("ar-EG-u-nu-arab").format(heads.length) + ")";

    const drawer = document.createElement("nav");
    drawer.className = "kh-float-toc-drawer";
    drawer.setAttribute("aria-label", "فهرس أقسام الصفحة");
    drawer.hidden = true;
    const headRow = document.createElement("div");
    headRow.className = "kh-ftoc-head";
    headRow.innerHTML = '<strong>فهرس أقسام الصفحة</strong><button type="button" aria-label="إغلاق الفهرس">✕</button>';
    const ul = document.createElement("ul");
    heads.forEach((h, i) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent.trim();
      a.addEventListener("click", () => { drawer.hidden = true; btn.setAttribute("aria-expanded", "false"); });
      li.append(a);
      ul.append(li);
    });
    drawer.append(headRow, ul);
    document.body.append(btn, drawer);

    const toggle = () => {
      drawer.hidden = !drawer.hidden;
      btn.setAttribute("aria-expanded", String(!drawer.hidden));
    };
    btn.addEventListener("click", toggle);
    headRow.querySelector("button").addEventListener("click", toggle);
  })();

  // copy hadith with takhrij
  document.querySelectorAll("[data-copy-hadith]").forEach(btn=>{
    btn.addEventListener("click",()=>{const el=document.getElementById(btn.dataset.copyHadith); if(el&&navigator.clipboard){navigator.clipboard.writeText(el.innerText.trim()); btn.textContent="نُسخ الحديث بتخريجه ✓";}});
  });
  // homepage continue
  const cont=document.getElementById("continue-reading");
  if(cont){try{const last=JSON.parse(localStorage.getItem("khuta:lastread")||"null"); if(last&&typeof last.url==="string"&&/^[a-z0-9][a-z0-9\-._\/]{0,160}$/i.test(last.url)&&!last.url.includes("..")&&last.url!=="index.html"){cont.textContent="";const a=document.createElement("a");a.className="button";a.href=last.url;a.textContent="أكمل: "+String(last.title||last.url).slice(0,120);cont.appendChild(a);}}catch(e){}}
})();
/* V10-W7-BAB-TOC-START */
;(()=>{
  const collapseBabToc=()=>{
    const toc=document.querySelector('body.bab-page .toc, body.bab-page aside.toc, body.bab-page nav.toc');
    if(!toc||toc.dataset.w7Init) return;
    toc.dataset.w7Init='1';
    const items=toc.querySelectorAll('a').length;
    if(items<6) return;
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='kh-bab-toc-toggle';
    const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
    btn.textContent='📑 فهرس فقرات الباب ('+ar(items)+') — اضغط للفتح';
    btn.setAttribute('aria-expanded','false');
    toc.classList.add('kh-toc-collapsed');
    toc.parentNode.insertBefore(btn,toc);
    btn.addEventListener('click',()=>{
      const open=toc.classList.toggle('kh-toc-open');
      toc.classList.toggle('kh-toc-collapsed',!open);
      btn.setAttribute('aria-expanded',String(open));
      btn.textContent=open?'▴ إخفاء فهرس فقرات الباب':'📑 فهرس فقرات الباب ('+ar(items)+') — اضغط للفتح';
    });
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',collapseBabToc); else collapseBabToc();
})();
/* V10-W7-BAB-TOC-END */

/* === V13-FRIDAY-NOTIFICATIONS-START === */
(function () {
  function initFridayCompanion() {
    var now = new Date();
    var day = now.getDay(); // 5 = Friday, 4 = Thursday
    var hr = now.getHours();
    var force = /[?&]friday=1\b/.test(location.search);
    var isFriday = force || day === 5 || (day === 4 && hr >= 18);
    if (!isFriday) return;
    if (document.getElementById('kh-friday-bar')) return;

    var todayKey = now.toISOString().slice(0, 10);
    var arNum = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
    var SAL_KEY = 'khuta:friday-salawat:' + todayKey;
    var BAR_DISMISS = 'khuta:friday-bar-off:' + todayKey;
    var TOAST_DISMISS = 'khuta:friday-salawat-off:' + todayKey;

    if (!document.getElementById('kh-friday-css')) {
      var st = document.createElement('style');
      st.id = 'kh-friday-css';
      st.textContent =
        '#kh-friday-bar{background:linear-gradient(90deg,#0b493e,#145646,#0b493e);color:#fff;border-bottom:2px solid #d4a046;font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;font-size:.86rem;line-height:1.55;position:relative;z-index:55}' +
        '#kh-friday-bar .kfb-in{max-width:1320px;margin:0 auto;padding:7px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}' +
        '#kh-friday-bar .kfb-txt{display:flex;flex-wrap:wrap;align-items:center;gap:6px;color:#eef7f3}' +
        '#kh-friday-bar .kfb-badge{background:#c98a2c;color:#fff;font-weight:800;padding:2px 10px;border-radius:999px;font-size:.78rem;white-space:nowrap}' +
        '#kh-friday-bar .kfb-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
        '#kh-friday-bar a.kfb-link{background:#fffefa;color:#0b493e!important;text-decoration:none;font-weight:800;padding:4px 12px;border-radius:999px;font-size:.8rem;white-space:nowrap}' +
        '#kh-friday-bar a.kfb-link:hover{background:#f7e2b2}' +
        '#kh-friday-bar button.kfb-sal-mini{background:rgba(255,255,255,.15);color:#f7e2b2;border:1px solid rgba(247,226,178,.5);border-radius:999px;padding:3px 10px;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap}' +
        '#kh-friday-bar button.kfb-x{background:transparent;border:none;color:#d6ebe2;font-size:1rem;cursor:pointer;padding:2px 6px;line-height:1}' +
        '#kh-friday-salawat{position:fixed;bottom:22px;left:22px;z-index:120;max-width:360px;width:calc(100vw - 28px);background:#fffefa;color:#172e25;border:2px solid #c98a2c;border-right:5px solid #0d5042;border-radius:16px;padding:14px 16px;box-shadow:0 14px 36px rgba(8,42,34,.24);font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;direction:rtl;animation:khFriIn .32s ease}' +
        '@keyframes khFriIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
        '#kh-friday-salawat .kfs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}' +
        '#kh-friday-salawat .kfs-head strong{color:#0d5042;font-size:.94rem}' +
        '#kh-friday-salawat .kfs-close{border:none;background:#eef4f1;color:#0d5042;width:26px;height:26px;border-radius:50%;font-weight:800;cursor:pointer;line-height:1}' +
        '#kh-friday-salawat .kfs-dua{margin:0 0 10px;font-family:"Amiri","Noto Naskh Arabic",serif;font-size:1.05rem;line-height:1.78;color:#173127;background:#faf6eb;padding:8px 10px;border-radius:10px}' +
        '#kh-friday-salawat .kfs-btns{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
        '#kh-friday-salawat .kfs-pray{flex:1;padding:7px 12px;border-radius:999px;border:none;background:#0d5042;color:#fff;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer}' +
        '#kh-friday-salawat .kfs-pray:hover{background:#083a31}' +
        '#kh-friday-salawat .kfs-guide{padding:7px 12px;border-radius:999px;border:1px solid #c98a2c;background:#fbf5e4;color:#74490d!important;text-decoration:none;font-size:.82rem;font-weight:700;white-space:nowrap}' +
        '#kh-friday-salawat .kfs-status{margin-top:6px;font-size:.78rem;font-weight:700;color:#8a5813}' +
        '@media(max-width:768px){#kh-friday-salawat{left:14px;right:14px;bottom:74px;width:auto;max-width:none}#kh-friday-bar .kfb-txt span.kfb-list{font-size:.8rem}}' +
        'html[data-theme="dark"] #kh-friday-salawat{background:#132620;color:#e6f3ee;border-color:#c99846}' +
        'html[data-theme="dark"] #kh-friday-salawat .kfs-head strong{color:#8ee5c6}' +
        'html[data-theme="dark"] #kh-friday-salawat .kfs-close{background:#1d3a30;color:#93ecd0}' +
        'html[data-theme="dark"] #kh-friday-salawat .kfs-dua{background:#1a2e27;color:#eef7f3}' +
        'html[data-theme="dark"] #kh-friday-salawat .kfs-guide{background:#2c2315;color:#f3cf85!important;border-color:#9e7430}' +
        'html[data-theme="dark"] #kh-friday-salawat .kfs-status{color:#f0ce84}' +
        '@media print{#kh-friday-bar,#kh-friday-salawat{display:none!important}}';
      document.head.appendChild(st);
    }

    function getSalCount() {
      try { return parseInt(localStorage.getItem(SAL_KEY) || '0', 10) || 0; } catch (e) { return 0; }
    }
    function incSalCount() {
      var c = getSalCount() + 1;
      try { localStorage.setItem(SAL_KEY, String(c)); } catch (e) {}
      var jmC = document.getElementById('jm-sal-cnt');
      if (jmC) jmC.textContent = 'صلواتك اليوم: ' + arNum(c);
      var mini = document.getElementById('kfb-sal-mini-btn');
      if (mini) mini.textContent = '✨ صلِّ على النبي ﷺ (' + arNum(c) + ')';
      return c;
    }

    // 1) Persistent Friday Sunan Bar right under the top header
    var barOff = false;
    try { barOff = !force && localStorage.getItem(BAR_DISMISS) === '1'; } catch (e) {}
    if (!barOff) {
      var bar = document.createElement('aside');
      bar.id = 'kh-friday-bar';
      bar.setAttribute('aria-label', 'تذكير سنن يوم الجمعة');
      var hdr = document.querySelector('header.kh');
      var c0 = getSalCount();
      bar.innerHTML =
        '<div class="kfb-in">' +
          '<div class="kfb-txt">' +
            '<span class="kfb-badge">🕌 جمعة مباركة</span>' +
            '<span class="kfb-list"><strong>سنن النبي ﷺ اليوم:</strong> الغُسل والطهور · التطيب والسواك · التبكير · قراءة سورة الكهف · الإكثار من الصلاة عليه ﷺ · ساعة الإجابة</span>' +
          '</div>' +
          '<div class="kfb-acts">' +
            '<button type="button" class="kfb-sal-mini" id="kfb-sal-mini-btn">✨ صلِّ على النبي ﷺ' + (c0 ? ' (' + arNum(c0) + ')' : '') + '</button>' +
            '<a class="kfb-link" href="/jummah">سنن الجمعة والأخطاء الشائعة ←</a>' +
            '<button type="button" class="kfb-x" aria-label="إخفاء شريط الجمعة اليوم">✕</button>' +
          '</div>' +
        '</div>';
      if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
      else document.body.insertBefore(bar, document.body.firstChild);

      bar.querySelector('.kfb-x').addEventListener('click', function () {
        bar.remove();
        try { localStorage.setItem(BAR_DISMISS, '1'); } catch (e) {}
      });
      bar.querySelector('#kfb-sal-mini-btn').addEventListener('click', function () {
        incSalCount();
        showSalawatCard(true);
      });
    }

    // 2) Warm Friday Salawat Notification Card
    function showSalawatCard(manual) {
      var existing = document.getElementById('kh-friday-salawat');
      if (existing) {
        var stEl = existing.querySelector('.kfs-status');
        if (stEl) stEl.textContent = 'تقبّل الله منك! صلواتك المسجّلة اليوم: ' + arNum(getSalCount());
        return;
      }
      var card = document.createElement('aside');
      card.id = 'kh-friday-salawat';
      card.setAttribute('role', 'status');
      card.setAttribute('aria-live', 'polite');
      var cur = getSalCount();
      card.innerHTML =
        '<div class="kfs-head">' +
          '<strong>✨ اليوم يوم الجمعة — لا تنسَ الصلاة على النبي ﷺ</strong>' +
          '<button type="button" class="kfs-close" aria-label="إغلاق التذكير">✕</button>' +
        '</div>' +
        '<p class="kfs-dua">«اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ»</p>' +
        '<div class="kfs-btns">' +
          '<button type="button" class="kfs-pray">صلّيتُ عليه ﷺ (+١)</button>' +
          '<a class="kfs-guide" href="/jummah">سنن الجمعة ←</a>' +
        '</div>' +
        '<div class="kfs-status">' + (cur ? 'صلواتك المسجّلة اليوم: ' + arNum(cur) : 'قال ﷺ: «فأكثروا عليّ من الصلاة فيه»') + '</div>';
      document.body.appendChild(card);

      card.querySelector('.kfs-close').addEventListener('click', function () {
        card.remove();
        try { sessionStorage.setItem(TOAST_DISMISS, '1'); } catch (e) {}
      });
      card.querySelector('.kfs-pray').addEventListener('click', function () {
        var nc = incSalCount();
        card.querySelector('.kfs-status').textContent = 'تقبّل الله منك! صلواتك اليوم: ' + arNum(nc) + ' ﷺ';
      });
    }

    var toastOff = false;
    try { toastOff = !force && sessionStorage.getItem(TOAST_DISMISS) === '1'; } catch (e) {}
    if (!toastOff && location.pathname !== '/jummah') {
      setTimeout(function () { showSalawatCard(false); }, 1100);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFridayCompanion);
  else initFridayCompanion();
})();
/* === V13-FRIDAY-NOTIFICATIONS-END === */

/* === V14-PERIODIC-SEASONS-START === */
(function () {
  function initPeriodicSeasons() {
    if (document.getElementById('kh-friday-bar') || document.getElementById('kh-season-bar')) return;
    var now = new Date();
    var day = now.getDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
    var hr = now.getHours();
    // Skip when Friday Companion is active (handled above)
    if (/[?&]friday=1\b/.test(location.search) || day === 5 || (day === 4 && hr >= 18)) return;

    var hijriMonth = 0, hijriDay = 0;
    try {
      var parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(now);
      parts.forEach(function (p) {
        if (p.type === 'month') hijriMonth = parseInt(p.value, 10) || 0;
        if (p.type === 'day') hijriDay = parseInt(p.value, 10) || 0;
      });
    } catch (e) {}

    var msg = '', badge = '', link = '/seasons', linkTxt = 'المواسم الهجرية ←', key = '';
    var todayKey = now.toISOString().slice(0, 10);

    if (hijriMonth === 9 && hijriDay >= 21) {
      badge = '🌙 العشر الأواخر من رمضان';
      msg = 'اجتهد في طلب ليلة القدر والاعتكاف والذكر والدعاء المأثور: «اللهم إنك عفو تحب العفو فاعف عني».';
      link = '/adhkar'; linkTxt = 'أذكار اليوم ←'; key = 'ramadan-last10';
    } else if (hijriMonth === 9) {
      badge = '🌙 شهر رمضان المبارك';
      msg = 'أحْيِ سنة النبي ﷺ في الصيام والقيام والقرآن وتفطير الصائمين وكثرة الصدقة.';
      link = '/ramadan-seerah'; linkTxt = '٣٠ ليلة مع السيرة في رمضان ←'; key = 'ramadan';
    } else if (hijriMonth === 12 && hijriDay === 9) {
      badge = '🕋 يوم عرفة';
      msg = 'خير الدعاء دعاء يوم عرفة! صيامه يكفّر سنتين لغير الحاج (صحيح مسلم ١١٦٢).';
      link = '/adhkar'; linkTxt = 'أذكار اليوم ←'; key = 'arafah';
    } else if (hijriMonth === 12 && hijriDay >= 1 && hijriDay <= 10) {
      badge = '🕋 عشر ذي الحجة';
      msg = 'ما من أيام العمل الصالح فيهن أحب إلى الله من هذه العشر — أكثر من التكبير والتهليل والتحميد والعمل الصالح.';
      key = 'dhulhijjah';
    } else if (hijriMonth === 1 && (hijriDay === 9 || hijriDay === 10)) {
      badge = '✨ عاشوراء وتاسوعاء';
      msg = 'صيام يوم عاشوراء يُرجى أن يكفّر السنة التي قبله (صحيح مسلم ١١٦٢).';
      key = 'ashura';
    } else if (hijriDay === 13 || hijriDay === 14 || hijriDay === 15) {
      badge = '🌕 الأيام البيض';
      msg = 'سُنّة النبي ﷺ صيام ثلاثة أيام من كل شهر: ١٣ و١٤ و١٥ هجريًا (البخاري ومُسلم).';
      link = '/sunan-adhkar#sunan-extra'; linkTxt = 'السنن والأذكار ←'; key = 'white-days';
    } else if (day === 1 || (day === 0 && hr >= 18)) {
      badge = '✨ سُنّة الاثنين';
      msg = 'تُعرض الأعمال يوم الاثنين والخميس؛ أحبَّ النبي ﷺ أن يُعرض عمله وهو صائم — ولا تنسَ أذكار اليوم.';
      link = '/adhkar'; linkTxt = 'أذكار اليوم ←'; key = 'mon-fast';
    } else if (day === 4 || (day === 3 && hr >= 18)) {
      badge = '✨ سُنّة الخميس';
      msg = 'تُعرض الأعمال يوم الاثنين والخميس؛ اغتنم صيام الخميس أو كثرة الذكر والاستعداد ليوم الجمعة.';
      link = '/adhkar'; linkTxt = 'أذكار اليوم ←'; key = 'thu-fast';
    }
    if (!msg) return;
    var dismissKey = 'khuta:season-off:' + todayKey + ':' + key;
    try { if (localStorage.getItem(dismissKey) === '1') return; } catch (e) {}

    var st = document.createElement('style');
    st.id = 'kh-season-css';
    st.textContent =
      '#kh-season-bar{background:linear-gradient(90deg,#123f35,#1b5949,#123f35);color:#eef7f3;border-bottom:1.5px solid #c99846;font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;font-size:.84rem;position:relative;z-index:54}' +
      '#kh-season-bar .ksb-in{max-width:1320px;margin:0 auto;padding:6px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}' +
      '#kh-season-bar .ksb-badge{background:#b88228;color:#fff;font-weight:800;padding:2px 9px;border-radius:999px;font-size:.77rem;white-space:nowrap}' +
      '#kh-season-bar a.ksb-lnk{background:#fffefa;color:#0b493e!important;text-decoration:none;font-weight:800;padding:3px 11px;border-radius:999px;font-size:.79rem;white-space:nowrap}' +
      '#kh-season-bar button.ksb-x{background:transparent;border:none;color:#d6ebe2;font-size:1rem;cursor:pointer;padding:2px 6px}' +
      '@media print{#kh-season-bar{display:none!important}}';
    document.head.appendChild(st);

    var bar = document.createElement('aside');
    bar.id = 'kh-season-bar';
    bar.setAttribute('aria-label', 'تذكير موسمي نبوي');
    bar.innerHTML =
      '<div class="ksb-in">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px"><span class="ksb-badge">' + badge + '</span><span>' + msg + '</span></div>' +
        '<div style="display:flex;align-items:center;gap:6px"><a class="ksb-lnk" href="' + link + '">' + linkTxt + '</a><button type="button" class="ksb-x" aria-label="إخفاء التذكير">✕</button></div>' +
      '</div>';
    var hdr = document.querySelector('header.kh');
    if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
    bar.querySelector('.ksb-x').addEventListener('click', function () {
      bar.remove();
      try { localStorage.setItem(dismissKey, '1'); } catch (e) {}
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPeriodicSeasons);
  else initPeriodicSeasons();
})();
/* === V14-PERIODIC-SEASONS-END === */

/* === V15-VERIFIED-BADGE-START === */
(function () {
  function mountVerifiedBadge() {
    if (document.querySelector('.kh-verified-badge, .h-badge-reviewed, .h-badge-pending')) return;
    var slug = (location.pathname || '').replace(/\.html$/i, '').replace(/^\/+/, '');
    var ok = /^(bab-\d+|seerah-\d+|ghazwa-|shamail-(?!hub$)|mujiza-|mashhur-lam-yathbut$|qalu-anhu$|shubuhat$|khutab-rasail$|jummah$|lesson-|questions\/q\d+|ref-(?!hub$)|yawm-|sira-year-by-year$|family-session$|ramadan-seerah$)/.test(slug);
    if (!ok) return;
    var main = document.querySelector('main');
    if (!main) return;
    var anchor = main.querySelector('.readhead, header.v7-hero, .hero, h1');
    if (!anchor) return;
    if (!document.getElementById('kh-vb-css')) {
      var st = document.createElement('style');
      st.id = 'kh-vb-css';
      st.textContent =
        '.kh-verified-badge{display:inline-flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:.6rem 0 .25rem;padding:.28rem .82rem;border-radius:999px;background:#e5f5ec;border:1px solid #9fd0b6;color:#0b493e;font-size:.81rem;font-weight:800;line-height:1.4}' +
        '.kh-verified-badge a{color:#0b493e!important;text-decoration:underline;text-underline-offset:3px;font-weight:700}' +
        'html[data-theme="dark"] .kh-verified-badge{background:#163d30;border-color:#2d7158;color:#8ef0cb}' +
        'html[data-theme="dark"] .kh-verified-badge a{color:#b6f6dc!important}';
      document.head.appendChild(st);
    }
    var badge = document.createElement('div');
    badge.className = 'kh-verified-badge';
    badge.setAttribute('role', 'note');
    badge.innerHTML = '<span>✓ محتوى موثّق ومُراجَع بالمصادر</span><span aria-hidden="true">·</span><a href="/methodology">منهج التوثيق</a>';
    anchor.after(badge);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountVerifiedBadge);
  else mountVerifiedBadge();
})();
/* === V15-VERIFIED-BADGE-END === */

/* KH-GLOBAL-TOOLS-HOOK */
(()=>{if(window.__khGlobalToolsLoaded)return;window.__khGlobalToolsLoaded=true;const s=document.createElement('script');s.src='/kh-global-tools.js?v=1';s.defer=true;document.head.appendChild(s);})();

/* Auto-load 1-click WA/FB/IG sharing + D1 real visit tracker */
(()=>{
  if(!window.KhutaShare && !document.querySelector('script[src*="share-card-v1.js"]')){
    const sc=document.createElement("script");
    sc.src="/assets/js/share-card-v1.js";
    sc.defer=true;
    document.head.appendChild(sc);
  }
  function enhanceHadithShare(){
    const ha=document.querySelector(".h-actions");
    if(!ha || ha.querySelector('[data-kh-h="fb"]')) return;
    const fbBtn=document.createElement("button");
    fbBtn.type="button";
    fbBtn.setAttribute("data-kh-h","fb");
    fbBtn.textContent="فيسبوك";
    const igBtn=document.createElement("button");
    igBtn.type="button";
    igBtn.setAttribute("data-kh-h","ig");
    igBtn.textContent="📸 إنستجرام";
    const waBtn=ha.querySelector('button[data-h-act="wa"]');
    const stEl=ha.querySelector(".h-copy-st");
    if(waBtn){ waBtn.after(fbBtn,igBtn); }
    else if(stEl){ ha.insertBefore(fbBtn,stEl); ha.insertBefore(igBtn,stEl); }
    else { ha.append(fbBtn,igBtn); }
    const trackMap={wa:"wa",tg:"tg","copy-hadith":"copy","copy-link":"copy",card:"card"};
    const slug=(location.pathname.split("/").pop()||"").replace(/\.html$/i,"");
    ha.addEventListener("click",e=>{
      const btn=e.target.closest("button");
      if(!btn) return;
      const matnEl=document.querySelector(".hmatn");
      const srcEl=document.querySelector(".hsrc");
      const h1El=document.querySelector("h1");
      const matn=(matnEl?matnEl.textContent:"").replace(/\s+/g," ").trim();
      const src=(srcEl?srcEl.textContent:"").replace(/\s+/g," ").trim();
      const hTitle=(h1El?h1El.textContent:document.title).replace(/\s+/g," ").trim();
      const hMeta={title:hTitle,text:matn.slice(0,260),url:location.href,section:"hadith",itemId:slug||location.pathname,badge:src||"مكتبة الصحيحين · البخاري ومسلم",quote:matn.slice(0,320),path:location.pathname};
      const khH=btn.dataset.khH;
      if(khH==="fb"){
        if(window.KhutaShare) window.KhutaShare.shareFacebook(hMeta);
        else window.open("https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(location.href),"_blank","noopener,noreferrer,width=640,height=520");
      } else if(khH==="ig"){
        if(window.KhutaShare) window.KhutaShare.shareInstagramCard(hMeta,btn);
        else if(stEl){ stEl.textContent="جارٍ تجهيز أداة البطاقة، اضغط مرة أخرى بعد لحظة"; setTimeout(()=>{if(stEl.textContent.includes("أداة البطاقة")) stEl.textContent="";},2500); }
      } else if(btn.dataset.hAct && trackMap[btn.dataset.hAct]){
        if(window.KhutaShare) window.KhutaShare.track("share",trackMap[btn.dataset.hAct],hMeta);
      }
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",enhanceHadithShare);
  else enhanceHadithShare();

  try{
    if(location.hostname==="alakhuta.top" && localStorage.getItem("khuta_owner_ignore")!=="1" && !document.querySelector('meta[name="robots"][content*="noindex"]')){
      const k="kh_pv_"+location.pathname;
      if(!sessionStorage.getItem(k)){
        sessionStorage.setItem(k,"1");
        fetch("/api/visitors/hit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:location.pathname}),keepalive:true,credentials:"same-origin"}).catch(()=>{});
      }
    }
  }catch(_){}
})();
