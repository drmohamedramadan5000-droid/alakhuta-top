import { json, bad, currentUser, clearCookie, checkSameOrigin } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!checkSameOrigin(request)) return bad("مصدر الطلب غير مسموح.", 403);
  const row = await currentUser(request, env);
  if (row && env.DB) {
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.id).run();
  }
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}

export async function onRequest() { return json({ message: "استخدم POST." }, 405, { allow: "POST" }); }
