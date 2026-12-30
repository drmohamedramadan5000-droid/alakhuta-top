// Shared auth helpers for alakhuta.top (Cloudflare Pages Functions, D1 binding: DB)
const enc = new TextEncoder();

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export const bad = (message, status = 400) => json({ message }, status);

export function normalizeUsername(u) {
  return String(u || "").trim().toLowerCase();
}

export function validUsername(u) {
  return /^[a-z0-9._-]{3,32}$/.test(u);
}

export function validPassword(p) {
  return typeof p === "string" && p.length >= 8 && p.length <= 200;
}

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function hashPassword(password, saltB64, iterations = 210000) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${iterations}$${b64(salt)}$${b64(bits)}`;
}

export async function verifyPassword(password, stored) {
  const [scheme, iter, saltB64, hashB64] = String(stored || "").split("$");
  if (scheme !== "pbkdf2" || !saltB64 || !hashB64) return false;
  const candidate = await hashPassword(password, saltB64, Number(iter) || 210000);
  const a = unb64(candidate.split("$")[3]);
  const b = unb64(hashB64);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export const randomToken = (bytes = 32) =>
  b64(crypto.getRandomValues(new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export async function sha256hex(s) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const SESSION_COOKIE = "kh_session";
export const SESSION_DAYS = 30;

export function sessionCookie(token, maxAge = SESSION_DAYS * 86400) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

export function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name || row.username,
    isChild: !!row.is_child,
    email: row.email || null,
  };
}

export async function currentUser(request, env) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await sha256hex(token);
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > datetime('now')`
  ).bind(tokenHash).first();
  return row || null;
}

export async function createSession(env, userId, request) {
  const token = randomToken(32);
  const tokenHash = await sha256hex(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, user_id, created_at, expires_at, ip, ua) VALUES (?,?,?,?,?,?)`
  ).bind(tokenHash, userId, new Date().toISOString(), expires,
         request.headers.get("cf-connecting-ip") || "", (request.headers.get("user-agent") || "").slice(0, 200)).run();
  return token;
}

export async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}

export function methodNotAllowed(allow = "POST") {
  return json({ message: "الطريقة غير مسموحة." }, 405, { allow });
}

/* ============================================================
   حماية إضافية: تحديد معدّل الطلبات (rate limiting) + Turnstile
   ============================================================ */

export function clientIp(request) {
  const h = request.headers;
  return (h.get("cf-connecting-ip") || h.get("x-real-ip") || h.get("x-forwarded-for") || "")
    .split(",")[0].trim() || "unknown";
}

// [أقصى عدد محاولات, طول النافذة بالثواني]
const RATE_LIMITS = {
  login: [12, 900],      // ١٢ محاولة دخول لكل IP كل ١٥ دقيقة
  register: [5, 3600],   // ٥ حسابات جديدة لكل IP كل ساعة
  recover: [8, 3600],    // ٨ محاولات استعادة لكل IP كل ساعة
};

let rateTableReady = false;

/**
 * يرجّع {ok:true} لو الطلب مسموح، أو {ok:false, retryAfter} لو تعدّى الحد.
 * لو قاعدة البيانات وقعت، منقفلش الموقع على الناس: بنسمح وبنرجّع degraded.
 */
export async function rateLimit(env, request, kind = "login") {
  const [max, windowSec] = RATE_LIMITS[kind] || RATE_LIMITS.login;
  if (!env || !env.DB) return { ok: true, degraded: true };
  const bucket = `${kind}:${clientIp(request)}`;
  const now = Date.now();
  const since = now - windowSec * 1000;
  try {
    if (!rateTableReady) {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT NOT NULL, ts INTEGER NOT NULL)"
      ).run();
      await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_rate_limits ON rate_limits(bucket, ts)").run();
      rateTableReady = true;
    }
    const row = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM rate_limits WHERE bucket = ? AND ts >= ?"
    ).bind(bucket, since).first();
    const n = (row && Number(row.n)) || 0;
    if (n >= max) return { ok: false, retryAfter: windowSec };
    await env.DB.prepare("INSERT INTO rate_limits (bucket, ts) VALUES (?, ?)").bind(bucket, now).run();
    // تنظيف دوري خفيف: مرة من كل ~٢٠ محاولة
    if (n % 20 === 19) {
      await env.DB.prepare("DELETE FROM rate_limits WHERE ts < ?").bind(now - 86400000).run();
    }
    return { ok: true, remaining: max - n - 1 };
  } catch (err) {
    return { ok: true, degraded: true };
  }
}

export function tooMany(retryAfter = 900) {
  const mins = Math.max(1, Math.round(retryAfter / 60));
  return json(
    { message: `محاولات كتير من نفس الشبكة. جرّب تاني بعد ${mins} دقيقة.` },
    429,
    { "retry-after": String(retryAfter) }
  );
}

/**
 * تحقّق من توكن Cloudflare Turnstile (مجاني).
 * لو TURNSTILE_SECRET مش مضبوط في متغيرات الصفحة، بترجع skipped:true
 * عشان الموقع يفضل شغّال لحد ما المفاتيح تتحط.
 */
export async function verifyTurnstile(env, request, token) {
  if (!env || !env.TURNSTILE_SECRET) return { ok: true, skipped: true };
  if (!token || typeof token !== "string") return { ok: false, error: "missing-input-response" };
  try {
    const form = new URLSearchParams();
    form.set("secret", env.TURNSTILE_SECRET);
    form.set("response", token);
    const ip = clientIp(request);
    if (ip && ip !== "unknown") form.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (data && data.success) return { ok: true };
    return { ok: false, error: (data["error-codes"] || []).join(",") || "verification-failed" };
  } catch (err) {
    // لو خدمة Turnstile نفسها وقعت، منمنعش الدخول
    return { ok: true, degraded: true };
  }
}

export function captchaFailed() {
  return json({ message: "تحقّق إنك مش روبوت، وبعدين جرّب تاني.", captcha: true }, 400);
}
