"use strict";
/* One favourites store for the whole site: shape {u,t,ts}.
   Local list lives in localStorage "noor-bookmarks"; server list is /api/favourites.
   Adding while signed in posts immediately; a failed post is queued and retried. */
(() => {
  const KEY = "noor-bookmarks", QKEY = "fav-queue", MKEY = "fav-migrated";
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  function cleanFavUrl(raw) {
    const s = String(raw || "").trim().replace(/^\/+/, "");
    if (!s || s.includes("..")) return "";
    return s.replace(/\.html$/i, "");
  }
  function normalizeFav(x) {
    if (!x) return null;
    const u = cleanFavUrl(x.u || x.url);
    if (!u) return null;
    return { u, t: x.t || x.title || u, ts: Number(x.ts) || Date.now() };
  }
  function mergeFavs(a, b) {
    const m = new Map();
    for (const x of [...(a || []), ...(b || [])].map(normalizeFav).filter(Boolean)) {
      const old = m.get(x.u);
      if (!old || x.ts > old.ts) m.set(x.u, x);
    }
    return [...m.values()].sort((p, q) => q.ts - p.ts);
  }
  function localFavs() { return mergeFavs(read(KEY), []); }

  async function post(items) {
    const res = await fetch("/api/favourites", {
      method: "POST", credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: items.map(({ u, t }) => ({ u, t })) })
    });
    if (!res.ok) throw new Error("favourites " + res.status);
    return res;
  }

  function enqueue(fav) { write(QKEY, mergeFavs(read(QKEY), [fav])); }

  async function flushQueue() {
    const q = mergeFavs(read(QKEY), []);
    if (!q.length) return 0;
    try {
      await post(q);
      write(QKEY, []);
      return q.length;
    } catch { return 0; }
  }

  async function add(fav) {
    const f = normalizeFav(fav);
    if (!f) return null;
    write(KEY, mergeFavs(read(KEY), [f]));
    try { await post([f]); } catch { enqueue(f); }
    return f;
  }

  async function migrate() {
    if (localStorage.getItem(MKEY)) return 0;
    const list = localFavs();
    if (list.length) {
      try { await post(list); } catch { return 0; }
    }
    try { localStorage.setItem(MKEY, "1"); } catch {}
    return list.length;
  }

  async function remove(url) {
    const clean = cleanFavUrl(url);
    if (!clean) return false;
    write(KEY, localFavs().filter(x => x.u !== clean));
    try {
      const res = await fetch("/api/favourites", {
        method: "DELETE", credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: clean })
      });
      return res.ok;
    } catch { return false; }
  }
  window.KhutaFavs = { cleanFavUrl, normalizeFav, mergeFavs, localFavs, add, remove, flushQueue, migrate, post };
  window.addEventListener("online", () => { flushQueue(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) flushQueue(); });
  setTimeout(() => { flushQueue(); migrate(); }, 1200);
})();
