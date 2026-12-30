import { json, bad, readJson, normalizeUsername, verifyPassword, createSession,
         sessionCookie, publicUser, methodNotAllowed, rateLimit, tooMany,
         verifyTurnstile, captchaFailed } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return bad("قاعدة البيانات غير متصلة (DB binding مفقود).", 503);

  // ١) حدّ أقصى للمحاولات من نفس الـ IP — قبل أي عمل تشفير مكلف
  const rl = await rateLimit(env, request, "login");
  if (!rl.ok) return tooMany(rl.retryAfter);

  const body = await readJson(request);
  if (!body) return bad("طلب غير صالح.");

  // ٢) تحقّق Turnstile (بيتخطّى تلقائيًا لو المفاتيح مش مضبوطة)
  const captcha = await verifyTurnstile(env, request, body.turnstileToken);
  if (!captcha.ok) return captchaFailed();

  const username = normalizeUsername(body.username);
  const password = body.password;
  if (!username || typeof password !== "string") return bad("أدخل اسم المستخدم وكلمة المرور.");

  const row = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
  if (!row) return bad("اسم المستخدم أو كلمة المرور غير صحيحة.", 401);

  const ok = await verifyPassword(password, row.pass_hash);
  if (!ok) return bad("اسم المستخدم أو كلمة المرور غير صحيحة.", 401);

  const token = await createSession(env, row.id, request);
  return json({ ok: true, user: publicUser(row) }, 200, { "set-cookie": sessionCookie(token) });
}

export async function onRequest() { return methodNotAllowed("POST"); }
