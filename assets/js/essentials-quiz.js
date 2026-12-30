"use strict";
/* Essentials Pillar («ما لا يسع المسلم جهله») — Client-side 5-question quiz & progress engine
   Works openly (no login required) with localStorage persistence and Track-1 Seerah sync. */
(() => {
  const ESS_PREFIX = "khuta:ess:v1:";
  const T1_PREFIX = "khuta:academy:v2:";
  const STREAK_KEY = "khuta:streak:v1";
  const PASS_RATIO = 0.6;
  const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);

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

  function refreshProgressUI() {
    document.querySelectorAll("[data-ess-status]").forEach(el => {
      const id = el.dataset.essStatus;
      const rec = getRec(id);
      el.classList.remove("is-pass", "is-try");
      if (rec && rec.passed) {
        el.textContent = "اجتاز ✓";
        el.classList.add("is-pass");
      } else if (rec && rec.attempts > 0) {
        el.textContent = "قيد التعلّم";
        el.classList.add("is-try");
      } else {
        el.textContent = "مفتوح";
      }
    });

    document.querySelectorAll("[data-ess-group]").forEach(box => {
      const ids = (box.dataset.essGroup || "").split(/\s+/).filter(Boolean);
      const done = ids.filter(id => !!(getRec(id) && getRec(id).passed)).length;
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
      if (resume && done > 0 && done < ids.length) {
        resume.textContent = "تابع التعلّم ←";
      } else if (resume && done === ids.length && ids.length > 0) {
        resume.textContent = "أتممت هذا القسم ✓ — راجع الدروس";
      }
    });
  }

  function initQuizzes() {
    document.querySelectorAll("form[data-ess-quiz]").forEach(form => {
      const unitId = form.dataset.essQuiz;
      const nextUrl = form.dataset.nextUrl || "";
      const nextLabel = form.dataset.nextLabel || "انتقل للدرس التالي ←";
      const groups = Array.from(form.querySelectorAll("fieldset"));
      const outcome = form.querySelector(".ess-outcome");
      const retryBtn = form.querySelector(".ess-retry");
      const submitBtn = form.querySelector('button[type="submit"]');

      function clearFeedback() {
        groups.forEach(fs => {
          fs.removeAttribute("data-result");
          const fb = fs.querySelector(".ess-fb");
          if (fb) fb.hidden = true;
        });
        if (outcome) {
          outcome.hidden = true;
          outcome.replaceChildren();
          outcome.classList.remove("is-pass", "is-fail");
        }
        if (retryBtn) retryBtn.hidden = true;
      }

      form.addEventListener("change", () => {
        if (outcome && !outcome.hidden) clearFeedback();
      });

      form.addEventListener("reset", () => {
        clearFeedback();
        const first = form.querySelector('input[type="radio"]');
        if (first) first.focus();
      });

      form.addEventListener("submit", ev => {
        ev.preventDefault();
        const missing = groups.find(fs => !fs.querySelector('input[type="radio"]:checked'));
        if (missing) {
          if (outcome) {
            outcome.hidden = false;
            outcome.className = "ess-outcome is-fail";
            outcome.textContent = "اختر إجابة لكل سؤال قبل التصحيح.";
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
        });

        const passed = score >= need;
        const prev = getRec(unitId) || { passed: false, best: 0, last: 0, attempts: 0, date: null };
        saveRec(unitId, {
          passed: !!prev.passed || passed,
          best: Math.max(prev.best || 0, score),
          last: score,
          attempts: (prev.attempts || 0) + 1,
          date: passed && !prev.passed ? new Date().toISOString().slice(0, 10) : prev.date
        });
        if (passed) touchStreak();

        if (outcome) {
          outcome.hidden = false;
          outcome.className = "ess-outcome " + (passed ? "is-pass" : "is-fail");
          outcome.replaceChildren();
          const msg = document.createElement("p");
          msg.style.margin = "0";
          const st = document.createElement("strong");
          st.textContent = passed
            ? "مبارك! نتيجتك " + ar(score) + " من " + ar(total) + " — اجتزت الدرس بنجاح وحُفظ تقدّمك على جهازك."
            : "نتيجتك " + ar(score) + " من " + ar(total) + " — المطلوب للاجتياز " + ar(need) + " من " + ar(total) + " (٦٠٪). راجع التوضيحات أعلاه ثم أعد المحاولة.";
          msg.appendChild(st);
          outcome.appendChild(msg);
          if (passed && nextUrl) {
            const a = document.createElement("a");
            a.href = nextUrl;
            a.className = "ess-next-btn";
            a.textContent = nextLabel;
            outcome.appendChild(a);
          }
          outcome.focus();
        }
        if (retryBtn) retryBtn.hidden = false;
        if (submitBtn) submitBtn.disabled = false;
        refreshProgressUI();
      });
    });
  }

  function boot() {
    initQuizzes();
    refreshProgressUI();
  }

  window.addEventListener("pageshow", refreshProgressUI);
  window.addEventListener("storage", refreshProgressUI);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
