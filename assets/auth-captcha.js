"use strict";
/* Cloudflare Turnstile (مجاني) — يشتغل تلقائيًا لما المفاتيح تكون مضبوطة
   في متغيرات مشروع Cloudflare Pages:
     TURNSTILE_SITE_KEY  (عام)   +   TURNSTILE_SECRET  (سري)
   لو المفاتيح مش موجودة، الموقع بيكمل عادي بدون أي كابتشا. */
(() => {
  let siteKey = null;
  const tokens = new WeakMap();
  const rendered = new WeakSet();

  window.khTurnstileTokenFor = (form) => (form && tokens.get(form)) || "";
  window.khTurnstileRequired = () => !!siteKey;
  window.khTurnstileReset = (form) => {
    if (!form) return;
    tokens.delete(form);
    try {
      if (form.__khTsId != null && window.turnstile) window.turnstile.reset(form.__khTsId);
    } catch (e) {}
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src; s.async = true; s.defer = true;
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function mountForm(form) {
    if (!siteKey || !window.turnstile || rendered.has(form)) return;
    if (!form.querySelector("input[type=password], input[name=username]")) return;
    rendered.add(form);
    const host = document.createElement("div");
    host.className = "kh-turnstile";
    host.style.cssText = "margin:.6rem 0 .8rem;display:flex;justify-content:center;min-height:0";
    const btn = form.querySelector("button[type=submit]") || form.querySelector("button");
    form.insertBefore(host, btn || null);
    try {
      form.__khTsId = window.turnstile.render(host, {
        sitekey: siteKey,
        language: "ar",
        size: "flexible",
        callback: (t) => tokens.set(form, t),
        "expired-callback": () => tokens.delete(form),
        "error-callback": () => tokens.delete(form),
      });
    } catch (e) {}
  }

  function mountAll(root) {
    if (!siteKey || !window.turnstile) return;
    (root || document).querySelectorAll("form").forEach(mountForm);
  }

  function watch() {
    try {
      new MutationObserver(() => mountAll(document))
        .observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    // التوكن بيستهلك مرة واحدة، فبنصفّره بعد كل إرسال
    document.addEventListener("submit", (e) => {
      const f = e.target;
      if (f && f.tagName === "FORM") setTimeout(() => window.khTurnstileReset(f), 1500);
    }, true);
  }

  async function init() {
    try {
      const res = await fetch("/api/auth/config", { credentials: "same-origin" });
      if (!res.ok) return;
      const cfg = await res.json().catch(() => null);
      siteKey = cfg && cfg.turnstileSiteKey;
      if (!siteKey) return;
      await loadScript("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
      mountAll(document);
      watch();
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
