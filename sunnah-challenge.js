"use strict";
/* تحدي سُنة اليوم العملية — ٣٠ سُنة نبوية موثّقة بالصحيحين مع سلسلة متابعة محلية */
(() => {
  if (window.__khSunnahChallengeInit) return;
  window.__khSunnahChallengeInit = true;

  const KEY = "khuta:sunnah-streak:v1";
  const arNum = n => new Intl.NumberFormat("ar-EG-u-nu-arab").format(n);
  const todayISO = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const yestISO = () => {
    const d = new Date(Date.now() - 86400000);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  const SUNAN_30 = [
    { t: "السواك عند دخول البيت", d: "ابدأ دخولك إلى بيتك بالسواك كما كان يفعل النبي ﷺ.", s: "صحيح مسلم ٢٥٣" },
    { t: "ركعتا الضحى", d: "صلِّ ركعتين في وقت الضحى شكرًا لله عن مفاصل بدنك.", s: "صحيح مسلم ٧٢٠" },
    { t: "إفشاء السلام", d: "ألقِ السلام كاملًا على من عرفت ومن لم تعرف اليوم.", s: "صحيح البخاري ١٢" },
    { t: "قول «اللَّهُمَّ صَيِّبًا نَافِعًا» عند المطر", d: "أو استحضار الذكر عند رؤية تقلبات الطقس والريح.", s: "صحيح البخاري ١٠٣٢" },
    { t: "ركعتان بعد الوضوء", d: "توضأ فأحسن الوضوء ثم صلِّ ركعتين مقبلًا بقلبك.", s: "صحيح البخاري ١١٤٩" },
    { t: "«سبحان الله وبحمده» مائة مرة", d: "ردّدها صباحًا أو مساءً لتحُطّ عنك الخطايا.", s: "صحيح البخاري ٦٤٠٥" },
    { t: "المعوذات ومسح الجسد قبل النوم", d: "اجمع كفيك وانفث فيهما بالمعوذات وامسح ما استطعت ثلاثًا.", s: "صحيح البخاري ٥٠١٧" },
    { t: "إماطة الأذى عن الطريق", d: "ارفع اليوم ما يؤذي المارة ولو غصنًا أو حجرًا أو ورقة.", s: "صحيح مسلم ١٩١٤" },
    { t: "وصية «لا تغضب»", d: "امسك نفسك عند أول موقف يغضبك وتوضأ أو اجلس إن كنت قائمًا.", s: "صحيح البخاري ٦١١٦" },
    { t: "الكلمة الطيبة صدقة", d: "طيب خاطر شخص واحد اليوم بكلمة صادقة أو دعاء له.", s: "صحيح البخاري ٢٩٨٩" },
    { t: "التسمية والأكل باليمين", d: "سمِّ الله قبل الطعام وكل بيمينك ومما يليك.", s: "صحيح البخاري ٥٣٧٦" },
    { t: "الحمد بعد الطعام والشراب", d: "قل بعد وجبتك: «الحمد لله كثيرًا طيبًا مباركًا فيه».", s: "صحيح البخاري ٥٤٥٨" },
    { t: "ترديد الأذان ثم الصلاة على النبي ﷺ", d: "قل مثل ما يقول المؤذن ثم صلِّ على النبي ﷺ وسل الله له الوسيلة.", s: "صحيح مسلم ٣٨٤" },
    { t: "آية الكرسي عقب الصلاة", d: "اقرأ آية الكرسي دُبر كل صلاة مكتوبة.", s: "صحيح البخاري ٥٠١٠ (الفضل في النوم)" },
    { t: "صلاة ركعتين قبل الفجر", d: "حافظ على سنة الفجر؛ فهي خير من الدنيا وما فيها.", s: "صحيح مسلم ٧٢٥" },
    { t: "دعاء دخول الخلاء والخروج منه", d: "قدّم رجلك اليسرى عند الدخول واستعذ بالله، وقل «غفرانك» عند الخروج.", s: "صحيح البخاري ١٤٢" },
    { t: "ذكر الله عند الاستيقاظ", d: "قل حين تستيقظ: «الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور».", s: "صحيح البخاري ٦٣١٢" },
    { t: "الاستغفار سبعين مرة أو مائة", d: "اقتدِ بكثرة استغفاره ﷺ وتوبته في اليوم والليلة.", s: "صحيح البخاري ٦٣٠٧" },
    { t: "تفقّد جارٍ أو قريبٍ برسالة طيبة", d: "صل رحمك أو اسأل عن جارك ولو باتصال قصير.", s: "صحيح البخاري ٦٠١٨" },
    { t: "الشرب جالسًا والتنفس ثلاثًا", d: "اشرب الماء على ثلاث دفعات خارج الإناء مع التسمية والحمد.", s: "صحيح البخاري ٥٦٣١" },
    { t: "التبشير والتيسير لا التعسير", d: "يسّر على أهلك وزملائك اليوم ولا تعنّف في معاملة.", s: "صحيح البخاري ٦٩" },
    { t: "الصدقة ولو بالقليل", d: "تصدق اليوم ولو بمبلغ يسير أو إطعام طائر أو مساعدة محتاج.", s: "صحيح البخاري ١٤١٧" },
    { t: "حفظ اللسان «قل خيرًا أو اصمت»", d: "توقّف قبل نشر أو قول ما لا نفع فيه أو ما فيه غيبة.", s: "صحيح البخاري ٦٠١٨" },
    { t: "تسبيح فاطمة قبل النوم", d: "قل عند المنام: سبحان الله ٣٣، الحمد لله ٣٣، الله أكبر ٣٤.", s: "صحيح البخاري ٣٧٠٥" },
    { t: "المصافحة ببشاشة وطلاقة وجه", d: "القِ إخوانك وأهلك بوجه طلق ومصافحة دافئة.", s: "صحيح مسلم ٢٦٢٦" },
    { t: "خدمة الأهل في البيت", d: "شارك أهلك في شأن من شؤون البيت كما كان ﷺ في مهنة أهله.", s: "صحيح البخاري ٦٧٦" },
    { t: "إحسان الظن وحِفظ السر", d: "لا تتجسس ولا تظن سوءًا ولا تُفشِ سرًا أُئتمنت عليه.", s: "صحيح البخاري ٦٠٦٤" },
    { t: "الصلاة على النبي ﷺ عشر مرات فأكثر", d: "أكثر من الصلاة على الحبيب المصطفى ﷺ لتصلي الله عليك بها عشرًا.", s: "صحيح مسلم ٤٠٨" },
    { t: "النوم على الشق الأيمن", d: "توضأ قبل النوم واضطجع على شقك الأيمن مستحضرًا دعاء النوم.", s: "صحيح البخاري ٢٤٧" },
    { t: "ملاطفة الصغار والرحمة بهم", d: "ابتسم لطفل في بيتك أو أسرته ولاطفه كما كان يفعل ﷺ.", s: "صحيح البخاري ٥٩٩٧" }
  ];

  const getTodaySunnah = () => {
    const idx = Math.floor(Date.now() / 86400000) % SUNAN_30.length;
    return { idx, ...SUNAN_30[idx] };
  };

  const loadState = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          days: Number(raw.days) || 0,
          best: Number(raw.best) || 0,
          last: String(raw.last || ""),
          total: Number(raw.total) || 0,
          history: Array.isArray(raw.history) ? raw.history.slice(-60) : []
        };
      }
    } catch {}
    return { days: 0, best: 0, last: "", total: 0, history: [] };
  };

  const saveState = st => {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
    return st;
  };

  const isDoneToday = (st = loadState()) => st.last === todayISO();

  const toggleToday = () => {
    const st = loadState();
    const t = todayISO();
    if (st.last === t) {
      return st; // Keep completion stable once logged for the day
    }
    const y = yestISO();
    st.days = st.last === y ? (st.days + 1) : 1;
    st.best = Math.max(st.best || 0, st.days);
    st.last = t;
    st.total = (st.total || 0) + 1;
    if (!st.history.includes(t)) st.history.push(t);
    saveState(st);
    document.dispatchEvent(new CustomEvent("kh:sunnah-updated", { detail: st }));
    return st;
  };

  function injectCSS() {
    if (document.getElementById("kh-sc-css")) return;
    const st = document.createElement("style");
    st.id = "kh-sc-css";
    st.textContent = `
.kh-schal-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.48rem;margin-top:.65rem;padding-top:.65rem;border-top:1px dashed #d7e2db}
.kh-schal-btn{display:inline-flex;align-items:center;gap:.35rem;padding:.4rem .92rem;border-radius:999px;border:0;background:#0b493e;color:#fff;font:inherit;font-size:.84rem;font-weight:800;cursor:pointer;transition:transform .12s,background .15s}
.kh-schal-btn:hover{filter:brightness(1.08)}
.kh-schal-btn.done{background:#1b8354;cursor:default}
.kh-schal-pill{display:inline-flex;align-items:center;gap:.25rem;padding:.24rem .68rem;border-radius:999px;background:#fbf2dd;color:#7a4e0c;font-size:.8rem;font-weight:800}
.kh-schal-share{padding:.34rem .78rem;border-radius:999px;border:1px solid #c98a2c;background:#fffaf0;color:#6e4710;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer}
html[data-theme="dark"] .kh-schal-bar{border-top-color:#2a4f44}
html[data-theme="dark"] .kh-schal-pill{background:#332813;color:#f5d58b}
html[data-theme="dark"] .kh-schal-share{background:#2d2312;border-color:#a57b2f;color:#f6dca0}
`;
    document.head.appendChild(st);
  }

  function buildWidget(compact) {
    injectCSS();
    const s = getTodaySunnah();
    const wrap = document.createElement("div");
    wrap.className = "kh-schal-bar";
    wrap.setAttribute("data-kh-sunnah-widget", "1");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kh-schal-btn";

    const streak = document.createElement("span");
    streak.className = "kh-schal-pill";

    const shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "kh-schal-share";
    shareBtn.textContent = "🖼️ بطاقة إنجاز";

    const render = () => {
      const st = loadState();
      const done = isDoneToday(st);
      btn.textContent = done ? "طبّقتُ سنة اليوم ✓" : "☐ طبّقتُ سنة اليوم";
      btn.classList.toggle("done", done);
      btn.setAttribute("aria-pressed", String(done));
      const dCount = st.last === todayISO() || st.last === yestISO() ? st.days : 0;
      streak.textContent = compact
        ? `🔥 سلسلتك: ${arNum(dCount)} يوم`
        : `🔥 سلسلتك: ${arNum(dCount)} يوم · الأطول: ${arNum(st.best || 0)}`;
    };

    btn.addEventListener("click", () => {
      toggleToday();
      render();
    });
    shareBtn.addEventListener("click", () => {
      const st = loadState();
      const dCount = st.last === todayISO() || st.last === yestISO() ? st.days : 0;
      if (window.KhutaShareCard && window.KhutaShareCard.renderAndShare) {
        window.KhutaShareCard.renderAndShare({
          badge: "تحدي سُنة اليوم العملية · على خطى الحبيب ﷺ",
          title: `أتممتُ سنة اليوم — سلسلة ${arNum(dCount)} يوم`,
          body: `${s.t}: ${s.d}`,
          source: `${s.s} · إجمالي ما طبّقته: ${arNum(st.total || 0)} سنة`,
          filename: "sunnah-challenge"
        });
      }
    });

    document.addEventListener("kh:sunnah-updated", render);
    render();
    wrap.append(btn, streak, shareBtn);
    return wrap;
  }

  function mountAuto() {
    // 1. Homepage #daily-sunnah card
    const dsCard = document.getElementById("daily-sunnah");
    if (dsCard && !dsCard.querySelector("[data-kh-sunnah-widget]")) {
      dsCard.appendChild(buildWidget(false));
    }
    // 2. Daily page sunnah card (#dy-sunnah parent article)
    const dySun = document.getElementById("dy-sunnah");
    if (dySun) {
      const art = dySun.closest("article");
      if (art && !art.querySelector("[data-kh-sunnah-widget]")) {
        art.appendChild(buildWidget(false));
      }
    }
    // 3. Dedicated mount slot (e.g. progress.html or sunan-adhkar.html)
    document.querySelectorAll("[data-sunnah-challenge-slot]").forEach(slot => {
      if (!slot.querySelector("[data-kh-sunnah-widget]")) {
        slot.appendChild(buildWidget(false));
      }
    });
  }

  window.KhutaSunnahChallenge = { SUNAN_30, getTodaySunnah, loadState, isDoneToday, toggleToday, buildWidget };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAuto);
  else mountAuto();
})();
