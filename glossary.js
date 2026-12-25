"use strict";
/* بطاقات التعريف السريعة للأعلام والأماكن V9 (تجاهل التشكيل + وضع ليلي + موضع آمن على الموبايل) */
(() => {
  const host = document.querySelector(".study, main");
  if (!host || location.pathname.startsWith("/h/")) return;
  const TERMS = {
    "غار حراء": { k: "موضع · مكة", d: "غار في جبل النور شمال شرق مكة، كان النبي ﷺ يتحنّث فيه الليالي ذوات العدد قبل البعثة، وفيه نزل الوحي أول مرة (صحيح البخاري ٣).", u: "/bab-06-wahy" },
    "غار ثور": { k: "موضع · مكة", d: "غار في جبل ثور جنوب مكة، مكث فيه النبي ﷺ وأبو بكر الصديق ثلاث ليالٍ أثناء الهجرة إلى المدينة (سورة التوبة ٤٠).", u: "/bab-15-hijra" },
    "ورقة بن نوفل": { k: "شخصية · مكة", d: "ابن عم خديجة رضي الله عنها، وكان قد تنصّر في الجاهلية وقرأ الكتب؛ بشّر النبي ﷺ بأنه الناموس الذي نزل على موسى (البخاري ٣).", u: "/bab-06-wahy" },
    "أبو عبيدة بن الجراح": { k: "صحابي · العشرة المبشرون", d: "عامر بن عبد الله بن الجراح، أمين هذه الأمة وقائد سرية سيف البحر (جيش الخبط) وأحد العشرة المبشرين بالجنة (البخاري ٣٧٤٤).", u: "/sahaba-hub" },
    "سلمان الفارسي": { k: "صحابي جليل", d: "أبو عبد الله سلمان الفارسي رضي الله عنه، رحل طويلًا طلبًا للحق حتى أسلم بالمدينة، وأشار بحفر الخندق سنة ٥هـ.", u: "/ghazwa-khandaq" },
    "مصعب بن عمير": { k: "صحابي · أول سفير", d: "أرسله النبي ﷺ إلى المدينة بعد بيعة العقبة الأولى يقرئهم القرآن ويفقههم، واستُشهد يوم أُحد سنة ٣هـ.", u: "/bab-14-aqaba" },
    "أم سلمة": { k: "أم المؤمنين", d: "هند بنت أبي أمية رضي الله عنها؛ صاحبة المشورة الحكيمة يوم الحديبية (البخاري ٢٧٣١) ومن فقيهات أمهات المؤمنين.", u: "/family-tree" },
    "النجاشي": { k: "ملك الحبشة العادل", d: "أصحمة ملك الحبشة الذي آوى المهاجرين المستضعفين وأسلم، وصلّى عليه النبي ﷺ صلاة الغائب يوم موته (البخاري ١٢٤٥).", u: "/bab-09-habasha" },
    "سعد بن معاذ": { k: "سيد الأوس", d: "أسلم على يد مصعب بن عمير فأسلمت داره كلها، وحكّمه بنو قريظة فحكم فيهم بحكم الله، واهتزّ عرش الرحمن لموته (البخاري ٣٨٠٣).", u: "/ghazwa-banu-qurayza" },
    "مسجد قباء": { k: "موضع · المدينة", d: "أول مسجد بُني في الإسلام عند قدوم النبي ﷺ المدينة مهاجرًا، وهو المسجد الذي أُسس على التقوى.", u: "/bab-16-masjid" },
    "صلح الحديبية": { k: "حدث · ٦ هـ", d: "عهد صلح لعشر سنين بين النبي ﷺ وقريش في ذي القعدة ٦هـ، سمّاه القرآن فتحًا مبينًا ومهّد لانتشار الإسلام.", u: "/ghazwa-hudaybiya" },
    "شعب أبي طالب": { k: "موضع · مكة", d: "الشِّعب الذي حوصر فيه بنو هاشم وبنو المطلب نحو ثلاث سنين أثناء مقاطعة قريش قبل الهجرة.", u: "/bab-10-muqataa" }
  };

  if (!document.getElementById("v9-gloss-css")) {
    const st = document.createElement("style");
    st.id = "v9-gloss-css";
    st.textContent = `
.kh-gloss-term{all:unset;cursor:pointer;border-bottom:1.5px dotted #b87e22;color:inherit;font-weight:700}
.kh-gloss-pop{position:fixed;bottom:24px;right:20px;z-index:1120;max-width:360px;width:calc(100vw - 40px);background:#fffefa;color:#112921;border:1.5px solid #0b493e;border-radius:16px;padding:1rem 1.15rem;box-shadow:0 16px 38px rgba(11,73,62,.25);direction:rtl}
.kh-gloss-pop .kg-k{font-size:.76rem;font-weight:800;padding:.15rem .6rem;border-radius:999px;background:#e6f4ed;color:#0b493e}
.kh-gloss-pop .kg-x{border:0;background:transparent;font-size:1.1rem;cursor:pointer;color:#0b493e}
.kh-gloss-pop .kg-t{display:block;font-family:'Amiri',serif;font-size:1.25rem;color:#0b493e;margin-bottom:.25rem}
.kh-gloss-pop .kg-a{display:inline-block;padding:.34rem .85rem;border-radius:999px;background:#0b493e;color:#fff!important;text-decoration:none;font-weight:700;font-size:.82rem}
@media (max-width:860px){.kh-gloss-pop{bottom:82px;right:14px;left:14px;width:auto;max-width:none}}
html[data-theme="dark"] .kh-gloss-pop{background:#132520;color:#e7f3ed;border-color:#4fb393}
html[data-theme="dark"] .kh-gloss-pop .kg-k{background:#19382f;color:#8be4c5}
html[data-theme="dark"] .kh-gloss-pop .kg-t,html[data-theme="dark"] .kh-gloss-pop .kg-x{color:#8be4c5}`;
    document.head.append(st);
  }

  const stripDiac = s => String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "");
  const toDiacPattern = term => [...term].map(ch => ch === " " ? "\\s+" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[\\u064B-\\u065F\\u0670\\u0640]*").join("");
  const keys = Object.keys(TERMS).sort((a, b) => b.length - a.length);
  const rx = new RegExp("(" + keys.map(toDiacPattern).join("|") + ")", "g");
  const seen = new Set();

  const paras = [...host.querySelectorAll("p")].filter(p => !p.closest("header,nav,form,.kh-share-bar,.toolbar,.readhead"));
  for (const p of paras) {
    if (seen.size >= keys.length) break;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (n.parentElement && n.parentElement.closest("a,button,code,script,style")) continue;
      if (rx.test(n.nodeValue)) textNodes.push(n);
      rx.lastIndex = 0;
    }
    for (const tn of textNodes) {
      let changed = false;
      const frag = document.createDocumentFragment();
      let last = 0, m;
      rx.lastIndex = 0;
      const str = tn.nodeValue;
      while ((m = rx.exec(str))) {
        const matched = m[1];
        const canon = stripDiac(matched).replace(/\s+/g, " ");
        if (!TERMS[canon] || seen.has(canon)) continue;
        seen.add(canon);
        changed = true;
        if (m.index > last) frag.append(document.createTextNode(str.slice(last, m.index)));
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kh-gloss-term";
        btn.textContent = matched;
        btn.dataset.term = canon;
        frag.append(btn);
        last = m.index + matched.length;
      }
      if (changed) {
        if (last < str.length) frag.append(document.createTextNode(str.slice(last)));
        tn.parentNode.replaceChild(frag, tn);
      }
    }
  }

  let pop = null;
  host.addEventListener("click", e => {
    const b = e.target.closest(".kh-gloss-term");
    if (!b) return;
    const info = TERMS[b.dataset.term];
    if (!info) return;
    if (!pop) {
      pop = document.createElement("div");
      pop.className = "kh-gloss-pop";
      document.body.append(pop);
    }
    pop.hidden = false;
    pop.replaceChildren();
    const top = document.createElement("div");
    top.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.35rem";
    const sp = document.createElement("span"); sp.className = "kg-k"; sp.textContent = info.k;
    const xb = document.createElement("button"); xb.type = "button"; xb.className = "kg-x"; xb.textContent = "✕"; xb.onclick = () => { pop.hidden = true; };
    top.append(sp, xb);
    const st = document.createElement("strong"); st.className = "kg-t"; st.textContent = b.dataset.term;
    const dp = document.createElement("p"); dp.style.cssText = "margin:0 0 .6rem;font-size:.89rem;line-height:1.75"; dp.textContent = info.d;
    const lnk = document.createElement("a"); lnk.className = "kg-a"; lnk.href = info.u; lnk.textContent = "اقرأ التفصيل الكامل ←";
    pop.append(top, st, dp, lnk);
  });
})();
