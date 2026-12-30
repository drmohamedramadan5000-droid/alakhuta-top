import { json } from "../_lib/auth.js";

// يعرّف الواجهة إذا كان Turnstile مفعّلًا أم لا، ويرجّع الـ site key العام فقط.
export async function onRequestGet({ env }) {
  return json(
    {
      turnstileSiteKey: env.TURNSTILE_SITE_KEY || null,
      captchaRequired: !!(env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET),
    },
    200,
    { "cache-control": "public, max-age=300" }
  );
}

export async function onRequest() {
  return json({ message: "استخدم GET." }, 405, { allow: "GET" });
}
