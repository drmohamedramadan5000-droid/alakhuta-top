"use strict";
/* Essentials Pillar («ما لا يسع المسلم جهله») — v2 Engine
   - Strict sequential gating across all 6 open branches (66 lessons) + Track-1 Seerah sync (14 lessons)
   - Pass rule: >= 3/5 (60%) unlocks the next lesson immediately
   - Hidden Retry Bank B (5 brand-new questions) ONLY opens if the student fails Bank A (< 3/5)!
   - Alternates A <-> B with option shuffling on repeated failures so memorization never bypasses learning
   - Works openly with localStorage persistence + streak & mistakes sync */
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
    "ma-la-yasa-aqidah": makeSeq("ess-aqidah", 12),
    "ma-la-yasa-salah": makeSeq("ess-salah", 12),
    "ma-la-yasa-zakat": makeSeq("ess-zakat", 10),
    "ma-la-yasa-siyam": makeSeq("ess-siyam", 10),
    "ma-la-yasa-riba": makeSeq("ess-riba", 10),
    "ma-la-yasa-hadith": ["ess-hadith-15","ess-hadith-16","ess-hadith-17","ess-hadith-18","ess-hadith-01","ess-hadith-02","ess-hadith-03","ess-hadith-04","ess-hadith-05","ess-hadith-06","ess-hadith-07","ess-hadith-08","ess-hadith-09","ess-hadith-10","ess-hadith-11","ess-hadith-12","ess-hadith-19","ess-hadith-20"],
  };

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
    if (!unitId || unitId.startsWith("unit-t1-")) return false;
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

  function refreshProgressUI() {
    document.querySelectorAll("[data-ess-status]").forEach(el => {
      const id = el.dataset.essStatus;
      const rec = getRec(id);
      const locked = isLocked(id);
      const card = el.closest(".ess-card");
      el.classList.remove("is-pass", "is-try", "is-locked");
      if (card) card.classList.remove("is-locked", "is-pass");

      if (rec && rec.passed) {
        el.textContent = "اجتاز ✓";
        el.classList.add("is-pass");
        if (card) card.classList.add("is-pass");
        const ctaP = card && card.querySelector("footer span");
        if (ctaP) ctaP.textContent = "راجع الدرس ←";
      } else if (locked) {
        el.textContent = "مغلق 🔒";
        el.classList.add("is-locked");
        if (card) card.classList.add("is-locked");
        const cta = card && card.querySelector("footer span");
        if (cta) cta.textContent = "مقفل — اجتز الدرس السابق أولًا";
      } else if (rec && rec.attempts > 0) {
        el.textContent = "قيد التعلّم";
        el.classList.add("is-try");
      } else {
        el.textContent = "متاح";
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
          resume.href = "/" + firstId;
        } else if (br) {
          const nxt = firstUnlockedOf(br);
          const idx = SEQUENCES[br].indexOf(nxt) + 1;
          if (nxt) resume.href = "/" + nxt;
          resume.textContent = done > 0
            ? "تابع من الدرس " + ar(idx) + " ←"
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
      p.textContent =
        "نظام الإتقان في «ما لا يسع المسلم جهله» يشترط اجتياز اختبار كل درس (٣ إجابات صحيحة من ٥ — ٦٠٪ على الأقل) قبل الانتقال للدرس التالي. إذا لم يحالفك التوفيق في المحاولة الأولى تُفتح لك تلقائيًا ٥ أسئلة بديلة جديدة!";
      const actions = document.createElement("div");
      actions.className = "ess-gate-actions";
      if (target) {
        const go = document.createElement("a");
        go.className = "ess-submit-btn";
        go.href = "/" + target;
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
    // Keep Bank B strictly hidden unless student previously FAILED Bank A!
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

    // Initial visibility strictly enforces: Bank B hidden on first visit or after passing!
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
              sw.addEventListener("click", () => showBank(formB && bank === "b" ? "a" : "a", true));
            }
            outcome.appendChild(sw);
          }
          outcome.focus();
        }
        if (retryBtn) {
          retryBtn.hidden = true; // Force clean Bank A <-> Bank B rotation on fail!
        }
        refreshProgressUI();
      });
    });
  }

  function boot() {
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
