import { fetchPublishedProductPaths } from "@/lib/directus";

const SITE = "https://redex.ec";

const STATIC_PATHS = [
  "/",
  "/products",
  "/applications",
  "/about",
  "/contact",
  "/politica-de-privacidad",
  "/catalogo",
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function lastmod(value: string | null | undefined): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return null;
  return new Date(time).toISOString();
}

export async function renderSitemap(): Promise<string> {
  const urls = new Map<string, string | null>();
  for (const path of STATIC_PATHS) urls.set(path, null);

  try {
    let products: Array<{ slug?: string | null; date_updated?: string | null }>;
    try {
      products = await fetchPublishedProductPaths();
    } catch (error) {
      console.error(error);
      const mod = await import("./catalog-fallback.json");
      const baked = (mod.default ?? mod) as {
        paths?: Array<{ slug?: string | null; date_updated?: string | null }>;
      };
      products = baked.paths ?? [];
    }
    for (const product of products) {
      const slug = String(product.slug || "").trim();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) continue;
      urls.set(`/products/${slug}`, lastmod(product.date_updated));
    }
  } catch (error) {
    console.error(error);
  }

  const body = [...urls.entries()]
    .map(([path, updated]) => {
      const loc = `${SITE}${path === "/" ? "/" : path}`;
      const when = updated ? `<lastmod>${updated}</lastmod>` : "";
      return `<url><loc>${escapeXml(loc)}</loc>${when}</url>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>\n`;
}
