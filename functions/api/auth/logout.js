import { json, bad, readCookie, sha256hex, clearCookie, SESSION_COOKIE, checkSameOrigin } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!checkSameOrigin(request)) return bad("مصدر الطلب غير مسموح.", 403);
  const token = readCookie(request, SESSION_COOKIE);
  if (token && env.DB) {
    const h = await sha256hex(token);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(h).run();
  }
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}

export async function onRequest() { return json({ message: "استخدم POST." }, 405, { allow: "POST" }); }
