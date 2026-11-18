/** Turns a Google Maps share link into an embed centered on that exact pin. */

const MAP_HOST =
  /(^|\.)google\.[a-z.]+$|^maps\.app\.goo\.gl$|^goo\.gl$|^maps\.google\.com$/i;

export function normalizeMapUrl(raw: unknown): string | null {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  const iframe = value.match(/src=["']([^"']+)["']/i);
  const candidate = (iframe?.[1] || value).trim();
  try {
    const url = new URL(
      candidate.startsWith("//") ? `https:${candidate}` : candidate,
    );
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    const host = url.hostname.replace(/^www\./, "");
    if (!MAP_HOST.test(host)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return 17;
  return Math.min(21, Math.max(3, Math.round(value)));
}

function coord(lat: number, lng: number, zoom?: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng, zoom: zoom == null ? 17 : clampZoom(zoom) };
}

function parseLatLng(value: string) {
  const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  return coord(Number(match[1]), Number(match[2]));
}

function zoomFrom(text: string): number | undefined {
  const match = text.match(/@-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?,(\d+(?:\.\d+)?)z/);
  return match ? clampZoom(Number(match[1])) : undefined;
}

function pinFromUrl(url: URL) {
  const text = `${url.pathname}${url.search}${url.hash}`;
  const precise = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (precise) {
    return coord(Number(precise[1]), Number(precise[2]), zoomFrom(text));
  }
  const view = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)z)?/);
  if (view) {
    return coord(
      Number(view[1]),
      Number(view[2]),
      view[3] ? Number(view[3]) : undefined,
    );
  }
  for (const key of ["q", "query", "ll", "center", "destination"]) {
    const value = url.searchParams.get(key);
    const parsed = value ? parseLatLng(value) : null;
    if (parsed) return parsed;
  }
  return null;
}

export function googleMapsEmbedSrc(raw: string): string | null {
  const normalized = normalizeMapUrl(raw);
  if (!normalized) return null;
  const url = new URL(normalized);
  if (
    url.pathname.includes("/maps/embed") ||
    url.searchParams.get("output") === "embed"
  ) {
    return url.toString();
  }

  const pin = pinFromUrl(url);
  if (pin) {
    return `https://maps.google.com/maps?q=${pin.lat},${pin.lng}&hl=es&z=${pin.zoom}&output=embed`;
  }

  const cid = url.searchParams.get("cid");
  if (cid && /^\d+$/.test(cid)) {
    return `https://maps.google.com/maps?cid=${encodeURIComponent(cid)}&hl=es&output=embed`;
  }

  const query = url.searchParams.get("q") || url.searchParams.get("query");
  if (query) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&hl=es&z=16&output=embed`;
  }

  const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
  if (place) {
    const name = decodeURIComponent(place[1].replace(/\+/g, " "));
    if (name) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(name)}&hl=es&z=16&output=embed`;
    }
  }
  return null;
}
