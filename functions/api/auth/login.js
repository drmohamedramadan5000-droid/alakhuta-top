import { json, bad, readJson, normalizeUsername, verifyPassword, dummyVerifyDelay, createSession,
         sessionCookie, publicUser, methodNotAllowed, rateLimit, tooMany,
         verifyTurnstile, captchaFailed, checkSameOrigin } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!checkSameOrigin(request)) return bad("مصدر الطلب غير مسموح.", 403);
  if (!env.DB) return bad("قاعدة البيانات غير متصلة (DB binding مفقود).", 503);

  const rl = await rateLimit(env, request, "login");
  if (!rl.ok) return rl.unavailable ? bad("الخدمة غير متاحة مؤقتًا، حاول بعد دقيقة.", 503) : tooMany(rl.retryAfter);

  const body = await readJson(request);
  if (!body) return bad("طلب غير صالح.");

  const captcha = await verifyTurnstile(env, request, body.turnstileToken);
  if (!captcha.ok) return captchaFailed();

  const username = normalizeUsername(body.username);
  const password = body.password;
  if (!username || typeof password !== "string" || !password.length) {
    return bad("أدخل اسم المستخدم وكلمة المرور.");
  }
  if (password.length > 200) {
    return bad("اسم المستخدم أو كلمة المرور غير صحيحة.", 401);
  }

  const rlUser = await rateLimit(env, request, "login_user", username);
  if (!rlUser.ok) return rlUser.unavailable ? bad("الخدمة غير متاحة مؤقتًا، حاول بعد دقيقة.", 503) : tooMany(rlUser.retryAfter);

  const row = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
  if (!row) {
    await dummyVerifyDelay(password);
    return bad("اسم المستخدم أو كلمة المرور غير صحيحة.", 401);
  }

  const ok = await verifyPassword(password, row.pass_hash);
  if (!ok) return bad("اسم المستخدم أو كلمة المرور غير صحيحة.", 401);

  const token = await createSession(env, row.id, request);
  return json({ ok: true, user: publicUser(row) }, 200, { "set-cookie": sessionCookie(token) });
}

export async function onRequest() { return methodNotAllowed("POST"); }
