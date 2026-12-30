"use strict";
/* صفحة الحساب المبسّطة V6 — على خطى الحبيب المصطفى ﷺ
   دخول سريع بنقرة واحدة (جوجل / فيسبوك عند تفعيل المفاتيح) + إنشاء حساب في ١٠ ثوانٍ بالاسم والبريد الاختياري. */
(() => {
  const section = document.querySelector("[data-account-page='auth'],[data-account-page='login']");
  if (!section) return;

  /* Turnstile (كابتشا مجانية) — تتحمّل بس لو المفاتيح مضبوطة على Cloudflare */
  try {
    const cs = document.createElement("script");
    cs.src = "/assets/auth-captcha.js?v=2"; cs.defer = true;
    document.head.appendChild(cs);
  } catch (e) {}

  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const api = async (path, opts = {}) => {
    const res = await fetch(path, { credentials: "same-origin",
      headers: { "content-type": "application/json" }, ...opts });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "حدث خطأ، حاول مرة أخرى.");
    return data;
  };
  function safeNext(raw) {
    if (!raw || typeof raw !== "string") return "/progress";
    const s = raw.trim();
    if (!s || s.startsWith("//") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) return "/progress";
    try {
      const u = new URL(s, location.origin);
      if (u.origin !== location.origin) return "/progress";
      return u.pathname + u.search + u.hash;
    } catch { return "/progress"; }
  }
  async function importLocal() {
    const records = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const m = k.match(/^khuta:academy:v2:(unit-.+)$/);
        if (m) records[m[1]] = JSON.parse(localStorage.getItem(k) || "null");
        const v1 = k.match(/^khuta:academy:v1:(unit-.+)$/);
        if (v1 && localStorage.getItem(k) === "1" && !records[v1[1]]) records[v1[1]] = { passed: true };
      }
    } catch {}
    if (Object.keys(records).length)
      await api("/api/progress", { method: "POST", body: JSON.stringify({ records }) }).catch(() => {});
    let favs = [];
    try { favs = JSON.parse(localStorage.getItem("noor-bookmarks") || "[]"); } catch {}
    if (favs.length)
      await api("/api/favourites", { method: "POST", body: JSON.stringify({ items: favs }) }).catch(() => {});
  }

  const style = el("style");
  style.id = "kh-auth-v6-css";
  style.textContent = `
    .kh-auth{max-width:540px;margin:0 auto;background:#fffefa;border:1px solid #d9e4dd;border-radius:20px;
      padding:1.6rem 1.55rem;box-shadow:0 12px 32px rgba(11,73,62,.08)}
    .kh-auth-head{text-align:center;margin-bottom:1.15rem}
    .kh-auth-head h1{margin:0 0 .35rem;font-family:'Amiri',serif;font-size:1.85rem;color:#0b493e}
    .kh-auth-head p{margin:0;color:#4f665c;font-size:.94rem;line-height:1.65}
    .kh-social{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem;margin:.9rem 0 .45rem}
    .kh-social a,.kh-social button.kh-soc-soon{display:flex;align-items:center;justify-content:center;gap:.55rem;
      padding:.72rem .8rem;border:1px solid #c6d5cd;border-radius:12px;color:#172a23;text-decoration:none;
      font-weight:700;font-size:.92rem;background:#fff;cursor:pointer;font-family:inherit;transition:all .15s}
    .kh-social a:hover{border-color:#0b493e;background:#f4faf7;transform:translateY(-1px)}
    .kh-social button.kh-soc-soon{opacity:.72;background:#f6f8f7;border-style:dashed;cursor:pointer;flex-direction:column;gap:.2rem;padding:.6rem .65rem}
    .kh-social button.kh-soc-soon .kh-soc-row{display:flex;align-items:center;gap:.45rem}
    .kh-social button.kh-soc-soon small{font-size:.73rem;color:#6c7d75;font-weight:600}
    .kh-social svg{width:19px;height:19px;flex:none}
    .kh-soc-note{text-align:center;font-size:.82rem;color:#556b62;margin:.2rem 0 .7rem;line-height:1.55}
    .kh-or{display:flex;align-items:center;gap:.75rem;color:#5b6f66;margin:.85rem 0;font-size:.86rem;font-weight:700}
    .kh-or::before,.kh-or::after{content:"";flex:1;border-top:1px solid #d8e2dc}
    .kh-tabs{display:flex;gap:.4rem;margin:.7rem 0 1.1rem;background:#f0f5f2;padding:.3rem;border-radius:12px}
    .kh-tabs button{flex:1;padding:.6rem .45rem;border:0;border-radius:9px;
      background:transparent;color:#304c41;font-weight:700;cursor:pointer;font:inherit;font-size:.9rem;transition:all .15s}
    .kh-tabs button[aria-selected="true"]{background:#0b493e;color:#fff;box-shadow:0 3px 10px rgba(11,73,62,.2)}
    .kh-panel[hidden]{display:none}
    .kh-panel label{display:block;margin:.78rem 0;font-weight:700;color:#1b332a;font-size:.93rem}
    .kh-panel input[type="text"],.kh-panel input[type="email"],.kh-panel input:not([type]){display:block;width:100%;margin-top:.32rem;
      padding:.68rem .82rem;border:1px solid #bfcfc6;border-radius:10px;font:inherit;box-sizing:border-box;background:#fff;color:#13241d}
    .kh-panel input:focus{outline:none;border-color:#0b493e;box-shadow:0 0 0 3px rgba(11,73,62,.12)}
    .kh-pw{display:flex;gap:.45rem;margin-top:.32rem}
    .kh-pw input{flex:1;padding:.68rem .82rem;border:1px solid #bfcfc6;border-radius:10px;font:inherit;box-sizing:border-box;background:#fff;color:#13241d}
    .kh-pw button{padding:.62rem .85rem;border:1px solid #0b493e;border-radius:10px;background:transparent;
      color:#0b493e;cursor:pointer;font:inherit;font-weight:700;font-size:.86rem}
    .kh-submit{width:100%;padding:.82rem;margin-top:1rem;border:0;border-radius:12px;
      background:linear-gradient(135deg,#0b493e,#156151);color:#fff;font-weight:800;font-size:1rem;
      cursor:pointer;font-family:inherit;box-shadow:0 6px 18px rgba(11,73,62,.2)}
    .kh-submit:hover{filter:brightness(1.06)}
    .kh-submit:disabled{opacity:.55;cursor:wait}
    .kh-msg{margin:.85rem 0;padding:.78rem .95rem;border-radius:10px;display:none;line-height:1.65;font-size:.93rem}
    .kh-msg.ok{display:block;background:#e7f5ee;color:#0b493e;border:1px solid #7ec2a4}
    .kh-msg.err{display:block;background:#fbeae8;color:#8c2b1f;border:1px solid #d48980}
    .kh-code{font-family:monospace;font-size:1.15rem;letter-spacing:.06em;direction:ltr;
      display:inline-block;padding:.4rem .8rem;background:#fff;border:1.5px dashed #0b493e;border-radius:9px;margin:.35rem 0}
    .kh-code-actions{display:flex;gap:.5rem;margin-top:.65rem;flex-wrap:wrap}
    .kh-code-actions button,.kh-code-actions a{padding:.5rem .95rem;border:1px solid #0b493e;border-radius:999px;
      background:transparent;color:#0b493e;font-weight:700;cursor:pointer;font:inherit;text-decoration:none;font-size:.88rem}
    .kh-code-actions a.kh-go-main{background:#0b493e;color:#fff!important}
    .kh-hint{display:block;color:#586e64;font-size:.83rem;font-weight:400;margin-top:.25rem;line-height:1.55}
    .kh-child-box{background:#f5f9f6;border:1px solid #dce6e0;border-radius:10px;padding:.65rem .8rem;margin:.85rem 0}
    .kh-child-box label{margin:0;display:flex;align-items:center;gap:.45rem;cursor:pointer}
    .kh-mini-tip{background:#fffaf0;border:1px solid #e7d19b;border-radius:10px;padding:.62rem .82rem;
      font-size:.84rem;color:#543d11;margin:.6rem 0;line-height:1.6}

    html[data-theme="dark"] .kh-auth{background:#12231e;border-color:#26453c;color:#e8f2ed}
    html[data-theme="dark"] .kh-auth-head h1{color:#8be4c5}
    html[data-theme="dark"] .kh-auth-head p,html[data-theme="dark"] .kh-hint,html[data-theme="dark"] .kh-soc-note{color:#a8c2b6}
    html[data-theme="dark"] .kh-tabs{background:#19312a}
    html[data-theme="dark"] .kh-tabs button{color:#c9dfd5}
    html[data-theme="dark"] .kh-tabs button[aria-selected="true"]{background:#1d745d;color:#fff}
    html[data-theme="dark"] .kh-panel label{color:#e2efe8}
    html[data-theme="dark"] .kh-panel input{background:#0f1d19!important;border-color:#2c5045!important;color:#eef7f2!important}
    html[data-theme="dark"] .kh-pw button{border-color:#4fa88d;color:#8be4c5}
    html[data-theme="dark"] .kh-social a,html[data-theme="dark"] .kh-social button.kh-soc-soon{background:#172d26;border-color:#2b4f44;color:#e7f2ed}
    html[data-theme="dark"] .kh-social button.kh-soc-soon small{color:#9eb9ad}
    html[data-theme="dark"] .kh-child-box{background:#162b25;border-color:#27473d}
    html[data-theme="dark"] .kh-mini-tip{background:#221d11;border-color:#5d471d;color:#f1dab0}
    html[data-theme="dark"] .kh-code{background:#0e1c18;color:#8be4c5;border-color:#4fa88d}
    @media (max-width:480px){.kh-social{grid-template-columns:1fr}.kh-auth{padding:1.25rem 1.05rem}}
  `;
  document.head.append(style);

  const params = new URLSearchParams(location.search);
  const next = safeNext(params.get("next"));

  function msgBox() {
    const m = el("div", null, "kh-msg");
    m.setAttribute("role", "status");
    m.setAttribute("aria-live", "polite");
    return {
      node: m,
      ok(html) { m.className = "kh-msg ok"; m.replaceChildren(...[].concat(html)); m.scrollIntoView({ block: "nearest" }); },
      err(text) { m.className = "kh-msg err"; m.textContent = text; m.scrollIntoView({ block: "nearest" }); },
      clear() { m.className = "kh-msg"; m.replaceChildren(); },
    };
  }
  function pwField(label, name, autocomplete, required = true) {
    const wrap = el("label", label);
    const row = el("span", null, "kh-pw");
    const input = el("input");
    input.type = "password"; input.name = name; input.autocomplete = autocomplete;
    input.required = required; input.minLength = 8; input.maxLength = 128;
    const toggle = el("button", "إظهار"); toggle.type = "button";
    toggle.setAttribute("aria-label", "إظهار أو إخفاء كلمة المرور");
    toggle.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      toggle.textContent = show ? "إخفاء" : "إظهار";
      input.focus();
    });
    row.append(input, toggle);
    wrap.append(row);
    return { wrap, input };
  }
  function textField(label, name, autocomplete, hint, opts = {}) {
    const wrap = el("label", label);
    const input = el("input");
    input.type = opts.type || "text";
    input.name = name; input.autocomplete = autocomplete;
    input.required = opts.required !== false;
    if (opts.placeholder) input.placeholder = opts.placeholder;
    wrap.append(input);
    if (hint) wrap.append(el("span", hint, "kh-hint"));
    return { wrap, input };
  }
  function recoveryBox(code, nextHref, emailSaved) {
    const box = el("div");
    box.append(el("p", "تم إنشاء حسابك بنجاح 🎉 " + (emailSaved ? "وحُفظ بريدك الإلكتروني لمتابعة الشهادة والاستعادة." : "")));
    box.append(el("p", "هذا «رمز الاستعادة» الخاص بك (احفظه مرة واحدة في مكان آمن):"));
    box.append(el("span", code, "kh-code"));
    const actions = el("div", null, "kh-code-actions");
    const copy = el("button", "📋 نسخ الرمز"); copy.type = "button";
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(code); copy.textContent = "تم النسخ ✓"; }
      catch { copy.textContent = "انسخه يدويًا"; }
    });
    const dl = el("a", "⬇ تنزيل الرمز");
    dl.href = "data:text/plain;charset=utf-8," + encodeURIComponent(
      "رمز استعادة حساب على خطى الحبيب المصطفى:\n" + code + "\n");
    dl.download = "khuta-recovery-code.txt";
    const go = el("a", "انتقل إلى لوحة تقدّمي ←", "kh-go-main"); go.href = nextHref;
    actions.append(copy, dl, go);
    box.append(actions);
    return box;
  }
  async function submit(form, btn, msg, fn) {
    btn.disabled = true; msg.clear();
    try { await fn(); }
    catch (err) { msg.err(err.message); }
    finally { btn.disabled = false; }
  }

  /* ---- تبويب الدخول ---- */
  function loginPanel() {
    const form = el("form", null, "kh-panel");
    const user = textField("اسم المستخدم أو البريد الإلكتروني", "username", "username", null,
      { placeholder: "مثال: ahmed أو ahmed@gmail.com" });
    const pw = pwField("كلمة المرور", "password", "current-password");
    pw.input.minLength = 0;
    const btn = el("button", "تسجيل الدخول ←", "kh-submit"); btn.type = "submit";
    const msg = msgBox();
    form.append(user.wrap, pw.wrap, btn, msg.node);
    form.addEventListener("submit", e => {
      e.preventDefault();
      submit(form, btn, msg, async () => {
        await api("/api/auth/login", { method: "POST", body: JSON.stringify(
          { username: user.input.value.trim(), password: pw.input.value,
            turnstileToken: (window.khTurnstileTokenFor ? window.khTurnstileTokenFor(form) : "") }) });
        await importLocal();
        location.href = next;
      });
    });
    return form;
  }

  /* ---- تبويب إنشاء حساب سريع (١٠ ثوانٍ) ---- */
  function registerPanel() {
    const form = el("form", null, "kh-panel");
    const user = textField("الاسم / اسم المستخدم", "username", "username",
      "من ٣ إلى ٣٢ حرفًا (عربي أو إنجليزي أو أرقام)", { placeholder: "مثال: محمد_أحمد" });
    user.input.minLength = 3; user.input.maxLength = 32;
    const email = textField("البريد الإلكتروني (مطلوب لاستعادة كلمة المرور والشهادة)", "email", "email",
      "مطلوب لتأمين حسابك واسترجاع كلمة المرور عند نسيانها وإرسال شهادتك التقديرية — لا نرسل إعلانات أبدًا.",
      { type: "email", required: true, placeholder: "example@gmail.com" });
    const pw = pwField("كلمة المرور (٨ أحرف على الأقل)", "password", "new-password");
    const childBox = el("div", null, "kh-child-box");
    const childWrap = el("label");
    const child = el("input"); child.type = "checkbox"; child.name = "isChild";
    childWrap.append(child, document.createTextNode(" حساب طفل (ينشئه ولي الأمر)"));
    const childHint = el("span", "ما هو حساب الطفل؟ حساب آمن للناشئة يُبقي الدرجات خاصة دون عرض علني ويمكن ربطه بلوحة ولي الأمر.", "kh-hint");
    childBox.append(childWrap, childHint);
    const tip = el("div", "سيُعرض لك فور التسجيل «رمز استعادة (Recovery Code)» احتياطي لحفظه بنقرة واحدة حتى لا تفقد تقدّمك أبدًا.", "kh-mini-tip");
    const btn = el("button", "إنشاء حسابي المجاني الآن ←", "kh-submit"); btn.type = "submit";
    const msg = msgBox();
    form.append(user.wrap, email.wrap, pw.wrap, childBox, tip, btn, msg.node);
    form.addEventListener("submit", e => {
      e.preventDefault();
      submit(form, btn, msg, async () => {
        const em = email.input.value.trim();
        if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.err("يرجى إدخال بريد إلكتروني صحيح لاستكمال إنشاء الحساب."); email.input.focus(); return; }
        const data = await api("/api/auth/register", { method: "POST", body: JSON.stringify(
          { username: user.input.value.trim(), password: pw.input.value,
            email: em || undefined, isChild: child.checked,
            turnstileToken: (window.khTurnstileTokenFor ? window.khTurnstileTokenFor(form) : "") }) });
        await importLocal();
        msg.ok(recoveryBox(data.recoveryCode, next, !!em));
      });
    });
    return form;
  }

  /* ---- تبويب نسيت كلمة المرور ---- */
  function forgotPanel() {
    const wrap = el("div", null, "kh-panel");
    const byCode = el("form");
    byCode.append(el("h3", "الاستعادة برمز الاستعادة"));
    const u1 = textField("اسم المستخدم", "username", "username");
    const c1 = textField("رمز الاستعادة", "code", "off");
    const p1 = pwField("كلمة مرور جديدة", "password", "new-password");
    const b1 = el("button", "استعادة الحساب", "kh-submit"); b1.type = "submit";
    const m1 = msgBox();
    byCode.append(u1.wrap, c1.wrap, p1.wrap, b1, m1.node);
    byCode.addEventListener("submit", e => {
      e.preventDefault();
      submit(byCode, b1, m1, async () => {
        const data = await api("/api/auth/recover", { method: "POST", body: JSON.stringify(
          { username: u1.input.value.trim(), recoveryCode: c1.input.value.trim(),
            newPassword: p1.input.value }) });
        m1.ok(recoveryBox(data.recoveryCode, "/login?next=" + encodeURIComponent(next), false));
      });
    });

    const byEmail = el("form");
    byEmail.style.marginTop = "1.2rem";
    byEmail.append(el("h3", "أو الاستعادة بالبريد الموثّق"));
    const id2 = textField("اسم المستخدم أو البريد الإلكتروني", "identifier", "username");
    const b2 = el("button", "إرسال رمز الاستعادة (٦ أرقام)", "kh-submit"); b2.type = "submit";
    const m2 = msgBox();
    byEmail.append(id2.wrap, b2, m2.node);
    byEmail.addEventListener("submit", e => {
      e.preventDefault();
      submit(byEmail, b2, m2, async () => {
        const data = await api("/api/auth/recovery/request", { method: "POST",
          body: JSON.stringify({ identifier: id2.input.value.trim() }) });
        m2.ok(el("span", data.message || "إذا كان للحساب بريد موثّق فسيصلك رمز استعادة."));
        complete.hidden = false;
        id3.input.value = id2.input.value.trim();
        c3.input.focus();
      });
    });

    const complete = el("form");
    complete.hidden = true;
    complete.append(el("h3", "إكمال الاستعادة بالبريد"));
    const id3 = textField("اسم المستخدم أو البريد الإلكتروني", "identifier", "username");
    const c3 = textField("الرمز المرسل إلى البريد (٦ أرقام)", "code", "one-time-code");
    c3.input.inputMode = "numeric"; c3.input.pattern = "[0-9]{6}"; c3.input.maxLength = 6;
    const p3 = pwField("كلمة مرور جديدة", "password", "new-password");
    const b3 = el("button", "تغيير كلمة المرور", "kh-submit"); b3.type = "submit";
    const m3 = msgBox();
    complete.append(id3.wrap, c3.wrap, p3.wrap, b3, m3.node);
    complete.addEventListener("submit", e => {
      e.preventDefault();
      submit(complete, b3, m3, async () => {
        const data = await api("/api/auth/recovery/complete", { method: "POST",
          body: JSON.stringify({ identifier: id3.input.value.trim(),
            code: c3.input.value.trim(), newPassword: p3.input.value }) });
        m3.ok(recoveryBox(data.recoveryCode, "/login?next=" + encodeURIComponent(next), true));
      });
    });

    byCode.style.marginTop = "1.35rem"; byCode.style.paddingTop = "1rem"; byCode.style.borderTop = "1px dashed #cddad2";
    byEmail.style.marginTop = "0";
    wrap.append(byEmail, complete, byCode);
    return wrap;
  }

  /* ---- أزرار جوجل (Gmail) وفيسبوك بنقرة واحدة ---- */
  function socialBox(selectRegisterCb) {
    const box = el("div");
    const social = el("div", null, "kh-social");
    const note = el("p", "", "kh-soc-note");
    note.hidden = true;
    const q = "?next=" + encodeURIComponent(next);
    const G_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
    const F_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>';

    const providers = [
      { id: "google", label: "المتابعة بحساب جيميل", svg: G_SVG },
      { id: "facebook", label: "المتابعة بحساب فيسبوك", svg: F_SVG }
    ];

    const or = el("div", "أو بالبريد الإلكتروني وكلمة المرور", "kh-or");
    box.hidden = true;

    function paint(st) {
      social.replaceChildren();
      const active = providers.filter(p => st && st[p.id]);
      if (!active.length) {
        box.hidden = true;
        return;
      }
      social.style.gridTemplateColumns = active.length === 1 ? "1fr" : "repeat(2,minmax(0,1fr))";
      for (const p of active) {
        const a = el("a");
        a.href = `/api/auth/oauth/${p.id}/start${q}`;
        a.innerHTML = p.svg;
        a.append(document.createTextNode(p.label));
        social.append(a);
      }
      box.hidden = false;
    }

    fetch("/api/auth/oauth/status", { credentials: "same-origin" })
      .then(r => r.json()).then(paint).catch(() => { box.hidden = true; });

    box.append(social, or);
    return box;
  }

  function render() {
    const root = el("div", null, "kh-auth");
    const head = el("div", null, "kh-auth-head");
    head.append(el("h1", "حساب المتعلّم"), el("p", "احفظ تقدّمك في الأكاديمية ودرجاتك وشهاداتك المجانية وزامنها على كل أجهزتك."));
    root.append(head);

    if (params.get("reason") === "locked")
      root.append(el("p", "سجّل الدخول أو أنشئ حسابًا سريعًا لحفظ تقدّمك وفتح الشهادة.", "kh-mini-tip"));
    if (params.get("oauth") === "error") {
      const em = el("div", "تعذّر إتمام الدخول بالحساب الخارجي. جرّب مرة أخرى أو ادخل بالاسم وكلمة المرور أدناه.", "kh-msg err");
      root.append(em);
    }

    const tabs = el("div", null, "kh-tabs");
    tabs.setAttribute("role", "tablist");
    const panels = { login: loginPanel(), register: registerPanel(), forgot: forgotPanel() };
    const defs = [["login", "تسجيل الدخول"], ["register", "إنشاء حساب جديد"], ["forgot", "نسيت كلمة المرور"]];
    const buttons = {};
    const select = key => {
      for (const [k] of defs) {
        panels[k].hidden = k !== key;
        buttons[k].setAttribute("aria-selected", String(k === key));
      }
      history.replaceState(null, "", location.pathname + location.search + "#" + key);
    };
    for (const [key, label] of defs) {
      const b = el("button", label);
      b.type = "button"; b.setAttribute("role", "tab");
      b.addEventListener("click", () => select(key));
      buttons[key] = b;
      tabs.append(b);
    }

    root.append(socialBox(() => select("register")), tabs, panels.login, panels.register, panels.forgot);
    const start = ["login", "register", "forgot"].includes(location.hash.slice(1))
      ? location.hash.slice(1) : "register";
    select(start);
    section.replaceChildren(root);
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => setTimeout(render, 0));
  else setTimeout(render, 0);
})();
