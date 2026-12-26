import { json, currentUser, publicUser } from "../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ message: "قاعدة البيانات غير متصلة." }, 503);
  const row = await currentUser(request, env);
  if (!row) return json({ user: null }, 401);
  return json({ user: publicUser(row) });
}

export async function onRequest() { return json({ message: "استخدم GET." }, 405, { allow: "GET" }); }
