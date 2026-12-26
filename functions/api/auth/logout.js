import { json, readCookie, sha256hex, clearCookie, SESSION_COOKIE } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  const token = readCookie(request, SESSION_COOKIE);
  if (token && env.DB) {
    const h = await sha256hex(token);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(h).run();
  }
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}

export async function onRequest() { return json({ message: "استخدم POST." }, 405, { allow: "POST" }); }
