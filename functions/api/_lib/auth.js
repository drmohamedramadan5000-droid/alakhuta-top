// Shared auth helpers for alakhuta.top (Cloudflare Pages Functions, D1 binding: DB)
const enc = new TextEncoder();

export const PBKDF2_ITERATIONS = 100000; // Cloudflare Workers WebCrypto max supported iterations
const DUMMY_SALT_B64 = "AAAAAAAAAAAAAAAAAAAAAA==";
const ALLOWED_ORIGINS = new Set([
  "https://alakhuta.top",
  "https://www.alakhuta.top",
  "https://ala-khuta-almustafa.pages.dev",
]);
const ALLOWED_HOSTS = new Set([
  "alakhuta.top",
  "www.alakhuta.top",
  "ala-khuta-almustafa.pages.dev",
]);

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export const bad = (message, status = 400) => json({ message }, status);

export function checkSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Allow non-browser same-origin requests lacking Origin only when Sec-Fetch-Site is absent or same-origin
    const sfs = (request.headers.get("sec-fetch-site") || "").toLowerCase();
    if (sfs && sfs !== "same-origin" && sfs !== "none") return false;
    return true;
  }
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const u = new URL(origin);
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") return true;
  } catch {}
  return false;
}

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

export async function hashPassword(password, saltB64, iterations = PBKDF2_ITERATIONS) {
  const safeIter = Math.min(Math.max(Number(iterations) || PBKDF2_ITERATIONS, 10000), PBKDF2_ITERATIONS);
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: safeIter, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${safeIter}$${b64(salt)}$${b64(bits)}`;
}

export async function dummyVerifyDelay(password) {
  const safePw = typeof password === "string" ? password.slice(0, 200) : "x";
  try { await hashPassword(safePw, DUMMY_SALT_B64, PBKDF2_ITERATIONS); } catch {}
}

export async function verifyPassword(password, stored) {
  if (typeof password !== "string" || password.length > 200) return false;
  const [scheme, iterStr, saltB64, hashB64] = String(stored || "").split("$");
  if (scheme !== "pbkdf2" || !saltB64 || !hashB64) return false;
  const iter = Number(iterStr);
  if (!Number.isFinite(iter) || iter < 10000 || iter > PBKDF2_ITERATIONS) return false;
  try {
    const candidate = await hashPassword(password, saltB64, iter);
    const a = unb64(candidate.split("$")[3]);
    const b = unb64(hashB64);
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  } catch {
    return false;
  }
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
  const nowIso = new Date().toISOString();
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  ).bind(tokenHash, nowIso).first();
  return row || null;
}

export async function createSession(env, userId, request) {
  const token = randomToken(32);
  const tokenHash = await sha256hex(token);
  const nowIso = new Date().toISOString();
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, user_id, created_at, expires_at, ip, ua) VALUES (?,?,?,?,?,?)`
  ).bind(tokenHash, userId, nowIso, expires,
         clientIp(request), (request.headers.get("user-agent") || "").slice(0, 200)).run();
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

// Trust only Cloudflare's verified client IP header to prevent header spoofing.
export function clientIp(request) {
  const ip = (request.headers.get("cf-connecting-ip") || "").trim();
  return ip || "unknown";
}

// [أقصى عدد محاولات, طول النافذة بالثواني]
const RATE_LIMITS = {
  login: [12, 900],        // 12 محاولة دخول لكل IP كل 15 دقيقة
  login_user: [8, 900],    // 8 محاولات دخول لنفس الحساب كل 15 دقيقة
  register: [5, 3600],     // 5 حسابات جديدة لكل IP كل ساعة
  recover: [8, 3600],      // 8 محاولات استعادة لكل IP كل ساعة
};

let rateTableReady = false;

export async function rateLimit(env, request, kind = "login", extraKey = "") {
  const [max, windowSec] = RATE_LIMITS[kind] || RATE_LIMITS.login;
  if (!env || !env.DB) return { ok: false, unavailable: true, retryAfter: 60 };
  const bucketBase = extraKey ? `${kind}:${extraKey}` : `${kind}:${clientIp(request)}`;
  const now = Date.now();
  const since = now - windowSec * 1000;
  try {
    if (!rateTableReady) {
      await env.DB.batch([
        env.DB.prepare("CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT NOT NULL, ts INTEGER NOT NULL)"),
        env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_rate_limits ON rate_limits(bucket, ts)"),
      ]);
      rateTableReady = true;
    }
    const [countRes] = await env.DB.batch([
      env.DB.prepare("SELECT COUNT(*) AS n FROM rate_limits WHERE bucket = ? AND ts >= ?").bind(bucketBase, since),
      env.DB.prepare("INSERT INTO rate_limits (bucket, ts) VALUES (?, ?)").bind(bucketBase, now),
    ]);
    const row = countRes && countRes.results && countRes.results[0];
    const n = (row && Number(row.n)) || 0;
    // Probabilistic cleanup so login/register (max 5-12) also prune stale rows
    if (Math.random() < 0.05) {
      await env.DB.prepare("DELETE FROM rate_limits WHERE ts < ?").bind(now - 86400000).run().catch(() => {});
    }
    if (n >= max) return { ok: false, retryAfter: windowSec };
    return { ok: true, remaining: max - n - 1 };
  } catch (err) {
    console.error("rateLimit error:", err && err.message ? err.message : err);
    return { ok: false, unavailable: true, retryAfter: 60 };
  }
}

export function tooMany(retryAfter = 900) {
  const mins = Math.max(1, Math.round(retryAfter / 60));
  return json(
    { message: `محاولات كثيرة من نفس الشبكة. جرّب مجددًا بعد ${mins} دقيقة.` },
    429,
    { "retry-after": String(retryAfter) }
  );
}

export async function verifyTurnstile(env, request, token) {
  if (!env || !env.TURNSTILE_SECRET) return { ok: true, skipped: true };
  if (!token || typeof token !== "string" || token.length > 4096) {
    return { ok: false, error: "missing-input-response" };
  }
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
    if (!res.ok) return { ok: false, error: "turnstile-http-" + res.status };
    const data = await res.json().catch(() => ({}));
    if (!data || !data.success) {
      return { ok: false, error: (data && data["error-codes"] || []).join(",") || "verification-failed" };
    }
    if (data.hostname && !ALLOWED_HOSTS.has(String(data.hostname).toLowerCase())) {
      return { ok: false, error: "hostname-mismatch" };
    }
    return { ok: true };
  } catch (err) {
    console.error("verifyTurnstile error:", err && err.message ? err.message : err);
    return { ok: false, error: "turnstile-unreachable" };
  }
}

export function captchaFailed() {
  return json({ message: "تحقّق أنك لست روبوتًا، ثم حاول مرة أخرى.", captcha: true }, 400);
}
