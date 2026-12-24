/* Stretch Day reminders. Free software under the GNU AGPL 3.0. No warranty.
   A small alarm clock: it keeps a list of times and locked messages, and hands each one to the phone's own
   notification service (Apple, Google, Mozilla or Microsoft) when its time comes.
   It never sees what a reminder says. Messages are locked on the person's device, and only their phone can open them.
   The first Stretch Day that connects sets the key. After that, nothing works without it. */
import { DurableObject } from "cloudflare:workers";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization,content-type", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-max-age": "86400", "cache-control": "no-store" };
const say = (status, o) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json" } });
const enc = new TextEncoder();
const b64u = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
/* only real notification services, so this can't be used to reach anything else */
const HOSTS = [/^fcm\.googleapis\.com$/, /^web\.push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)+notify\.windows\.com$/];
const okEnd = s => { try { const u = new URL(s); return u.protocol === "https:" && !u.port && !u.username && s.length < 1000 && HOSTS.some(h => h.test(u.hostname)); } catch { return false; } };
const okId = s => typeof s === "string" && /^[\w-]{8,64}$/.test(s);
const MAX = 200, DEVS = 40, LATE = 20 * 60e3, KEEP = 90 * 864e5;

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const path = new URL(req.url).pathname;
    if (path === "/") return say(200, { app: "stretch-day-reminders", v: 1 });
    if (req.method !== "POST") return say(405, { error: "method" });
    if (+(req.headers.get("content-length") || 0) > 1.5e6) return say(413, { error: "size" });
    const key = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!/^[\w-]{40,100}$/.test(key)) return say(401, { error: "key" });
    let o; try { o = await req.json(); } catch { return say(400, { error: "json" }); }
    if (!o || typeof o !== "object") return say(400, { error: "json" });
    const r = await env.CLOCK.get(env.CLOCK.idFromName("family")).run(path, key, o);
    return say(r.status, r.body);
  }
};

export class Clock extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.env = env; this.q = ctx.storage.sql;
    this.q.exec("CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)");
    this.q.exec("CREATE TABLE IF NOT EXISTS dev(id TEXT PRIMARY KEY, ep TEXT, h TEXT, at INTEGER)");
    this.q.exec("CREATE TABLE IF NOT EXISTS item(dev TEXT, t INTEGER, b TEXT, n INTEGER DEFAULT 0)");
    this.q.exec("CREATE INDEX IF NOT EXISTS item_t ON item(t)");
  }
  get(k) { return this.q.exec("SELECT v FROM kv WHERE k=?", k).toArray()[0]?.v; }
  set(k, v) { this.q.exec("INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", k, v); }
  async keys() {
    if (!this.get("priv")) {
      const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]), pub = b64u(await crypto.subtle.exportKey("raw", p.publicKey)), priv = JSON.stringify(await crypto.subtle.exportKey("jwk", p.privateKey));
      if (!this.get("priv")) this.ctx.storage.transactionSync(() => { this.set("priv", priv); this.set("pub", pub); });
    }
    return { pub: this.get("pub"), priv: this.get("priv") };
  }
  async run(path, key, o) {
    const h = b64u(await crypto.subtle.digest("SHA-256", enc.encode(key))), own = this.get("own"), R = (status, body) => ({ status, body });
    if (!own) { if (path !== "/claim") return R(401, { error: "unclaimed" }); this.set("own", h); }
    else if (own !== h) return R(401, { error: "key" });
    if (path === "/claim") return R(200, { pub: (await this.keys()).pub });
    if (path === "/have") { const out = {}; for (const id of (Array.isArray(o.ids) ? o.ids : []).slice(0, DEVS)) if (okId(id)) out[id] = this.q.exec("SELECT h FROM dev WHERE id=?", id).toArray()[0]?.h ?? null; return R(200, { h: out }); }
    if (path === "/off") { if (!okId(o.id)) return R(400, { error: "id" }); this.drop(o.id); await this.next(); return R(200, {}); }
    if (path === "/set") {
      if (!okId(o.id) || !okEnd(o.ep) || typeof o.h !== "string" || o.h.length > 100 || !Array.isArray(o.items) || o.items.length > MAX) return R(400, { error: "shape" });
      const now = Date.now(); for (const x of o.items) if (!x || !Number.isInteger(x.t) || x.t < now - LATE || x.t > now + KEEP || typeof x.b !== "string" || x.b.length > 5500 || !/^[\w-]+$/.test(x.b)) return R(400, { error: "item" });
      if (!this.q.exec("SELECT 1 FROM dev WHERE id=?", o.id).toArray().length && this.q.exec("SELECT COUNT(*) AS c FROM dev").one().c >= DEVS) return R(409, { error: "full" });
      this.ctx.storage.transactionSync(() => {
        this.q.exec("INSERT INTO dev(id,ep,h,at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET ep=excluded.ep,h=excluded.h,at=excluded.at", o.id, o.ep, o.h, now);
        this.q.exec("DELETE FROM item WHERE dev=?", o.id);
        for (const x of o.items) if (x.t > now - 60e3) this.q.exec("INSERT INTO item(dev,t,b) VALUES(?,?,?)", o.id, x.t, x.b);
      });
      await this.next(); return R(200, {});
    }
    if (path === "/test") { /* one message, right now */
      if (!okId(o.id) || typeof o.b !== "string" || o.b.length > 5500 || !/^[\w-]+$/.test(o.b)) return R(400, { error: "shape" });
      const d = this.q.exec("SELECT ep FROM dev WHERE id=?", o.id).toArray()[0]; if (!d) return R(404, { error: "device" });
      const st = await this.send(d.ep, o.b); if (st === 404 || st === 410) { this.drop(o.id); await this.next(); } return R(200, { sent: st >= 200 && st < 300, st });
    }
    return R(404, { error: "path" });
  }
  drop(id) { this.q.exec("DELETE FROM item WHERE dev=?", id); this.q.exec("DELETE FROM dev WHERE id=?", id); }
  async next() { const t = this.q.exec("SELECT MIN(t) AS t FROM item").one().t; if (t == null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(Math.max(Date.now() + 50, t)); }
  /* the signed note that tells the notification service who is sending */
  async sign(ep) {
    const aud = new URL(ep).origin, c = (this.jw = this.jw || {})[aud], now = Math.floor(Date.now() / 1000); if (c && c.exp - now > 3600) return c.v;
    const { pub, priv } = await this.keys(), k = await crypto.subtle.importKey("jwk", JSON.parse(priv), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]), exp = now + 12 * 3600;
    const m = b64u(enc.encode('{"typ":"JWT","alg":"ES256"}')) + "." + b64u(enc.encode(JSON.stringify({ aud, exp, sub: "https://github.com/stretchday/stretchday" })));
    const v = `vapid t=${m}.${b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(m)))}, k=${pub}`; this.jw[aud] = { v, exp }; return v;
  }
  async send(ep, b) {
    try {
      const go = this.env.PUSH_TEST_URL || ep; /* PUSH_TEST_URL is only set when testing */
      const r = await fetch(go, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(10000), headers: { authorization: await this.sign(ep), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "1800", urgency: "high" }, body: un64(b) });
      await r.body?.cancel(); return r.status;
    } catch { return 0; }
  }
  async alarm() {
    const now = Date.now(), L = this.q.exec("SELECT rowid AS i,dev,t,b,n FROM item WHERE t<=? ORDER BY t LIMIT 40", now + 1000).toArray();
    await Promise.all(L.map(async x => {
      /* taken off the list first, so a hiccup can't send the same one over and over */
      this.q.exec("DELETE FROM item WHERE rowid=?", x.i); if (x.t < now - LATE - 600e3) return;
      const d = this.q.exec("SELECT ep FROM dev WHERE id=?", x.dev).toArray()[0]; if (!d) return;
      const st = await this.send(d.ep, x.b);
      if (st === 404 || st === 410) this.drop(x.dev);
      else if ((st === 0 || st === 429 || st >= 500) && x.n < 5) this.q.exec("INSERT INTO item(dev,t,b,n) VALUES(?,?,?,?)", x.dev, Date.now() + 60e3 * (x.n + 1), x.b, x.n + 1);
    }));
    for (const d of this.q.exec("SELECT id FROM dev WHERE at<?", now - KEEP).toArray()) this.drop(d.id);
    await this.next();
  }
}
