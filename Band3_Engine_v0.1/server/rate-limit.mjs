// Einfache Begrenzung der KI-Anfragen bei öffentlicher Nutzung (Pflichtenheft Kap. 9).
// Bewusst ohne externe Abhängigkeit: ein Zähler pro IP-Adresse im Arbeitsspeicher.
// Für den Betrieb hinter mehreren Serverprozessen genügt das nicht - dafür wäre ein
// gemeinsamer Speicher (z. B. Redis) nötig; für eine einzelne Instanz reicht es.

const WINDOW_MS = Number(process.env.AI_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const MAX_REQUESTS = Number(process.env.AI_RATE_LIMIT_MAX || 20);

const hits = new Map(); // ip -> [timestamps]

export function rateLimit(req, res, next) {
  const ip = req.ip || req.connection?.remoteAddress || "unknown";
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const timestamps = (hits.get(ip) || []).filter((t) => t > windowStart);
  timestamps.push(now);
  hits.set(ip, timestamps);

  if (timestamps.length > MAX_REQUESTS) {
    res.status(429).json({
      error: "Zu viele KI-Anfragen in kurzer Zeit. Bitte in ein paar Minuten erneut versuchen."
    });
    return;
  }
  next();
}

// Verhindert unbegrenztes Wachstum der Map bei langlaufendem Prozess.
setInterval(() => {
  const windowStart = Date.now() - WINDOW_MS;
  for (const [ip, timestamps] of hits) {
    const kept = timestamps.filter((t) => t > windowStart);
    if (kept.length === 0) hits.delete(ip);
    else hits.set(ip, kept);
  }
}, WINDOW_MS).unref();
