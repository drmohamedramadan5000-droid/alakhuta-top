"use strict";
/* Academy v8 Engine (Strict Lock Toast + Clean State Badges):
   - 4 independent open-entry levels (T1, T2 Kids, T3 Intermediate, T4 Advanced)
   - Exactly 5 questions per attempt (sliced cleanly from authored banks A/B)
   - Pass = 3 of 5 (60%) -> unlocks next lesson in the same level
   - Fail (< 3/5) -> fresh 5 new questions from alternate bank / next window */
(async () => {
  const PASS_RATIO = 0.6;
  const QUIZ_SIZE = 5;
  const fmt = n => new Intl.NumberFormat("ar-EG").format(n);
  const arDigits = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  const SEQUENCES = [
    ["unit-t1-01","unit-t1-02","unit-t1-03","unit-t1-04","unit-t1-05","unit-t1-06","unit-t1-07","unit-t1-08","unit-t1-09","unit-t1-10","unit-t1-11","unit-t1-12","unit-t1-13","unit-t1-14"],
    Array.from({length:15},(_,i)=>"unit-t2-"+String(i+1).padStart(2,"0")+"-young"),
    Array.from({length:15},(_,i)=>"unit-t2-"+String(i+1).padStart(2,"0")+"-older"),
    ["unit-t3l1-01","unit-t3l1-02","unit-t3l1-03","unit-t3l1-04","unit-t3l1-05","unit-t3l1-06","unit-t3l1-07","unit-t3l1-08","unit-t3l1-09","unit-t3l1-10","unit-t3l1-11","unit-t3l2-01","unit-t3l2-02","unit-t3l2-03","unit-t3l2-04","unit-t3l2-05","unit-t3l2-06","unit-t3l2-07","unit-t3l2-08","unit-t3l2-09","unit-t3l2-10","unit-t3l2-11","unit-t3l2-12"],
    Array.from({length:60},(_,i)=>"unit-t4-"+String(i+1).padStart(2,"0"))
  ];
  const PAGE = id => "lesson-" + id.replace(/^unit-/, "") + ".html";
  const PAGE_OVERRIDE = {
    "unit-t1-01":"lesson-t1-01-ismuhu-nasabuhu.html","unit-t1-02":"lesson-t1-02-mawliduhu.html","unit-t1-03":"lesson-t1-03-tufulatuhu.html",
    "unit-t1-04":"lesson-t1-04-sadiq-amin-khadija.html","unit-t1-05":"lesson-t1-05-bad-al-wahy.html","unit-t1-06":"lesson-t1-06-dawa-makka.html",
    "unit-t1-07":"lesson-t1-07-hijra-madina.html","unit-t1-08":"lesson-t1-08-bina-mujtama.html","unit-t1-09":"lesson-t1-09-fath-makka.html",
    "unit-t1-10":"lesson-t1-10-hajjat-wada-wafat.html","unit-t1-11":"lesson-t1-11-zawjatuhu-awladuhu.html","unit-t1-12":"lesson-t1-12-akhlaquhu-shamailuhu.html",
    "unit-t1-13":"lesson-t1-13-quran-muajizatuhu.html","unit-t1-14":"lesson-t1-14-mahabbatuhu-iqtida.html",
    "unit-t2-01-young":"lesson-t2-01-makkah-kaaba-7-9.html","unit-t2-01-older":"lesson-t2-01-makkah-kaaba-10-12.html","unit-t2-02-young":"lesson-t2-02-yatim-7-9.html","unit-t2-02-older":"lesson-t2-02-yatim-10-12.html","unit-t2-03-young":"lesson-t2-03-amin-7-9.html","unit-t2-03-older":"lesson-t2-03-amin-10-12.html","unit-t2-04-young":"lesson-t2-04-khadija-wahy-7-9.html","unit-t2-04-older":"lesson-t2-04-khadija-wahy-10-12.html","unit-t2-05-young":"lesson-t2-05-dawa-makkah-7-9.html","unit-t2-05-older":"lesson-t2-05-dawa-makkah-10-12.html","unit-t2-06-young":"lesson-t2-06-hijra-habasha-7-9.html","unit-t2-06-older":"lesson-t2-06-hijra-habasha-10-12.html","unit-t2-07-young":"lesson-t2-07-sabr-7-9.html","unit-t2-07-older":"lesson-t2-07-sabr-10-12.html","unit-t2-08-young":"lesson-t2-08-isra-miraj-7-9.html","unit-t2-08-older":"lesson-t2-08-isra-miraj-10-12.html","unit-t2-09-young":"lesson-t2-09-hijra-madinah-7-9.html","unit-t2-09-older":"lesson-t2-09-hijra-madinah-10-12.html","unit-t2-10-young":"lesson-t2-10-masjid-muakhah-7-9.html","unit-t2-10-older":"lesson-t2-10-masjid-muakhah-10-12.html","unit-t2-11-young":"lesson-t2-11-badr-uhud-khandaq-7-9.html","unit-t2-11-older":"lesson-t2-11-badr-uhud-khandaq-10-12.html","unit-t2-12-young":"lesson-t2-12-hudaybiya-7-9.html","unit-t2-12-older":"lesson-t2-12-hudaybiya-10-12.html","unit-t2-13-young":"lesson-t2-13-fath-makkah-7-9.html","unit-t2-13-older":"lesson-t2-13-fath-makkah-10-12.html","unit-t2-14-young":"lesson-t2-14-hajjat-wada-7-9.html","unit-t2-14-older":"lesson-t2-14-hajjat-wada-10-12.html","unit-t2-15-young":"lesson-t2-15-seerah-hayati-7-9.html","unit-t2-15-older":"lesson-t2-15-seerah-hayati-10-12.html",
    "unit-t3l1-01":"lesson-t3l1-01-ibrahim-ismail-kaaba.html","unit-t3l1-02":"lesson-t3l1-02-makka-quraysh.html","unit-t3l1-03":"lesson-t3l1-03-mawlid-nasha.html",
    "unit-t3l1-04":"lesson-t3l1-04-shabab-khadija.html","unit-t3l1-05":"lesson-t3l1-05-hira-bad-wahy.html","unit-t3l1-06":"lesson-t3l1-06-awail-muaminin-jahriya.html",
    "unit-t3l1-07":"lesson-t3l1-07-adha-habasha.html","unit-t3l1-08":"lesson-t3l1-08-muqataa-am-huzn.html","unit-t3l1-09":"lesson-t3l1-09-taif.html",
    "unit-t3l1-10":"lesson-t3l1-10-isra-miraj.html","unit-t3l1-11":"lesson-t3l1-11-bayata-aqaba.html",
    "unit-t3l2-01":"lesson-t3l2-01-hijra.html","unit-t3l2-02":"lesson-t3l2-02-quba-masjid.html","unit-t3l2-03":"lesson-t3l2-03-muakhah.html",
    "unit-t3l2-04":"lesson-t3l2-04-badr.html","unit-t3l2-05":"lesson-t3l2-05-uhud.html","unit-t3l2-06":"lesson-t3l2-06-khandaq-ahzab.html",
    "unit-t3l2-07":"lesson-t3l2-07-hudaybiya.html","unit-t3l2-08":"lesson-t3l2-08-khaybar.html","unit-t3l2-09":"lesson-t3l2-09-fath-makkah.html",
    "unit-t3l2-10":"lesson-t3l2-10-hunayn-taif.html","unit-t3l2-11":"lesson-t3l2-11-tabuk-wufud.html","unit-t3l2-12":"lesson-t3l2-12-hajjat-al-wada-wafat.html"
  };
  for (let i = 1; i <= 60; i++) PAGE_OVERRIDE["unit-t4-"+String(i).padStart(2,"0")] = "lesson-t4c-"+String(i).padStart(2,"0")+".html";
  const pageOf = id => PAGE_OVERRIDE[id] || PAGE(id);

  async function hydrateProgressFromServer() {
    try {
      const meRes = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      if (!meRes.ok) return;
      const me = await meRes.json();
      if (!me.user) return;
      const local = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const m = key && key.match(/^khuta:academy:v2:(unit-.+)$/);
        if (m) { try { local[m[1]] = JSON.parse(localStorage.getItem(key) || "null"); } catch {} }
      }
      if (Object.keys(local).length) {
        await fetch("/api/progress", {
          method: "POST", credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ records: local })
        }).catch(() => {});
      }
      const progressRes = await fetch("/api/progress", { credentials: "same-origin", cache: "no-store" });
      if (!progressRes.ok) return;
      const data = await progressRes.json();
      for (const track of (data.tracks || [])) {
        for (const lesson of (track.lessons || [])) {
          const key = "khuta:academy:v2:" + lesson.unitId;
          let old = null;
          try { old = JSON.parse(localStorage.getItem(key) || "null"); } catch {}
          const passed = !!old?.passed || lesson.state === "passed";
          const bestValues = [old?.best, lesson.best].filter(Number.isFinite);
          localStorage.setItem(key, JSON.stringify({
            passed,
            best: bestValues.length ? Math.max(...bestValues) : null,
            last: Number.isFinite(lesson.last) ? lesson.last : (old?.last ?? null),
            attempts: Math.max(old?.attempts || 0, lesson.attempts || 0),
            date: lesson.passedAt || old?.date || null,
            lastBank: lesson.lastBank || old?.lastBank || null
          }));
        }
      }
    } catch {}
  }

  if (document.querySelector('form[data-unit="true"]')) await hydrateProgressFromServer();

  const prevOf = id => {
    for (const seq of SEQUENCES) {
      const i = seq.indexOf(id);
      if (i > 0) return seq[i - 1];
      if (i === 0) return null;
    }
    return null;
  };
  const nextOf = id => {
    for (const seq of SEQUENCES) {
      const i = seq.indexOf(id);
      if (i >= 0 && i + 1 < seq.length) return seq[i + 1];
    }
    return null;
  };

  const memory = new Map();
  function record(id) {
    if (memory.has(id)) return memory.get(id);
    let rec = null;
    try {
      rec = JSON.parse(localStorage.getItem("khuta:academy:v2:" + id) || "null");
      if (!rec && localStorage.getItem("khuta:academy:v1:" + id) === "1")
        rec = {passed: true, best: null, last: null, attempts: 0, date: null, lastBank: null};
    } catch { rec = null; }
    memory.set(id, rec);
    return rec;
  }
  const passed = id => !!(record(id) && record(id).passed);
  const locked = id => {
    if (!id || id.startsWith("unit-t2-")) return false;
    const p = prevOf(id);
    return !!(p && !passed(p));
  };
  function save(id, rec) {
    memory.set(id, rec);
    try { localStorage.setItem("khuta:academy:v2:" + id, JSON.stringify(rec)); return true; }
    catch { return false; }
  }

  // Show clear banner when user is redirected from a locked lesson (?locked=1)
  if (/[?&]locked=1\b/.test(location.search) && !document.getElementById("kh-locked-banner")) {
    const host = document.querySelector("main .study, main .section3, main") || document.body;
    const banner = document.createElement("div");
    banner.id = "kh-locked-banner";
    banner.setAttribute("role", "alert");
    banner.style.cssText = "margin:0 0 1rem;padding:.95rem 1.15rem;border-radius:14px;background:#fff8e6;border:1.5px solid #c98a2c;color:#4f3409;font-size:.95rem;line-height:1.75;font-weight:600";
    banner.textContent = "🔒 الدرس التالي مغلق حتى تجتاز اختبار هذا الدرس بالأسفل (٣ من ٥).";
    host.prepend(banner);
  }

  const forms = Array.from(document.querySelectorAll("[data-grade]"));
  const unitForm = forms.find(f => f.dataset.unit === "true");
  const thisUnit = unitForm ? unitForm.dataset.grade : null;
  if (thisUnit && locked(thisUnit)) {
    location.replace(pageOf(prevOf(thisUnit)).replace(/\.html$/, "") + "?locked=1");
    return;
  }

  // Show only one active bank at a time on Academy lessons (clean UX: 5 questions, switch to Bank B on retry!)
  const bankB = thisUnit ? forms.find(f => f.dataset.grade === thisUnit + "-b") : null;
  let activeBankName = "a";
  if (thisUnit && bankB && unitForm) {
    const rec = record(thisUnit);
    if (rec && !rec.passed && rec.lastBank === "a") activeBankName = "b";
    const secA = unitForm.closest("section.quiz");
    const secB = bankB.closest("section.quiz");
    function showActiveBank(which) {
      activeBankName = which;
      const showA = which === "a";
      unitForm.hidden = !showA;
      bankB.hidden = showA;
      if (secA && secB && secA !== secB) {
        secA.hidden = !showA;
        secB.hidden = showA;
        const hB = secB.querySelector("h2");
        if (hB && !showA) hB.textContent = "اختبر فهمك — ٥ أسئلة جديدة (المجموعة ب)";
      }
      const bDetails = bankB.closest("details");
      if (bDetails) bDetails.open = !showA;
    }
    showActiveBank(activeBankName);
    window.__khutaSwitchBank = showActiveBank;
  }

  function refresh() {
    document.querySelectorAll("[data-group]").forEach(box => {
      const units = box.dataset.group.split(" ");
      const count = units.filter(passed).length;
      box.hidden = false;
      const prog = box.querySelector("progress");
      if (prog) prog.value = count;
      const info = box.querySelector(".prog-info");
      if (info) info.textContent = "الدروس المجتازة " + fmt(count) + " من " + fmt(units.length);
      const next = units.find(unit => !passed(unit) && !locked(unit));
      const link = box.querySelector(".resume");
      if (link) {
        link.hidden = !next;
        if (next) {
          link.href = pageOf(next);
          link.textContent = count ? "تابع التعلّم ←" : "ابدأ الدرس الأول ←";
        }
      }
    });
    document.querySelectorAll(".unit[data-id]").forEach(row => {
      const id = row.dataset.id;
      const state = row.querySelector(".unit-state");
      const link = row.querySelector("a");
      row.classList.remove("is-locked", "is-pass");
      if (link) link.removeAttribute("data-kh-locked");
      if (!state) return;
      if (passed(id)) {
        state.textContent = "اجتاز ✓";
        row.classList.add("is-pass");
      } else if (locked(id)) {
        state.textContent = "مغلق 🔒";
        row.classList.add("is-locked");
        if (link) link.setAttribute("data-kh-locked", "1");
      } else if (record(id) && record(id).attempts > 0) {
        state.textContent = "قيد التعلّم";
      } else {
        state.textContent = "مفتوح";
      }
      if (state.textContent) state.removeAttribute("aria-hidden");
    });
  }
  function firstOpenInSeqOf(id) {
    for (const seq of SEQUENCES) {
      if (seq.includes(id)) return seq.find(u => !passed(u) && !locked(u)) || seq[0];
    }
    return null;
  }
  if (!window.__khutaAcadLockClickBound) {
    window.__khutaAcadLockClickBound = true;
    document.addEventListener("click", ev => {
      const a = ev.target.closest(".unit[data-id].is-locked a");
      if (!a) return;
      const row = a.closest(".unit[data-id]");
      const id = row && row.dataset.id;
      if (!id || !locked(id)) return;
      ev.preventDefault();
      const openId = firstOpenInSeqOf(id);
      const url = openId ? "/" + pageOf(openId).replace(/\.html$/, "") : "";
      const msg = "هذا الدرس مغلق 🔒 — يجب اجتياز الدرس السابق (٣ من ٥) أولًا.";
      if (window.KhutaAcademyToast) {
        window.KhutaAcademyToast(msg, url, "اذهب للدرس المفتوح ←");
      } else if (url) {
        location.href = url;
      }
    });
  }
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", () => { memory.clear(); refresh(); });
  refresh();

  forms.forEach(form => {
    const allGroups = Array.from(form.querySelectorAll("fieldset"));
    const result = form.querySelector(".outcome");
    const retry = form.querySelector(".retry");
    const grade = form.dataset.grade || "";
    const unit = grade.replace(/-b$/, "");
    const bank = grade.endsWith("-b") ? "b" : "a";
    const isTrackedUnit = /^unit-t[1-4]/.test(unit);

    // Preserve original legend text so we can cleanly number visible questions ١..٥
    allGroups.forEach(g => {
      const lg = g.querySelector("legend");
      if (lg && !lg.dataset.origText) lg.dataset.origText = lg.textContent.replace(/^[٠-٩0-9]+\s*[.\-–:)]\s*/, "").trim();
    });

    const radioLabels = allGroups.map(group => Array.from(group.querySelectorAll("label"))
      .filter(label => label.querySelector('input[type="radio"]')));

    let activeIndices = allGroups.slice(0, isTrackedUnit ? QUIZ_SIZE : allGroups.length).map((_, i) => i);
    let shuffleAttempt = null;
    let submitted = false;

    function applySlice(indices) {
      activeIndices = indices;
      const set = new Set(indices);
      allGroups.forEach((g, idx) => {
        const vis = set.has(idx);
        g.hidden = !vis;
        g.querySelectorAll("input").forEach(inp => { inp.disabled = !vis; if (!vis) inp.checked = false; });
      });
      indices.forEach((origIdx, pos) => {
        const lg = allGroups[origIdx]?.querySelector("legend");
        if (lg && lg.dataset.origText) lg.textContent = arDigits(pos + 1) + ". " + lg.dataset.origText;
      });
      form.dispatchEvent(new Event("change", { bubbles: true }));
    }

    // Apply 5-question rule immediately on load for all Academy tracked lessons!
    if (isTrackedUnit && allGroups.length > QUIZ_SIZE) {
      const rec = record(unit);
      const localAlt = rec && (rec.attempts || 0) >= 2 && allGroups.length >= QUIZ_SIZE * 2;
      applySlice(localAlt ? [allGroups.length - 5, allGroups.length - 4, allGroups.length - 3, allGroups.length - 2, allGroups.length - 1] : [0, 1, 2, 3, 4]);
    } else if (isTrackedUnit) {
      applySlice(allGroups.map((_, i) => i));
    }

    function beginAttempt() {
      if (!isTrackedUnit) return;
      const counts = allGroups.map(group => group.querySelectorAll('input[type="radio"]').length);
      submitted = false;
      fetch("/api/attempts/start", {
        method: "POST", credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ unitId: unit, bank, counts })
      }).then(res => res.ok ? res.json() : null).then(data => {
        if (!data || submitted || !Array.isArray(data.perms)) return;
        const qIdx = Array.isArray(data.qIndices) ? data.qIndices : allGroups.map((_, i) => i);
        if (data.perms.length !== qIdx.length) return;
        applySlice(qIdx);
        qIdx.forEach((origIdx, pos) => {
          const perm = data.perms[pos];
          const labels = radioLabels[origIdx];
          if (!Array.isArray(perm) || !labels || perm.length !== labels.length) return;
          const parent = labels[0].parentNode;
          const anchor = labels[labels.length - 1].nextSibling;
          perm.forEach(original => parent.insertBefore(labels[original], anchor));
        });
        shuffleAttempt = typeof data.attemptId === "string" ? data.attemptId : null;
      }).catch(() => {});
    }
    beginAttempt();
    form.__khutaBeginAttempt = beginAttempt;

    function clear() {
      allGroups.forEach(group => {
        const reason = group.querySelector(".reason");
        if (reason) reason.hidden = true;
        group.removeAttribute("data-result");
      });
      if (result) result.textContent = "";
      if (retry) retry.hidden = true;
    }
    form.addEventListener("change", clear);
    form.addEventListener("reset", () => {
      clear();
      if (isTrackedUnit && window.__khutaSwitchBank && bankB && !passed(unit)) {
        const other = bank === "a" ? "b" : "a";
        window.__khutaSwitchBank(other);
        const otherForm = other === "a" ? unitForm : bankB;
        if (otherForm && otherForm.__khutaBeginAttempt) otherForm.__khutaBeginAttempt();
        otherForm?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      beginAttempt();
      const first = form.querySelector("input:not(:disabled)");
      if (first) first.focus();
    });

    function showFeedback(group, right, correctIndex, reasonText = "", sourceText = "") {
      group.dataset.result = right ? "pass" : "review";
      let reason = group.querySelector(".reason");
      if (!reason) {
        reason = document.createElement("p");
        reason.className = "reason";
        group.append(reason);
      }
      reason.hidden = false;
      reason.replaceChildren();
      const strong = document.createElement("b");
      strong.textContent = right ? "إجابة صحيحة." : "الإجابة الصحيحة هي: ";
      reason.append(strong);
      if (!right) {
        const correctInput = Array.from(group.querySelectorAll('input[type="radio"]'))
          .find(input => Number(input.value) === Number(correctIndex));
        const label = correctInput?.closest("label");
        const answer = label?.querySelector("span")?.textContent?.trim() || label?.textContent?.trim() || "";
        reason.append(document.createTextNode(" «" + answer + "»."));
      }
      if (reasonText) reason.append(document.createTextNode(" " + reasonText));
      if (sourceText) {
        const small = document.createElement("small");
        small.className = "qsource";
        small.textContent = " المصدر: " + sourceText;
        reason.append(small);
      }
    }

    async function postServerAttempt(uId, bk, answers, attemptId) {
      const key = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2));
      const res = await fetch("/api/attempts", {
        method: "POST", credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ unitId: uId, bank: bk, answers, attemptId, idempotencyKey: key, qIndices: activeIndices })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const error = new Error(data.message || "تعذر تصحيح الاختبار على الخادم.");
        error.status = res.status;
        throw error;
      }
      return data;
    }

    form.addEventListener("submit", async event => {
      event.preventDefault();
      submitted = true;
      const groups = activeIndices.map(i => allGroups[i]).filter(Boolean);
      const missing = groups.find(g => !g.querySelector("input:checked"));
      if (missing) {
        result.textContent = "اختر إجابة لكل سؤال من الأسئلة الخمسة قبل التصحيح.";
        missing.querySelector("input")?.focus();
        return;
      }

      if (!isTrackedUnit) {
        const answers = groups.map(g => Number(g.querySelector("input:checked").value));
        const submit = form.querySelector("button[type=submit]");
        if (submit) submit.disabled = true;
        try {
          const resp = await fetch("/api/recap", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ unit: grade, answers }) });
          if (!resp.ok) throw Error();
          const data = await resp.json();
          groups.forEach((g, i) => { let m = data.mistakes.find(x => x.q === i); showFeedback(g, !m, m?.correct ?? answers[i], m?.reason || ""); });
          result.textContent = "نتيجتك " + fmt(data.score) + " من " + fmt(data.total) + " · هذا التدريب لا يدخل في تقدّم الأكاديمية.";
          if (retry) retry.hidden = false;
        } catch { result.textContent = "تعذر الاتصال بخدمة التصحيح. لم تُسجّل محاولة."; }
        finally { if (submit) submit.disabled = false; }
        result.focus(); return;
      }

      const answers = groups.map(g => Number(g.querySelector("input:checked").value));
      const displayed = groups.map(group => Array.from(group.querySelectorAll('input[type="radio"]')).indexOf(group.querySelector("input:checked")));
      const hasClientKeys = groups.every(g => !!g.querySelector('input[data-correct="1"]'));
      const serverOnly = isTrackedUnit && !hasClientKeys;
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      let serverResult = null, score = 0, total = groups.length, isPass = false;
      try {
        serverResult = await postServerAttempt(unit, bank, shuffleAttempt ? displayed : answers, shuffleAttempt);
      } catch (error) {
        if (serverOnly) {
          if (error.status === 401) {
            result.textContent = "سجّل الدخول مجانًا لحفظ تقدّمك وتصحيح الاختبار (٥ أسئلة — النجاح من ٣/٥). ";
            const a = document.createElement("a");
            a.href = "/login?next=" + encodeURIComponent(location.pathname);
            a.className = "button";
            a.textContent = "تسجيل الدخول ←";
            result.append(a);
          } else {
            result.textContent = navigator.onLine === false ? "أنت غير متصل بالإنترنت حاليًا." : error.message;
          }
          result.focus();
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
      }

      if (serverResult) {
        try {
          // 1. Update Learning Streak
          const todayS = new Date().toISOString().slice(0, 10);
          const stk = JSON.parse(localStorage.getItem("khuta:streak:v1") || '{"days":0,"last":""}');
          if (stk.last !== todayS) {
            const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
            stk.days = stk.last === yest ? (stk.days || 0) + 1 : 1;
            stk.last = todayS;
            localStorage.setItem("khuta:streak:v1", JSON.stringify(stk));
          }
          // 2. Save Mistakes for Spaced-Repetition Review tab in /progress
          if (Array.isArray(serverResult.mistakes) && serverResult.mistakes.length) {
            const mList = JSON.parse(localStorage.getItem("khuta:mistakes:v1") || "[]");
            for (const mk of serverResult.mistakes) {
              const qIdx = Number(mk.q || 0);
              const qText = groups[qIdx]?.querySelector("legend")?.textContent?.trim() || "";
              const keyId = unit + ":" + qText.slice(0, 40);
              if (qText && !mList.some(x => x.id === keyId)) {
                mList.unshift({ id: keyId, unit, url: location.pathname, q: qText, reason: mk.reason || "", source: mk.source || "", due: Date.now() + 3*86400000, interval: 3 });
              }
            }
            localStorage.setItem("khuta:mistakes:v1", JSON.stringify(mList.slice(0, 80)));
          }
        } catch {}
        score = Number(serverResult.score);
        total = Number(serverResult.total);
        isPass = !!serverResult.passed;
        const mistakes = new Map((serverResult.mistakes || []).map(m => [Number(m.q), m]));
        groups.forEach((group, i) => {
          const mistake = mistakes.get(i);
          const selected = Number(group.querySelector("input:checked").value);
          showFeedback(group, !mistake, mistake ? mistake.correct : selected, mistake?.reason || "", mistake?.source || "");
        });
      } else {
        let missingKey = false;
        groups.forEach(group => {
          const correctInput = group.querySelector('input[data-correct="1"]');
          if (!correctInput) { missingKey = true; return; }
          const right = group.querySelector("input:checked").value === correctInput.value;
          if (right) score++;
          showFeedback(group, right, correctInput.value, group.querySelector(".reason")?.textContent?.trim() || "", "");
        });
        if (missingKey) {
          result.textContent = "سجّل الدخول لتصحيح الاختبار على الخادم.";
          result.focus();
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
        isPass = score >= Math.ceil(total * PASS_RATIO);
      }

      const need = serverResult?.need || Math.ceil(total * PASS_RATIO);
      let message = "نتيجتك " + fmt(score) + " من " + fmt(total) + ". ";
      const prev = record(unit) || { passed: false, best: null, last: null, attempts: 0, date: null, lastBank: null };
      const countAttempt = !(serverResult && serverResult.duplicate);
      save(unit, {
        passed: !!prev.passed || isPass,
        best: Math.max(prev.best == null ? 0 : prev.best, score),
        last: score,
        attempts: (prev.attempts || 0) + (countAttempt ? 1 : 0),
        date: isPass && !prev.passed ? new Date().toISOString().slice(0, 10) : prev.date,
        lastBank: bank
      });

      if (isPass) {
        const nxt = nextOf(unit);
        message += "مبارك! اجتزت الدرس بنجاح. ";
        if (nxt) {
          const link = document.createElement("a");
          link.href = pageOf(nxt);
          link.className = "button";
          link.style.marginRight = ".6rem";
          link.textContent = "انتقل للدرس التالي ←";
          result.textContent = message;
          result.append(link);
        } else {
          result.textContent = message;
        }
      } else if (prev.passed) {
        result.textContent = message + "هذه محاولة تدريب؛ اجتيازك السابق ثابت.";
      } else {
        result.textContent = message + "المطلوب للنجاح " + fmt(need) + " من " + fmt(total) + " (٦٠٪). راجع الإجابات ثم اضغط «إعادة بـ ٥ أسئلة جديدة».";
        if (retry) retry.textContent = "أعد المحاولة بـ ٥ أسئلة جديدة ←";
      }

      refresh();
      if (retry) retry.hidden = false;
      result.focus();
      if (submitBtn) submitBtn.disabled = false;
    });
  });

  const lookup = document.querySelector(".lookup");
  if (lookup) {
    const input = lookup.querySelector("input");
    const filter = lookup.querySelector("select");
    const items = Array.from(document.querySelectorAll(".entry"), el => ({
      el, text: (typeof normalizeArabic === "function" ? normalizeArabic : s => String(s || "").toLowerCase())(el.textContent + " " + el.dataset.extra)
    }));
    const summary = document.querySelector("#matches");
    function search() {
      const fn = typeof normalizeArabic === "function" ? normalizeArabic : s => String(s || "").toLowerCase();
      const terms = fn(input.value.trim()).split(/\s+/).filter(Boolean);
      let found = 0;
      items.forEach(({el, text}) => {
        const match = (!filter.value || filter.value === el.dataset.kind) && terms.every(term => text.includes(term));
        el.hidden = !match;
        if (match) found++;
      });
      summary.textContent = found ? "المواد المعروضة " + fmt(found) + " من " + fmt(items.length) : "لا توجد نتيجة.";
    }
    lookup.hidden = false;
    input.addEventListener("input", search);
    filter.addEventListener("change", search);
    search();
  }
})();
/* V10-W6-STREAK-SR-START */
;(()=>{
  // Same keys the quiz handler writes, so streak and mistakes never diverge.
  const STREAK_KEY='khuta:streak:v1';
  const MISTAKES_KEY='khuta:mistakes:v1';
  const esc=v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const safeHref=v=>{const s=String(v==null?'':v).trim();return (/^(\/(?!\/)|https?:\/\/)/i.test(s)&&!/["'<>]/.test(s))?s:'#';};
  const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const recordStreak=()=>{
    try{
      const st=JSON.parse(localStorage.getItem(STREAK_KEY)||'{"days":0,"last":""}');
      const t=todayISO();
      if(st.last===t) return st;
      const y=new Date(Date.now()-86400000);
      const yISO=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
      st.days=(st.last===yISO)?(st.days+1):1;
      st.last=t;
      localStorage.setItem(STREAK_KEY,JSON.stringify(st));
      return st;
    }catch(e){return {days:0,last:''};}
  };
  // Mistakes are saved once, by the quiz handler above, using the server's
  // {q, reason, source} fields plus the question text from the page.
  if(!window.__khW6Hooked && window.fetch){
    window.__khW6Hooked=true;
    const origFetch=window.fetch.bind(window);
    window.fetch=async function(input,init){
      const res=await origFetch(input,init);
      try{
        const url=typeof input==='string'?input:(input&&input.url||'');
        if(url.includes('/api/attempts') && !url.includes('/start') && init && init.method==='POST' && res.ok){
          const clone=res.clone();
          const data=await clone.json().catch(()=>null);
          if(data && typeof data.score==='number') recordStreak();
        }
      }catch(e){}
      return res;
    };
  }
  const mountWidgets=()=>{
    const host=document.getElementById('kh-w6-study-hub');
    if(!host) return;
    let st={days:0,last:''}, mistakes=[];
    try{st=JSON.parse(localStorage.getItem(STREAK_KEY)||'{"days":0,"last":""}');}catch(e){}
    try{mistakes=JSON.parse(localStorage.getItem(MISTAKES_KEY)||'[]');}catch(e){}
    if(!Array.isArray(mistakes)) mistakes=[];
    const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
    const due=mistakes.filter(m=>m&&!m.mastered);
    const items=due.slice(0,6).map(m=>{
      const key=String(m.id||m.key||'');
      const title=esc(m.title||m.unit||m.unitId||'');
      const reason=m.reason?('<small>'+esc(m.reason)+'</small>'):'';
      return '<li><div><strong>'+title+'</strong> — '+esc(m.q||'')+reason+'</div><div class="kh-w6-mact"><a href="'+esc(safeHref(m.url||''))+'">راجع الدرس ←</a><button type="button" data-master-key="'+esc(key)+'">أُتقِن ✓</button></div></li>';
    }).join('');
    const sunnahApi=window.KhutaSunnahChallenge;
    let sunnahCard='';
    if(sunnahApi){
      const sObj=sunnahApi.getTodaySunnah();
      const sSt=sunnahApi.loadState();
      const sDone=sunnahApi.isDoneToday(sSt);
      const tIso=todayISO();
      const yD=new Date(Date.now()-86400000);
      const yIso=yD.getFullYear()+'-'+String(yD.getMonth()+1).padStart(2,'0')+'-'+String(yD.getDate()).padStart(2,'0');
      const curD=(sSt.last===tIso||sSt.last===yIso)?sSt.days:0;
      sunnahCard='<div class="kh-w6-card"><h3>🌿 تحدي سُنة اليوم</h3>'+
        '<p class="kh-w6-big">'+ar(curD)+' '+(curD>=3&&curD<=10?'أيام متتالية':'يوم متتالٍ')+'</p>'+
        '<p class="kh-w6-sub"><strong>'+esc(sObj.t)+'</strong> — '+esc(sObj.d)+' <small>('+esc(sObj.s)+')</small></p>'+
        '<div class="kh-w6-mact" style="margin-top:10px">'+
          '<button type="button" id="kh-sc-hub-btn" style="background:'+(sDone?'#1b8354':'#0d5042')+';border-color:'+(sDone?'#1b8354':'#0d5042')+'">'+(sDone?'طبّقتُها اليوم ✓':'☐ طبّقتُها اليوم')+'</button>'+
          '<a href="/sunan-adhkar">كل السنن ←</a>'+
        '</div>'+
        '<p class="kh-w6-sub" style="margin-top:6px"><small>أطول سلسلة: '+ar(sSt.best||0)+' يوم · الإجمالي: '+ar(sSt.total||0)+' سُنة</small></p>'+
      '</div>';
    }
    host.innerHTML='<div class="kh-w6-grid">'+
      '<div class="kh-w6-card"><h3>🔥 سلسلتك اليومية (هدف ٥ دقائق)</h3><p class="kh-w6-big">'+ar(st.days||0)+' '+(st.days>=3&&st.days<=10?'أيام متتالية':'يوم متتالٍ')+'</p><p class="kh-w6-sub">أتمّ اختبار درس واحد يوميًا للحفاظ على سلسلتك التعليمية.</p></div>'+
      sunnahCard+
      '<div class="kh-w6-card"><h3>🔁 راجع أخطاءك (التكرار المتباعد)</h3>'+
      (due.length
        ? '<p class="kh-w6-sub">لديك <strong>'+ar(due.length)+'</strong> سؤالًا أخطأت فيها سابقًا وتستحق المراجعة:</p><p style="margin:6px 0 10px"><button type="button" id="kh-w6-drill-btn" style="padding:7px 14px;border-radius:999px;border:0;background:#b87e22;color:#fff;font:inherit;font-size:.86rem;font-weight:800;cursor:pointer">🎯 ابدأ جلسة مراجعة سريعة لأخطائي ('+ar(due.length)+')</button></p><ul class="kh-w6-mlist">'+items+'</ul>'
        : '<p class="kh-w6-sub">رائع! لا توجد أخطاء معلّقة للمراجعة حاليًا. كل سؤال تخطئ فيه في اختبارات الدروس سيُحفظ هنا تلقائيًا لمراجعته بعد ٣ أيام ثم أسبوع.</p>')+
      '</div></div>';
    const drillBtn=host.querySelector('#kh-w6-drill-btn');
    if(drillBtn && due.length){
      drillBtn.addEventListener('click',()=>{
        let idx=0;
        const ov=document.createElement('div');
        ov.style.cssText='position:fixed;inset:0;z-index:1300;background:rgba(7,22,18,.72);display:flex;align-items:center;justify-content:center;padding:1rem';
        const dlg=document.createElement('div');
        dlg.style.cssText='background:#fffefa;color:#142a22;max-width:560px;width:100%;border-radius:18px;border:2px solid #c9963b;padding:1.35rem 1.45rem;direction:rtl;box-shadow:0 22px 55px rgba(0,0,0,.38)';
        ov.appendChild(dlg); document.body.appendChild(ov);
        const close=()=>{ov.remove();mountWidgets();};
        ov.addEventListener('click',e=>{if(e.target===ov)close();});
        function showCard(){
          const list=JSON.parse(localStorage.getItem(MISTAKES_KEY)||'[]').filter(m=>m&&!m.mastered);
          if(!list.length){dlg.innerHTML='<h3 style="margin:0 0 .6rem;color:#0d5042">🎉 أحسنت! راجعت وأتقنت كل أخطائك!</h3><button type="button" id="dr-x" style="padding:.5rem 1.1rem;border:0;border-radius:999px;background:#0d5042;color:#fff;font:inherit;font-weight:700;cursor:pointer">إغلاق</button>';dlg.querySelector('#dr-x').onclick=close;return;}
          if(idx>=list.length) idx=0;
          const cur=list[idx]; const key=String(cur.id||cur.key||'');
          dlg.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem"><strong style="color:#9a6518">🎯 بطاقة مراجعة '+ar(idx+1)+' / '+ar(list.length)+'</strong><button type="button" id="dr-x" style="border:0;background:transparent;font-size:1.2rem;cursor:pointer">✕</button></div>'+
            '<p style="font-size:.84rem;color:#52695f;margin:0 0 .35rem">'+esc(cur.title||cur.unit||'')+'</p>'+
            '<h3 style="margin:0 0 .8rem;font-family:Amiri,serif;font-size:1.35rem;color:#0d5042;line-height:1.6">'+esc(cur.q||'')+'</h3>'+
            '<div id="dr-ans" hidden style="padding:.85rem 1rem;border-radius:12px;background:#f3faf6;border-right:4px solid #0d5042;margin-bottom:.85rem;line-height:1.85"><strong>التوضيح والمصدر:</strong> '+esc(cur.reason||'راجع الدرس لتثبيت الإجابة الصحيحة.')+(cur.source?' <small>('+esc(cur.source)+')</small>':'')+'</div>'+
            '<div style="display:flex;flex-wrap:wrap;gap:.5rem">'+
              '<button type="button" id="dr-rev" style="padding:.5rem 1rem;border-radius:999px;border:1px solid #0d5042;background:#0d5042;color:#fff;font:inherit;font-weight:700;cursor:pointer">👁 أظهر التصحيح</button>'+
              '<button type="button" id="dr-ok" style="padding:.5rem 1rem;border-radius:999px;border:0;background:#1b8354;color:#fff;font:inherit;font-weight:700;cursor:pointer">✓ أتقنتُه الآن</button>'+
              '<button type="button" id="dr-nxt" style="padding:.5rem 1rem;border-radius:999px;border:1px solid #c5d6ce;background:#fff;color:#0d5042;font:inherit;font-weight:700;cursor:pointer">التالي ←</button>'+
            '</div>';
          dlg.querySelector('#dr-x').onclick=close;
          dlg.querySelector('#dr-rev').onclick=()=>{dlg.querySelector('#dr-ans').hidden=false;};
          dlg.querySelector('#dr-nxt').onclick=()=>{idx++;showCard();};
          dlg.querySelector('#dr-ok').onclick=()=>{
            try{const all=JSON.parse(localStorage.getItem(MISTAKES_KEY)||'[]').filter(x=>String(x.id||x.key||'')!==key);localStorage.setItem(MISTAKES_KEY,JSON.stringify(all));}catch(e){}
            showCard();
          };
        }
        showCard();
      });
    }
    const scBtn=host.querySelector('#kh-sc-hub-btn');
    if(scBtn&&sunnahApi){
      scBtn.addEventListener('click',()=>{sunnahApi.toggleToday();mountWidgets();});
    }
    host.querySelectorAll('[data-master-key]').forEach(btn=>{
      btn.addEventListener('click',()=>{
        try{
          const k=btn.dataset.masterKey;
          const all=JSON.parse(localStorage.getItem(MISTAKES_KEY)||'[]').filter(x=>String(x.id||x.key||'')!==k);
          localStorage.setItem(MISTAKES_KEY,JSON.stringify(all));
          mountWidgets();
        }catch(e){}
      });
    });
  };
  document.addEventListener('kh:sunnah-updated',mountWidgets);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountWidgets); else mountWidgets();
})();
/* V10-W6-STREAK-SR-END */
