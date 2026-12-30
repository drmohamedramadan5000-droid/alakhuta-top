"use strict";
/* Academy One-Time Rules Modal + Locked Lesson Toast Helper (v1) */
(() => {
  if (window.__khutaAcademyUiV1) return;
  window.__khutaAcademyUiV1 = true;

  const SEEN_KEY = "khuta_acad_rules_seen_v1";

  function injectStyles() {
    if (document.getElementById("kh-acad-ui-css")) return;
    const st = document.createElement("style");
    st.id = "kh-acad-ui-css";
    st.textContent = `
      dialog#kh-acad-rules-dlg{width:min(92vw,520px);border:2px solid #c9963b;border-radius:20px;padding:0;background:#fffefa;color:#142a22;box-shadow:0 24px 64px rgba(7,28,22,.42);direction:rtl;font-family:inherit;overflow:hidden}
      dialog#kh-acad-rules-dlg::backdrop{background:rgba(7,26,21,.64);backdrop-filter:blur(2px)}
      .kh-ar-head{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:1.05rem 1.25rem;background:linear-gradient(135deg,#0b493c,#135d4d);color:#fff}
      .kh-ar-head h2{margin:0;font-family:'Amiri',serif;font-size:1.3rem;line-height:1.4;color:#fff}
      .kh-ar-close{border:0;background:rgba(255,255,255,.16);color:#fff;width:36px;height:36px;border-radius:999px;font-size:1.1rem;font-weight:800;cursor:pointer;display:grid;place-items:center;flex:none}
      .kh-ar-close:hover{background:rgba(255,255,255,.28)}
      .kh-ar-body{padding:1.2rem 1.35rem}
      .kh-ar-list{margin:0 0 1.1rem;padding:0;list-style:none;display:grid;gap:.7rem}
      .kh-ar-list li{display:flex;gap:.65rem;align-items:flex-start;background:#f4faf7;border:1px solid #d5e5dd;border-radius:12px;padding:.7rem .85rem;font-size:.94rem;line-height:1.7}
      .kh-ar-num{flex:none;width:24px;height:24px;border-radius:999px;background:#0b493c;color:#fff;font-size:.82rem;font-weight:800;display:grid;place-items:center;margin-top:.15rem}
      .kh-ar-foot{display:flex;justify-content:space-between;align-items:center;gap:.75rem;flex-wrap:wrap}
      .kh-ar-note{font-size:.8rem;color:#556b62}
      .kh-ar-ok{border:0;border-radius:999px;background:#0b493c;color:#fff;padding:.65rem 1.35rem;font:inherit;font-size:.95rem;font-weight:800;cursor:pointer}
      .kh-ar-ok:hover{background:#08382e}
      #kh-acad-toast{position:fixed;bottom:calc(74px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);z-index:1600;width:min(92vw,460px);background:#10382f;color:#fff;border:1.5px solid #c9963b;border-radius:16px;padding:.85rem 1rem;box-shadow:0 14px 36px rgba(0,0,0,.32);display:flex;align-items:center;justify-content:space-between;gap:.75rem;direction:rtl;font-size:.9rem;line-height:1.55}
      #kh-acad-toast[hidden]{display:none}
      #kh-acad-toast a{flex:none;background:#c9963b;color:#10221c;font-weight:800;text-decoration:none;border-radius:999px;padding:.38rem .85rem;font-size:.82rem;white-space:nowrap}
      #kh-acad-toast button.kh-toast-x{flex:none;border:0;background:transparent;color:#d6ece4;font-size:1.05rem;cursor:pointer;padding:.15rem .3rem}
      .ess-card.is-locked,.unit.is-locked{opacity:.78}
      .ess-card.is-locked footer span:first-child{color:#805917;font-weight:700}
      .unit.is-locked a{color:#5a6d65}
      .unit.is-locked .unit-state{color:#805917;font-weight:800}
      .unit.is-pass .unit-state{color:#157347;font-weight:800}
      .kh-acad-fold{margin:1.1rem 0;border:1px solid #d2e1d9;border-radius:16px;background:#f8fbf9;overflow:hidden}
      .kh-acad-fold > summary{cursor:pointer;padding:.95rem 1.2rem;font-weight:800;color:#0b493c;font-size:1.02rem;list-style:none;display:flex;align-items:center;justify-content:space-between}
      .kh-acad-fold > summary::-webkit-details-marker{display:none}
      .kh-acad-fold > summary::after{content:"▾";font-size:1rem;color:#0b493c;transition:transform .2s}
      .kh-acad-fold[open] > summary::after{transform:rotate(180deg)}
      .kh-acad-fold > .kh-acad-fold-body{padding:.25rem 1.15rem 1.15rem;border-top:1px dashed #d5e2db}
      .kh-acad-top-acts{display:flex;flex-wrap:wrap;gap:.5rem;margin:.6rem 0 1rem;align-items:center}
      .kh-acad-top-acts a{padding:.42rem .95rem;border-radius:999px;font-size:.86rem;font-weight:700;text-decoration:none;border:1px solid #0b493c;color:#0b493c;background:#fff}
      .kh-acad-top-acts a.is-pri{background:#0b493c;color:#fff}
      html[data-theme="dark"] dialog#kh-acad-rules-dlg{background:#12241f;color:#e6f3ed;border-color:#c9963b}
      html[data-theme="dark"] .kh-ar-list li{background:#172f28;border-color:#294b41;color:#e6f3ed}
      html[data-theme="dark"] .kh-ar-note{color:#a8c7bc}
      html[data-theme="dark"] .kh-acad-fold{background:#132520;border-color:#27473d}
      html[data-theme="dark"] .kh-acad-fold > summary,html[data-theme="dark"] .kh-acad-fold > summary::after{color:#9ce3ca}
      html[data-theme="dark"] .kh-acad-top-acts a{background:#152a23;border-color:#3a6b5c;color:#a8e7cf}
      html[data-theme="dark"] .kh-acad-top-acts a.is-pri{background:#0b493c;color:#fff}
      @media(min-width:900px){#kh-acad-toast{bottom:24px}}
    `;
    document.head.appendChild(st);
  }

  let toastTimer = null;
  window.KhutaAcademyToast = function (msg, actionUrl, actionText) {
    injectStyles();
    let el = document.getElementById("kh-acad-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "kh-acad-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.replaceChildren();
    const span = document.createElement("span");
    span.textContent = msg;
    el.appendChild(span);
    if (actionUrl) {
      const a = document.createElement("a");
      a.href = actionUrl;
      a.textContent = actionText || "اذهب ←";
      el.appendChild(a);
    }
    const x = document.createElement("button");
    x.type = "button";
    x.className = "kh-toast-x";
    x.setAttribute("aria-label", "إغلاق التنبيه");
    x.textContent = "✕";
    x.onclick = () => { el.hidden = true; };
    el.appendChild(x);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 5500);
  };

  function isAcademyPage() {
    const p = location.pathname;
    return /^\/(academy|ma-la-yasa|ess-|lesson-|level-)/.test(p);
  }

  function showOneTimeRulesModal() {
    if (!isAcademyPage()) return;
    try {
      if (localStorage.getItem(SEEN_KEY) === "1") return;
    } catch (e) {
      return;
    }
    injectStyles();
    if (document.getElementById("kh-acad-rules-dlg")) return;

    const dlg = document.createElement("dialog");
    dlg.id = "kh-acad-rules-dlg";
    dlg.setAttribute("aria-labelledby", "kh-ar-title");

    dlg.innerHTML =
      '<div class="kh-ar-head">' +
        '<h2 id="kh-ar-title">نظام الدراسة في الأكاديمية</h2>' +
        '<button type="button" class="kh-ar-close" aria-label="إغلاق">✕</button>' +
      '</div>' +
      '<div class="kh-ar-body">' +
        '<ul class="kh-ar-list">' +
          '<li><span class="kh-ar-num">١</span><span>ادخل مباشرةً إلى العلم أو المستوى الذي يناسب مستواك (لا يُشترط إنهاء مستوى قبل الدخول إلى الآخر).</span></li>' +
          '<li><span class="kh-ar-num">٢</span><span>داخل كل فرع ومسار، الدروس مغلقة بالتدرّج: لا يُفتح الدرس التالي إلا بعد اجتياز اختبار الدرس السابق (<strong>٣ إجابات صحيحة من ٥</strong>).</span></li>' +
          '<li><span class="kh-ar-num">٣</span><span>إذا لم تجتز من المحاولة الأولى، تُفتح لك تلقائيًا <strong>٥ أسئلة جديدة مختلفة</strong> لا تظهر إلا عند الرسوب.</span></li>' +
        '</ul>' +
        '<div class="kh-ar-foot">' +
          '<span class="kh-ar-note">تظهر هذه الرسالة مرة واحدة فقط ولن تتكرر.</span>' +
          '<button type="button" class="kh-ar-ok">فهمت، ابدأ التعلّم ←</button>' +
        '</div>' +
      '</div>';

    const dismiss = () => {
      try { localStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
      if (dlg.open) dlg.close();
      dlg.remove();
    };

    dlg.querySelector(".kh-ar-close").addEventListener("click", dismiss);
    dlg.querySelector(".kh-ar-ok").addEventListener("click", dismiss);
    dlg.addEventListener("cancel", e => {
      e.preventDefault();
      dismiss();
    });
    dlg.addEventListener("click", e => {
      const r = dlg.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside) dismiss();
    });

    document.body.appendChild(dlg);
    try { dlg.showModal(); } catch (e) { dlg.setAttribute("open", ""); }
  }

  function boot() {
    injectStyles();
    showOneTimeRulesModal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
