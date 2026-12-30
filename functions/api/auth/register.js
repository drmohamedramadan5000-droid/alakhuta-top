import { json, bad, readJson, normalizeUsername, validUsername, validPassword, hashPassword,
         randomToken, sha256hex, createSession, sessionCookie, publicUser,
         rateLimit, tooMany, verifyTurnstile, captchaFailed, checkSameOrigin } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!checkSameOrigin(request)) return bad("مصدر الطلب غير مسموح.", 403);
  if (!env.DB) return bad("قاعدة البيانات غير متصلة (DB binding مفقود).", 503);

  const rl = await rateLimit(env, request, "register");
  if (!rl.ok) return rl.unavailable ? bad("الخدمة غير متاحة مؤقتًا، حاول بعد دقيقة.", 503) : tooMany(rl.retryAfter);

  const body = await readJson(request);
  if (!body) return bad("طلب غير صالح.");

  const captcha = await verifyTurnstile(env, request, body.turnstileToken);
  if (!captcha.ok) return captchaFailed();

  const username = normalizeUsername(body.username);
  const password = body.password;
  const email = body.email ? String(body.email).trim().toLowerCase() : null;
  const isChild = body.isChild ? 1 : 0;

  if (!validUsername(username)) return bad("اسم المستخدم يجب أن يكون 3–32 حرفًا (حروف إنجليزية أو أرقام أو . _ -).");
  if (!validPassword(password)) return bad("كلمة المرور يجب أن تكون بين 8 و200 حرف.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("البريد الإلكتروني غير صحيح.");

  const exists = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
  if (exists) return bad("اسم المستخدم محجوز، جرّب اسمًا آخر.", 409);
  if (email) {
    const emailExists = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (emailExists) return bad("البريد الإلكتروني مسجّل بالفعل.", 409);
  }

  const passHash = await hashPassword(password);
  const recoveryCode = randomToken(9).toUpperCase();
  const recoveryHash = await sha256hex(recoveryCode);

  const now = new Date().toISOString();
  let res;
  try {
    res = await env.DB.prepare(
      `INSERT INTO users (username, email, pass_hash, is_child, display_name, recovery_code_hash, created_at)
       VALUES (?,?,?,?,?,?,?)`
    ).bind(username, email, passHash, isChild, username, recoveryHash, now).run();
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    if (/UNIQUE/i.test(msg)) {
      return bad("اسم المستخدم أو البريد الإلكتروني مسجّل بالفعل.", 409);
    }
    console.error("register insert error:", msg);
    return bad("تعذّر إنشاء الحساب الآن، حاول مرة أخرى.", 500);
  }

  const userId = res.meta && res.meta.last_row_id;
  const token = await createSession(env, userId, request);
  const row = { id: userId, username, email, is_child: isChild, display_name: username };

  return json({ ok: true, user: publicUser(row), recoveryCode },
    201, { "set-cookie": sessionCookie(token) });
}

export async function onRequestGet() {
  return json({ message: "استخدم POST لإنشاء حساب." }, 405, { allow: "POST" });
}
