const COOLDOWN_MS = 10_000;
const WINDOW_MS = 15 * 60 * 1000;
const WINDOW_MAX = 15;

const SCRIPT_UA =
  /\b(python-requests|python-urllib|httpx|aiohttp|scrapy|mechanize|libwww-perl|go-http-client|okhttp|postmanruntime|insomnia|curl\/)\b/i;

type Bucket = { times: number[] };

const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size < 400) return;
  for (const [key, bucket] of buckets) {
    bucket.times = bucket.times.filter((time) => now - time < WINDOW_MS);
    if (!bucket.times.length) buckets.delete(key);
  }
}

export function clientIp(request: Request): string {
  const cf = request.headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "unknown";
}

export function whatsappRequestAllowed(request: Request): boolean {
  const ua = request.headers.get("user-agent") || "";
  if (!ua.trim() || SCRIPT_UA.test(ua)) return false;

  const site = (request.headers.get("sec-fetch-site") || "").toLowerCase();
  if (site === "same-origin" || site === "same-site") return true;
  if (site) return false;

  const host = (request.headers.get("host") || "").toLowerCase();
  if (!host) return false;
  const matches = (value: string) => {
    try {
      return new URL(value).host.toLowerCase() === host;
    } catch {
      return false;
    }
  };
  const origin = request.headers.get("origin") || "";
  const referer = request.headers.get("referer") || "";
  if (origin) return matches(origin);
  if (referer) return matches(referer);
  return false;
}

/** Records the hit when it is allowed. One bucket covers every WhatsApp consult from that IP. */
export function takeWhatsappSlot(ip: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  prune(now);
  const key = `wa:${ip}`;
  const bucket = buckets.get(key) ?? { times: [] };
  bucket.times = bucket.times.filter((time) => now - time < WINDOW_MS);
  const last = bucket.times.length ? bucket.times[bucket.times.length - 1] : undefined;
  if (last && now - last < COOLDOWN_MS) {
    buckets.set(key, bucket);
    return { ok: false, retryAfter: Math.ceil((COOLDOWN_MS - (now - last)) / 1000) };
  }
  if (bucket.times.length >= WINDOW_MAX) {
    const oldest = bucket.times[0] ?? now;
    buckets.set(key, bucket);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)) };
  }
  bucket.times.push(now);
  buckets.set(key, bucket);
  return { ok: true };
}
