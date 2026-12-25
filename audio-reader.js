"use strict";
/* قارئ صوتي عربي خفيف (Web Speech API) لدروس الأطفال والمواقف النادرة وأبواب السيرة */
(() => {
  if (window.__khutaAudioReader) return;
  window.__khutaAudioReader = true;
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;

  function mount() {
    // Avoid duplicating enhance.js listen button if already present
    if (document.querySelector(".listen-btn, .kh-audio-bar")) return;
    const host = document.querySelector(".study .readhead, .v3-hero, main header.readhead");
    const target = document.querySelector(".study, main");
    if (!host || !target) return;

    if (!document.getElementById("v9-audio-dark")) {
      const ds = document.createElement("style"); ds.id = "v9-audio-dark";
      ds.textContent = 'html[data-theme="dark"] .kh-audio-bar{background:#142822!important;border-color:#2a4f44!important;color:#e7f3ed!important}html[data-theme="dark"] .kh-audio-bar button{border-color:#5ebea0!important}';
      document.head.append(ds);
    }
    const bar = document.createElement("div");
    bar.className = "kh-audio-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "القارئ الصوتي العربي");
    bar.setAttribute("style",
      "display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.9rem 0 0;padding:.65rem .9rem;" +
      "border-radius:12px;border:1px solid #d5d0c2;background:#f7f4ea;color:#172e25;font-size:.9rem");

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.textContent = "🔊 استمع للنص";
    playBtn.setAttribute("style", "padding:.42rem .9rem;border-radius:999px;border:none;background:#0d5042;color:#fff;font:inherit;font-weight:700;cursor:pointer");

    const stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.textContent = "⏹ إيقاف";
    stopBtn.hidden = true;
    stopBtn.setAttribute("style", "padding:.42rem .8rem;border-radius:999px;border:1px solid #0d5042;background:transparent;color:#0d5042;font:inherit;font-weight:700;cursor:pointer");

    const rateBtn = document.createElement("button");
    rateBtn.type = "button";
    rateBtn.textContent = "السرعة: 1×";
    rateBtn.setAttribute("style", "padding:.38rem .75rem;border-radius:999px;border:1px solid #c9d8cf;background:#fff;color:#172e25;font:inherit;font-weight:600;cursor:pointer");

    const info = document.createElement("span");
    info.textContent = "قراءة صوتية مباشرة من المتصفح";
    info.style.fontSize = ".84rem";
    info.style.opacity = ".85";

    bar.append(playBtn, stopBtn, rateBtn, info);
    host.appendChild(bar);

    const rates = [1, 1.2, 0.85];
    let rateIdx = 0, chunks = [], idx = 0, playing = false, paused = false, arVoice = null;

    function pickVoice() {
      const vs = window.speechSynthesis.getVoices() || [];
      const ar = vs.filter(v => /^ar/i.test(v.lang || ""));
      arVoice = ar.find(v => /ar[-_]SA/i.test(v.lang)) || ar.find(v => /ar[-_]EG/i.test(v.lang)) || ar[0] || null;
    }
    pickVoice();
    if (window.speechSynthesis.onvoiceschanged !== undefined) window.speechSynthesis.onvoiceschanged = pickVoice;

    function extractText() {
      const clone = target.cloneNode(true);
      clone.querySelectorAll("script,style,nav,.toolbar,.kh-audio-bar,.kh-share,.kh-related,form,button,.quiz").forEach(n => n.remove());
      return (clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 12000);
    }

    function splitChunks(txt) {
      const parts = txt.match(/[^.!؟\n؛]+[.!؟\n؛]?/g) || [];
      const out = []; let buf = "";
      for (const p of parts) {
        if ((buf + " " + p).length > 220) { if (buf) out.push(buf.trim()); buf = p; }
        else buf = (buf ? buf + " " : "") + p;
      }
      if (buf.trim()) out.push(buf.trim());
      return out;
    }

    function reset() {
      playing = false; paused = false; idx = 0;
      playBtn.textContent = "🔊 استمع للنص";
      stopBtn.hidden = true;
      info.textContent = "قراءة صوتية مباشرة من المتصفح";
    }

    function speakNext() {
      if (!playing || idx >= chunks.length) { reset(); return; }
      const u = new SpeechSynthesisUtterance(chunks[idx++]);
      u.lang = arVoice ? arVoice.lang : "ar-SA";
      if (arVoice) u.voice = arVoice;
      u.rate = rates[rateIdx];
      u.onend = () => { if (playing && !paused) speakNext(); };
      u.onerror = () => { reset(); info.textContent = "تأكد من تفعيل صوت عربي في إعدادات الجهاز."; };
      window.speechSynthesis.speak(u);
      info.textContent = "جارٍ القراءة (" + idx + "/" + chunks.length + ")…";
    }

    playBtn.addEventListener("click", () => {
      if (playing && !paused) {
        paused = true; window.speechSynthesis.pause();
        playBtn.textContent = "▶ استئناف"; info.textContent = "متوقف مؤقتًا";
        return;
      }
      if (playing && paused) {
        paused = false; window.speechSynthesis.resume();
        playBtn.textContent = "⏸ إيقاف مؤقت"; info.textContent = "جارٍ القراءة…";
        return;
      }
      pickVoice();
      const allV = window.speechSynthesis.getVoices() || [];
      if (allV.length > 0 && !arVoice) {
        info.textContent = "⚠ لا يوجد صوت عربي مثبّت في هذا المتصفح — جرّب متصفح Edge أو فعّل حزمة الصوت العربي في جهازك.";
        info.style.color = "#8c3b15";
        return;
      }
      window.speechSynthesis.cancel();
      chunks = splitChunks(extractText());
      if (!chunks.length) return;
      playing = true; paused = false; idx = 0;
      playBtn.textContent = "⏸ إيقاف مؤقت";
      stopBtn.hidden = false;
      let started = false;
      const origSpeak = speakNext;
      speakNext();
      setTimeout(() => {
        if (playing && !paused && !window.speechSynthesis.speaking) {
          reset();
          info.textContent = "⚠ المتصفح لا يدعم القراءة الصوتية العربية حاليًا — يُنصح بمتصفح Edge أو Chrome مع صوت عربي.";
          info.style.color = "#8c3b15";
        }
      }, 2200);
    });

    stopBtn.addEventListener("click", () => { window.speechSynthesis.cancel(); reset(); });
    rateBtn.addEventListener("click", () => {
      rateIdx = (rateIdx + 1) % rates.length;
      rateBtn.textContent = "السرعة: " + rates[rateIdx] + "×";
    });
    window.addEventListener("pagehide", () => { try { window.speechSynthesis.cancel(); } catch(e) {} });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
