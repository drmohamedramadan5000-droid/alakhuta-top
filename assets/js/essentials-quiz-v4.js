"use strict";
/* Essentials Pillar («ما لا يسع المسلم جهله») — v4 Engine (144 essentials lessons: 20x5 + 30 Hadith + 14 Seerah)
   - Strict sequential gating across ALL 7 branches (6 open branches incl. 30-lesson Hadith + Track-1 Seerah 14 lessons)
   - Dynamic card footers ("يُفتح بعد الدرس السابق 🔒" vs "ابدأ الدرس ←" vs "راجع الدرس ✓") + toast click interceptor
   - Pass rule: >= 3/5 (60%) unlocks the next lesson immediately
   - Hidden Retry Bank B (5 brand-new questions) ONLY opens if the student fails Bank A (< 3/5)! */
(() => {
  const ESS_PREFIX = "khuta:ess:v1:";
  const T1_PREFIX = "khuta:academy:v2:";
  const STREAK_KEY = "khuta:streak:v1";
  const MISTAKES_KEY = "khuta:mistakes:v1";
  const PASS_RATIO = 0.6;
  const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);

  const makeSeq = (prefix, count) =>
    Array.from({ length: count }, (_, i) => `${prefix}-${String(i + 1).padStart(2, "0")}`);

  const SEQUENCES = {
    "ma-la-yasa-aqidah": makeSeq("ess-aqidah", 20),
    "ma-la-yasa-salah": makeSeq("ess-salah", 20),
    "ma-la-yasa-zakat": makeSeq("ess-zakat", 20),
    "ma-la-yasa-siyam": makeSeq("ess-siyam", 20),
    "ma-la-yasa-riba": makeSeq("ess-riba", 20),
    "ma-la-yasa-hadith": makeSeq("ess-hadith", 30),
    "ma-la-yasa-seerah": makeSeq("unit-t1", 14),
  };

  const T1_SLUGS = {
    "unit-t1-01": "lesson-t1-01-ismuhu-nasabuhu",
    "unit-t1-02": "lesson-t1-02-mawliduhu",
    "unit-t1-03": "lesson-t1-03-tufulatuhu",
    "unit-t1-04": "lesson-t1-04-sadiq-amin-khadija",
    "unit-t1-05": "lesson-t1-05-bad-al-wahy",
    "unit-t1-06": "lesson-t1-06-dawa-makka",
    "unit-t1-07": "lesson-t1-07-hijra-madina",
    "unit-t1-08": "lesson-t1-08-bina-mujtama",
    "unit-t1-09": "lesson-t1-09-fath-makka",
    "unit-t1-10": "lesson-t1-10-hajjat-wada-wafat",
    "unit-t1-11": "lesson-t1-11-zawjatuhu-awladuhu",
    "unit-t1-12": "lesson-t1-12-akhlaquhu-shamailuhu",
    "unit-t1-13": "lesson-t1-13-quran-muajizatuhu",
    "unit-t1-14": "lesson-t1-14-mahabbatuhu-iqtida",
  };

  const urlOf = id => "/" + (T1_SLUGS[id] || id);

  const isLocalPreview = () =>
    (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
    /[?&]_qa_preview=1\b/.test(location.search);

  function branchOf(unitId) {
    for (const [br, seq] of Object.entries(SEQUENCES)) {
      if (seq.includes(unitId)) return br;
    }
    return null;
  }

  function prevOf(unitId) {
    for (const seq of Object.values(SEQUENCES)) {
      const i = seq.indexOf(unitId);
      if (i > 0) return seq[i - 1];
      if (i === 0) return null;
    }
    return null;
  }

  function getRec(unitId) {
    try {
      if (unitId.startsWith("unit-t1-")) {
        return JSON.parse(localStorage.getItem(T1_PREFIX + unitId) || "null");
      }
      return JSON.parse(localStorage.getItem(ESS_PREFIX + unitId) || "null");
    } catch {
      return null;
    }
  }

  function saveRec(unitId, rec) {
    try {
      localStorage.setItem(ESS_PREFIX + unitId, JSON.stringify(rec));
    } catch {}
  }

  function isPassed(unitId) {
    const rec = getRec(unitId);
    return !!(rec && rec.passed);
  }

  function isLocked(unitId) {
    if (!unitId) return false;
    const prev = prevOf(unitId);
    if (!prev) return false;
    return !isPassed(prev);
  }

  function firstUnlockedOf(branchSlug) {
    const seq = SEQUENCES[branchSlug];
    if (!seq) return null;
    return seq.find(id => !isPassed(id) && !isLocked(id)) || seq[0];
  }

  function touchStreak() {
    try {
      const d = new Date();
      const today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const st = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"days":0,"last":""}');
      if (st.last !== today) {
        const y = new Date(Date.now() - 86400000);
        const yStr = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
        st.days = st.last === yStr ? (st.days || 0) + 1 : 1;
        st.last = today;
        localStorage.setItem(STREAK_KEY, JSON.stringify(st));
      }
    } catch {}
  }

  function saveMistake(unitId, qText, reason, source) {
    try {
      const mList = JSON.parse(localStorage.getItem(MISTAKES_KEY) || "[]");
      const keyId = unitId + ":" + qText.slice(0, 40);
      if (qText && !mList.some(x => x && x.id === keyId)) {
        mList.unshift({
          id: keyId,
          unit: unitId,
          url: location.pathname,
          q: qText,
          reason: reason || "",
          source: source || "",
          due: Date.now() + 3 * 86400000,
          interval: 3,
        });
        localStorage.setItem(MISTAKES_KEY, JSON.stringify(mList.slice(0, 80)));
      }
    } catch {}
  }

  function shuffleOptions(form) {
    form.querySelectorAll("fieldset").forEach(fs => {
      const wrap = fs.querySelector(".ess-opts");
      if (!wrap) return;
      const labels = Array.from(wrap.querySelectorAll("label.ess-opt"));
      for (let i = labels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = labels[i];
        labels[i] = labels[j];
        labels[j] = tmp;
      }
      labels.forEach(l => wrap.appendChild(l));
    });
  }

  function notifyLocked(targetId) {
    const br = branchOf(targetId);
    const openId = br ? firstUnlockedOf(br) : null;
    const msg = "هذا الدرس مغلق 🔒 — اجتز الدرس السابق (٣ من ٥) لفتحه.";
    const openUrl = openId ? urlOf(openId) : "";
    const openLabel = openId ? "اذهب للدرس المفتوح ←" : "";
    if (window.KhutaAcademyToast) {
      window.KhutaAcademyToast(msg, openUrl, openLabel);
    } else if (openUrl) {
      location.href = openUrl;
    }
  }

  function bindCardInterceptor() {
    if (window.__khutaEssCardClickBound) return;
    window.__khutaEssCardClickBound = true;
    document.addEventListener("click", ev => {
      const a = ev.target.closest(".ess-card.is-locked a.card-link");
      if (!a || isLocalPreview()) return;
      const card = a.closest(".ess-card");
      const statusEl = card && card.querySelector("[data-ess-status]");
      const id = statusEl ? statusEl.dataset.essStatus : "";
      if (id && isLocked(id)) {
        ev.preventDefault();
        notifyLocked(id);
      }
    });
  }

  function refreshProgressUI() {
    document.querySelectorAll("[data-ess-status]").forEach(el => {
      const id = el.dataset.essStatus;
      const rec = getRec(id);
      const locked = isLocked(id);
      const card = el.closest(".ess-card");
      const ctaSpan = card ? card.querySelector("footer span:first-child") : null;
      el.classList.remove("is-pass", "is-try", "is-locked");
      if (card) card.classList.remove("is-locked", "is-pass");

      if (rec && rec.passed) {
        el.textContent = "اجتاز ✓";
        el.classList.add("is-pass");
        if (card) card.classList.add("is-pass");
        if (ctaSpan) ctaSpan.textContent = "راجع الدرس ✓";
      } else if (locked) {
        el.textContent = "مغلق 🔒";
        el.classList.add("is-locked");
        if (card) card.classList.add("is-locked");
        if (ctaSpan) ctaSpan.textContent = "يُفتح بعد الدرس السابق 🔒";
      } else if (rec && rec.attempts > 0) {
        el.textContent = "قيد التعلّم";
        el.classList.add("is-try");
        if (ctaSpan) ctaSpan.textContent = "تابع الدرس ←";
      } else {
        el.textContent = "مفتوح";
        if (ctaSpan) ctaSpan.textContent = "ابدأ الدرس ←";
      }
    });

    document.querySelectorAll("[data-ess-group]").forEach(box => {
      const ids = (box.dataset.essGroup || "").split(/\s+/).filter(Boolean);
      const done = ids.filter(isPassed).length;
      const prog = box.querySelector("progress");
      if (prog) {
        prog.max = ids.length || 1;
        prog.value = done;
      }
      const info = box.querySelector(".ess-prog-info");
      if (info) {
        const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
        const unitWord = (ids.length >= 3 && ids.length <= 10) ? "دروس" : "درسًا";
        info.textContent = "أنجزت " + ar(done) + " من " + ar(ids.length) + " " + unitWord + " (" + ar(pct) + "٪)";
      }
      const resume = box.querySelector(".ess-resume");
      if (resume && ids.length > 0) {
        const firstId = ids[0];
        const br = branchOf(firstId);
        if (done === ids.length) {
          resume.textContent = "أتممت هذا القسم ✓ — راجع الدروس";
          resume.href = urlOf(firstId);
        } else if (br) {
          const nxt = ids.find(id => !isPassed(id) && !isLocked(id)) || firstUnlockedOf(br);
          const idx = ids.indexOf(nxt) + 1;
          if (nxt) resume.href = urlOf(nxt);
          resume.textContent = done > 0
            ? "تابع من الدرس " + ar(idx > 0 ? idx : 1) + " ←"
            : "ابدأ الدرس ١ ←";
        } else if (done > 0) {
          resume.textContent = "تابع التعلّم ←";
        }
      }
    });

    // Update bottom next-lesson gate on active lesson page
    const article = document.querySelector("article[data-ess-lesson]");
    if (article) {
      const unitId = article.dataset.essLesson;
      const nextEl = document.querySelector("[data-ess-next-link]");
      const lockedNote = document.getElementById("ess-next-locked-note");
      if (nextEl) {
        const passed = isPassed(unitId);
        const allowBypass = isLocalPreview();
        if (passed || allowBypass) {
          nextEl.hidden = false;
          nextEl.removeAttribute("aria-disabled");
          if (lockedNote) lockedNote.hidden = true;
        } else {
          nextEl.hidden = true;
          nextEl.setAttribute("aria-disabled", "true");
          if (lockedNote) lockedNote.hidden = false;
        }
      }
    }
  }

  function applyLockGate() {
    const article = document.querySelector("article[data-ess-lesson]");
    if (!article) return;
    const unitId = article.dataset.essLesson;
    const branchSlug = article.dataset.essBranch || branchOf(unitId);
    const gate = document.getElementById("ess-lock-gate");
    const body = document.getElementById("ess-lesson-body");
    if (!gate || !body) return;

    if (!isLocalPreview() && isLocked(unitId)) {
      const target = firstUnlockedOf(branchSlug) || (SEQUENCES[branchSlug] && SEQUENCES[branchSlug][0]);
      const seq = SEQUENCES[branchSlug] || [];
      const curNum = seq.indexOf(unitId) + 1;
      const tgtNum = target ? seq.indexOf(target) + 1 : 1;
      body.hidden = true;
      gate.hidden = false;
      gate.setAttribute("role", "alert");
      gate.replaceChildren();

      const badge = document.createElement("span");
      badge.className = "ess-badge is-locked";
      badge.textContent = "درس مغلق مؤقتًا 🔒";
      const h2 = document.createElement("h2");
      h2.textContent = "لا يُفتح الدرس " + ar(curNum) + " حتى تجتاز الدرس السابق";
      const p = document.createElement("p");
      p.textContent = "اجتز اختبار الدرس السابق (٣ إجابات صحيحة من ٥) ليُفتح هذا الدرس تلقائيًا.";
      const actions = document.createElement("div");
      actions.className = "ess-gate-actions";
      if (target) {
        const go = document.createElement("a");
        go.className = "ess-submit-btn";
        go.href = urlOf(target);
        go.textContent = "اذهب إلى الدرس " + ar(tgtNum) + " المفتوح الآن ←";
        actions.appendChild(go);
      }
      if (branchSlug) {
        const back = document.createElement("a");
        back.className = "ess-retry";
        back.href = "/" + branchSlug;
        back.textContent = "عرض فهرس هذا العلم";
        actions.appendChild(back);
      }
      gate.append(badge, h2, p, actions);
      return;
    }

    body.hidden = false;
    gate.hidden = true;
  }

  function initQuizzes() {
    const article = document.querySelector("article[data-ess-lesson]");
    if (!article) return;
    const unitId = article.dataset.essLesson;
    const formA = article.querySelector('form[data-ess-quiz][data-ess-bank="a"]');
    const formB = article.querySelector('form[data-ess-quiz][data-ess-bank="b"]');
    const forms = [formA, formB].filter(Boolean);
    if (!forms.length) return;

    const initRec = getRec(unitId);
    function showBank(which, shouldShuffle = false) {
      forms.forEach(f => {
        const isTarget = f.dataset.essBank === which;
        f.hidden = !isTarget;
        if (isTarget) {
          clearFeedback(f);
          f.reset();
          if (shouldShuffle) shuffleOptions(f);
          f.scrollIntoView({ behavior: "smooth", block: "start" });
          const first = f.querySelector('input[type="radio"]');
          if (first) first.focus({ preventScroll: true });
        }
      });
      const tag = document.getElementById("ess-active-bank-tag");
      if (tag) {
        tag.textContent = which === "b"
          ? "المجموعة (ب) — ٥ أسئلة جديدة فُتحت بعد المحاولة السابقة"
          : "المجموعة (أ) — ٥ أسئلة أساسية";
        tag.classList.toggle("is-bank-b", which === "b");
      }
    }

    function clearFeedback(form) {
      form.querySelectorAll("fieldset").forEach(fs => {
        fs.removeAttribute("data-result");
        const fb = fs.querySelector(".ess-fb");
        if (fb) fb.hidden = true;
      });
      const outcome = form.querySelector(".ess-outcome");
      if (outcome) {
        outcome.hidden = true;
        outcome.replaceChildren();
        outcome.classList.remove("is-pass", "is-fail");
      }
      const retryBtn = form.querySelector(".ess-retry");
      if (retryBtn) retryBtn.hidden = true;
    }

    if (formB && initRec && !initRec.passed && initRec.activeBank === "b") {
      formA.hidden = true;
      formB.hidden = false;
      const tag = document.getElementById("ess-active-bank-tag");
      if (tag) {
        tag.textContent = "المجموعة (ب) — ٥ أسئلة جديدة فُتحت بعد المحاولة السابقة";
        tag.classList.add("is-bank-b");
      }
    } else if (formB) {
      formA.hidden = false;
      formB.hidden = true;
    }

    forms.forEach(form => {
      const bank = form.dataset.essBank || "a";
      const nextUrl = form.dataset.nextUrl || "";
      const nextLabel = form.dataset.nextLabel || "انتقل للدرس التالي ←";
      const groups = Array.from(form.querySelectorAll("fieldset"));
      const outcome = form.querySelector(".ess-outcome");
      const retryBtn = form.querySelector(".ess-retry");

      form.addEventListener("change", () => {
        if (outcome && !outcome.hidden) clearFeedback(form);
      });

      form.addEventListener("submit", ev => {
        ev.preventDefault();
        const missing = groups.find(fs => !fs.querySelector('input[type="radio"]:checked'));
        if (missing) {
          if (outcome) {
            outcome.hidden = false;
            outcome.className = "ess-outcome is-fail";
            outcome.textContent = "اختر إجابة لكل سؤال من الأسئلة الخمسة قبل التصحيح.";
            outcome.focus();
          }
          missing.querySelector('input[type="radio"]')?.focus();
          return;
        }

        let score = 0;
        const total = groups.length;
        const need = Math.ceil(total * PASS_RATIO);

        groups.forEach(fs => {
          const checked = fs.querySelector('input[type="radio"]:checked');
          const correct = fs.querySelector('input[data-correct="1"]');
          const right = !!(checked && correct && checked === correct);
          if (right) score++;
          fs.dataset.result = right ? "pass" : "review";

          let fb = fs.querySelector(".ess-fb");
          if (!fb) {
            fb = document.createElement("p");
            fb.className = "ess-fb";
            fs.appendChild(fb);
          }
          fb.hidden = false;
          fb.replaceChildren();
          const b = document.createElement("strong");
          b.textContent = right ? "إجابة صحيحة ✓ " : "الإجابة الصحيحة: ";
          fb.appendChild(b);
          if (!right && correct) {
            const ansSpan = correct.closest("label")?.querySelector("span")?.textContent?.trim() || "";
            fb.appendChild(document.createTextNode("«" + ansSpan + "». "));
          }
          const reason = fs.dataset.reason || "";
          if (reason) fb.appendChild(document.createTextNode(reason));
          const src = fs.dataset.source || "";
          if (src) {
            const sm = document.createElement("small");
            sm.className = "ess-fb-src";
            sm.textContent = " — المصدر: " + src;
            fb.appendChild(sm);
          }
          if (!right) {
            const qText = fs.querySelector("legend")?.textContent?.trim() || "";
            saveMistake(unitId, qText, reason, src);
          }
        });

        const passed = score >= need;
        const prev = getRec(unitId) || { passed: false, best: 0, last: 0, attempts: 0, date: null, activeBank: "a" };
        const nextBank = passed ? bank : (bank === "a" && formB ? "b" : "a");
        saveRec(unitId, {
          passed: !!prev.passed || passed,
          best: Math.max(prev.best || 0, score),
          last: score,
          attempts: (prev.attempts || 0) + 1,
          date: passed && !prev.passed ? new Date().toISOString().slice(0, 10) : prev.date,
          activeBank: nextBank,
        });
        if (passed) touchStreak();

        if (outcome) {
          outcome.hidden = false;
          outcome.className = "ess-outcome " + (passed ? "is-pass" : "is-fail");
          outcome.replaceChildren();
          const msg = document.createElement("p");
          msg.style.margin = "0";
          const st = document.createElement("strong");
          if (passed) {
            st.textContent = "مبارك! نتيجتك " + ar(score) + " من " + ar(total) + " — اجتزت الدرس بنجاح وفُتح لك الدرس التالي تلقائيًا!";
          } else if (bank === "a" && formB) {
            st.textContent = "نتيجتك " + ar(score) + " من " + ar(total) + " — المطلوب للاجتياز " + ar(need) + " من " + ar(total) + " (٦٠٪). لم يُفتح الدرس التالي بعد؛ راجع التوضيحات أعلاه ثم افتح ٥ أسئلة بديلة جديدة!";
          } else {
            st.textContent = "نتيجتك " + ar(score) + " من " + ar(total) + " — المطلوب للاجتياز " + ar(need) + " من " + ar(total) + " (٦٠٪). راجع التوضيحات أعلاه ثم ابدأ جولة إعادة جديدة بترتيب مختلف.";
          }
          msg.appendChild(st);
          outcome.appendChild(msg);

          if (passed && nextUrl) {
            const a = document.createElement("a");
            a.href = nextUrl;
            a.className = "ess-next-btn";
            a.textContent = nextLabel;
            outcome.appendChild(a);
          } else if (!passed) {
            const sw = document.createElement("button");
            sw.type = "button";
            sw.className = "ess-next-btn ess-switch-bank";
            if (bank === "a" && formB) {
              sw.textContent = "🔄 افتح ٥ أسئلة جديدة (المجموعة ب) ←";
              sw.addEventListener("click", () => showBank("b", true));
            } else {
              sw.textContent = "🔄 جولة إعادة بأسئلة مُعاد ترتيبها ←";
              sw.addEventListener("click", () => showBank("a", true));
            }
            outcome.appendChild(sw);
          }
          outcome.focus();
        }
        if (retryBtn) retryBtn.hidden = true;
        refreshProgressUI();
      });
    });
  }

  function boot() {
    bindCardInterceptor();
    applyLockGate();
    initQuizzes();
    refreshProgressUI();
  }

  window.addEventListener("pageshow", () => { applyLockGate(); refreshProgressUI(); });
  window.addEventListener("storage", () => { applyLockGate(); refreshProgressUI(); });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
