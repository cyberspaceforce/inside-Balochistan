// Vercel serverless function: records a visit in Supabase and returns site totals.
//   POST /api/track  -> record this visit, respond { visits, visitors }
//   GET  /api/track  -> respond { visits, visitors } without recording
// Needs Vercel env vars SUPABASE_URL and SUPABASE_SECRET_KEY (optional: IP_HASH_SALT).
const crypto = require("crypto");

const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|headless|lighthouse|monitor|curl|wget|python-requests/i;

function clip(v, n = 500) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, n) : null;
}

function header(req, name) {
  const v = req.headers[name];
  if (!v) return null;
  try { return decodeURIComponent(Array.isArray(v) ? v[0] : v); } catch { return String(v); }
}

function deviceFrom(ua) {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  if (/Mobi|iPhone|iPod|Android|IEMobile|Opera Mini/i.test(ua)) return "mobile";
  return "desktop";
}

async function rpc(fn, body) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const headers = { apikey: key, "Content-Type": "application/json" };
  // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys don't.
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  const base = process.env.SUPABASE_URL.replace(/\/+$/, "");
  const r = await fetch(`${base}/rest/v1/rpc/${fn}`, { method: "POST", headers, body: JSON.stringify(body || {}) });
  if (!r.ok) throw new Error(`Supabase ${fn} failed: ${r.status} ${await r.text()}`);
  return r.json();
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    return res.status(503).json({ error: "Visit tracking is not configured." });
  }
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const ua = header(req, "user-agent") || "";
    if (req.method === "GET" || BOT_RE.test(ua)) {
      return res.status(200).json(await rpc("visit_stats"));
    }

    let b = req.body || {};
    if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }

    const ip = (header(req, "x-forwarded-for") || header(req, "x-real-ip") || "").split(",")[0].trim();
    const ipHash = ip
      ? crypto.createHash("sha256").update(ip + "|" + (process.env.IP_HASH_SALT || "inside-balochistan")).digest("hex")
      : null;

    const stats = await rpc("record_visit", {
      v: {
        visitor_id: clip(b.visitorId, 64),
        session_id: clip(b.sessionId, 64),
        ip_hash: ipHash,
        country: clip(header(req, "x-vercel-ip-country"), 8),
        region: clip(header(req, "x-vercel-ip-country-region"), 16),
        city: clip(header(req, "x-vercel-ip-city"), 120),
        latitude: clip(header(req, "x-vercel-ip-latitude"), 20),
        longitude: clip(header(req, "x-vercel-ip-longitude"), 20),
        timezone: clip(header(req, "x-vercel-ip-timezone") || b.timezone, 64),
        path: clip(b.path, 300),
        referrer: clip(b.referrer, 500),
        user_agent: clip(ua, 500),
        device: deviceFrom(ua),
        language: clip(b.language, 35),
        screen: clip(b.screen, 20),
        viewport: clip(b.viewport, 20),
      },
    });
    return res.status(200).json(stats);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Could not record visit." });
  }
};
