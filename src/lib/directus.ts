import { googleMapsEmbedSrc } from "@/lib/maps";

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type ProductVariant = {
  id: string;
  status?: string | null;
  sort?: number | null;
  sku?: string | null;
  price?: string | number | null;
  tax_rate?: string | number | null;
  tax_included?: boolean | null;
  attributes?: Record<string, unknown> | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku?: string | null;
  description?: string | null;
  price?: string | number | null;
  tax_rate?: string | number | null;
  tax_included?: boolean | null;
  currency?: string | null;
  datasheet_enabled?: boolean | null;
  datasheet_url?: string | null;
  datasheet_images?: string[] | null;
  category?: Category | null;
  images?: Array<{
    id?: string;
    directus_files_id?: { id: string } | string | null;
  }> | null;
  variants?: ProductVariant[] | null;
};

export type DiscountTier = {
  id?: string;
  sort?: number | null;
  min_quantity?: number | null;
  min_subtotal?: number | string | null;
  type?: "percentage" | "fixed" | string | null;
  value: number | string;
};

export type StoreDiscount = {
  id: string;
  name: string;
  status?: string | null;
  type: "percentage" | "fixed" | string;
  value: number | string;
  applies_to: "variant" | "product" | "category" | string;
  threshold_type?: "quantity" | "money" | string | null;
  min_quantity?: number | null;
  min_subtotal?: number | string | null;
  target_ids?: string[] | string | null;
  product?: string | { id: string } | null;
  variant?: string | { id: string } | null;
  category?: string | { id: string } | null;
  starts_at?: string | null;
  ends_at?: string | null;
  tiers?: DiscountTier[] | null;
  tier_breaks?: DiscountTier[] | null;
};

const DIRECTUS_URL = (
  import.meta.env.VITE_DIRECTUS_URL || "https://zyklo.sulbase.com"
).replace(/\/$/, "");

const TENANT_SLUG = import.meta.env.VITE_TENANT_SLUG || "redex";

const SKIP_ATTR_KEYS = new Set(["is_physical", "taxable", "tax_included"]);

import { runtimeEnv } from "@/lib/runtime-env";

/** Static token only on the server (SSR/loader). Never expose via VITE_*. */
function serverDirectusToken(): string | undefined {
  return runtimeEnv("DIRECTUS_TOKEN");
}

function buildUrl(path: string, params: Record<string, string>) {
  const url = new URL(`${DIRECTUS_URL}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return url.toString();
}

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Cloudflare blocks Node's TLS fingerprint. curl with a browser UA is allowed. */
function nodeChildProcess():
  | { spawn: (cmd: string, args: string[], opts: { stdio: ["pipe", "pipe", "pipe"] }) => NodeSpawn }
  | null {
  try {
    const getBuiltin = (process as { getBuiltinModule?: (name: string) => unknown }).getBuiltinModule;
    if (typeof getBuiltin !== "function") return null;
    if (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") return null;
    return getBuiltin("node:child_process") as {
      spawn: (cmd: string, args: string[], opts: { stdio: ["pipe", "pipe", "pipe"] }) => NodeSpawn;
    };
  } catch {
    return null;
  }
}

type NodeSpawn = {
  stdin: { end: (data?: string) => void };
  stdout: { on: (ev: "data", cb: (chunk: Buffer) => void) => void };
  stderr: { on: (ev: "data", cb: (chunk: Buffer) => void) => void };
  on: (ev: "error" | "close", cb: (value: Error | number | null) => void) => void;
};

function curlFetch(url: string, init: { method?: string; headers: Record<string, string>; body?: string }): Promise<Response> {
  const childProcess = nodeChildProcess();
  if (!childProcess) return fetch(url, init);
  const args = ["-g", "-sS", "-A", BROWSER_UA, "-X", init.method || "GET", "-w", "\n__HTTP__:%{http_code}"];
  for (const [key, value] of Object.entries(init.headers)) {
    if (key.toLowerCase() === "user-agent") continue;
    args.push("-H", `${key}: ${value}`);
  }
  args.push(url);
  return new Promise((resolve, reject) => {
    const child = childProcess.spawn("curl", args, { stdio: ["pipe", "pipe", "pipe"] });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on("data", (chunk) => out.push(chunk));
    child.stderr.on("data", (chunk) => err.push(chunk));
    child.on("error", (error) => reject(error));
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(Buffer.concat(err).toString() || `curl exited ${code}`));
        return;
      }
      const text = Buffer.concat(out).toString("utf8");
      const markerLabel = "\n__HTTP__:";
      const marker = text.lastIndexOf(markerLabel);
      const status = Number(marker >= 0 ? text.slice(marker + markerLabel.length).trim() : 0);
      const body = marker >= 0 ? text.slice(0, marker) : text;
      resolve(new Response(body, { status: Number.isFinite(status) && status > 0 ? status : 502 }));
    });
    child.stdin.end(init.body);
  });
}

export async function directusFetch(
  url: string,
  init: { method?: string; headers?: Record<string, string>; body?: string } = {},
): Promise<Response> {
  const headers = { ...(init.headers || {}), "User-Agent": BROWSER_UA };
  if (nodeChildProcess()) return curlFetch(url, { ...init, headers });
  return fetch(url, { ...init, headers });
}

const JSON_CACHE_MS = 60_000;
const JSON_STALE_MS = 5 * 60_000;
const jsonCache = new Map<string, { at: number; data: unknown }>();

function jsonCacheKey(path: string, params: Record<string, string>) {
  return (
    path +
    "\n" +
    Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join("&")
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function edgeCache(): Cache | null {
  const storage = (globalThis as { caches?: { default?: Cache } }).caches;
  return storage?.default ?? null;
}

function edgeCacheRequest(key: string) {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return new Request(`https://redex.ec/__catalog/${(hash >>> 0).toString(16)}`);
}

async function readEdgeCache(key: string): Promise<unknown | undefined> {
  try {
    const hit = await edgeCache()?.match(edgeCacheRequest(key));
    if (!hit) return undefined;
    return await hit.json();
  } catch {
    return undefined;
  }
}

async function writeEdgeCache(key: string, data: unknown) {
  try {
    const cache = edgeCache();
    if (!cache) return;
    await cache.put(
      edgeCacheRequest(key),
      new Response(JSON.stringify(data), {
        headers: {
          "content-type": "application/json",
          "cache-control": "public, max-age=86400",
        },
      }),
    );
  } catch {
    /* A full cache is optional. The baked catalog still answers. */
  }
}

function isChallenge(res: Response, body: string) {
  const type = res.headers.get("content-type") || "";
  return (
    Boolean(res.headers.get("cf-mitigated")) ||
    type.includes("text/html") ||
    body.includes("Just a moment") ||
    body.includes("cf-browser-verification")
  );
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const key = jsonCacheKey(path, params);
  const cached = jsonCache.get(key);
  if (cached && Date.now() - cached.at < JSON_CACHE_MS) return cached.data as T;

  const headers: Record<string, string> = { Accept: "application/json" };
  const token = serverDirectusToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await directusFetch(buildUrl(path, params), { headers });
    if (res.ok) {
      const json = (await res.json()) as { data: T };
      jsonCache.set(key, { at: Date.now(), data: json.data });
      await writeEdgeCache(key, json.data);
      return json.data;
    }
    lastStatus = res.status;
    const body = await res.text();
    const retryable = isChallenge(res, body) || res.status === 429 || res.status >= 500 || res.status === 403;
    if (!retryable || attempt === 2) break;
    await sleep(250 * (attempt + 1));
  }

  if (cached && Date.now() - cached.at < JSON_STALE_MS) return cached.data as T;
  const edged = await readEdgeCache(key);
  if (edged !== undefined) {
    jsonCache.set(key, { at: Date.now(), data: edged });
    return edged as T;
  }
  throw new Error(`Directus ${lastStatus}: ${path}`);
}

export async function fetchPublishedCategories(): Promise<Category[]> {
  return getJson<Category[]>("/items/categories", {
    "filter[status][_eq]": "published",
    "filter[tenant][slug][_eq]": TENANT_SLUG,
    fields: "id,name,slug",
    sort: "sort,name",
    limit: "-1",
  });
}

export async function fetchPublishedProductPaths(): Promise<
  Array<{ slug: string; date_updated?: string | null }>
> {
  const params = {
    "filter[status][_eq]": "published",
    "filter[tenant][slug][_eq]": TENANT_SLUG,
    sort: "sort,name",
    limit: "-1",
  };
  try {
    return await getJson("/items/products", { ...params, fields: "slug,date_updated" });
  } catch {
    return getJson("/items/products", { ...params, fields: "slug" });
  }
}

export async function fetchPublishedProducts(): Promise<Product[]> {
  return getJson<Product[]>("/items/products", {
    "filter[status][_eq]": "published",
    "filter[tenant][slug][_eq]": TENANT_SLUG,
    fields:
      "id,name,slug,sku,description,price,tax_rate,tax_included,currency,datasheet_enabled,datasheet_url,datasheet_images,category.id,category.name,category.slug,images.id,images.directus_files_id.id,variants.id,variants.status,variants.sort,variants.sku,variants.price,variants.tax_rate,variants.attributes",
    sort: "sort,name",
    limit: "-1",
  });
}

function discountIsLive(d: StoreDiscount): boolean {
  if (d.status && d.status !== "active") return false;
  const now = Date.now();
  if (d.starts_at && Date.parse(d.starts_at) > now) return false;
  if (d.ends_at && Date.parse(d.ends_at) < now) return false;
  return true;
}

const DISCOUNT_FIELDS =
  "id,name,status,type,value,applies_to,threshold_type,min_quantity,min_subtotal,target_ids,product,variant,category,starts_at,ends_at,tier_breaks";
const DISCOUNT_FIELDS_WITH_TIERS = `${DISCOUNT_FIELDS},tiers.id,tiers.sort,tiers.min_quantity,tiers.min_subtotal,tiers.type,tiers.value`;

export async function fetchActiveDiscounts(): Promise<StoreDiscount[]> {
  const params = {
    "filter[status][_eq]": "active",
    "filter[tenant][slug][_eq]": TENANT_SLUG,
    sort: "-date_updated",
    limit: "-1",
  };
  try {
    const rows = await getJson<StoreDiscount[]>("/items/discounts", {
      ...params,
      fields: DISCOUNT_FIELDS_WITH_TIERS,
    });
    return (Array.isArray(rows) ? rows : []).filter(discountIsLive);
  } catch {
    try {
      const rows = await getJson<StoreDiscount[]>("/items/discounts", {
        ...params,
        fields: DISCOUNT_FIELDS,
      });
      return (Array.isArray(rows) ? rows : []).filter(discountIsLive);
    } catch {
      return [];
    }
  }
}

export type StoreSocialLink = {
  key: string;
  label: string;
  href: string;
};

export type StorefrontVideo = {
  title: string | null;
  embedUrl: string;
};

export type BankAccount = {
  bank: string;
  accountHolder: string;
  accountNumber: string;
  accountType: "savings" | "checking";
};

export type StorefrontPayments = {
  transferEnabled: boolean;
  cashEnabled: boolean;
  instructions: string | null;
  accounts: BankAccount[];
};

export type TechnicalSheet = {
  title: string;
  href: string;
  category?: string;
};

export type StoreFaq = {
  question: string;
  answer: string;
};

const FAQ_LIMIT = 10;

export function parseStoreFaqs(raw: unknown): StoreFaq[] {
  if (!Array.isArray(raw)) return [];
  const faqs: StoreFaq[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const question = String(row.question || "").trim();
    const answer = String(row.answer || "").trim();
    if (!question || !answer) continue;
    faqs.push({ question, answer });
    if (faqs.length >= FAQ_LIMIT) break;
  }
  return faqs;
}

export type StorefrontContact = {
  name: string;
  tagline: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  whatsappHref: string | null;
  address: string | null;
  mapEmbed: string | null;
  hours: string | null;
  faqs: StoreFaq[];
  social: StoreSocialLink[];
  categories: Category[];
  welcomeVideo: StorefrontVideo | null;
  payments: StorefrontPayments;
  technicalSheet: TechnicalSheet | null;
  documents: TechnicalSheet[];
};

export const EMPTY_PAYMENTS: StorefrontPayments = {
  transferEnabled: false,
  cashEnabled: false,
  instructions: null,
  accounts: [],
};

export const EMPTY_STOREFRONT: StorefrontContact = {
  name: "REDEX",
  tagline: null,
  email: null,
  phone: null,
  whatsapp: null,
  whatsappHref: null,
  address: null,
  mapEmbed: null,
  hours: null,
  faqs: [],
  social: [],
  categories: [],
  welcomeVideo: null,
  payments: EMPTY_PAYMENTS,
  technicalSheet: null,
  documents: [],
};

const STORE_NETWORKS = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
  { key: "x", label: "X" },
  { key: "pinterest", label: "Pinterest" },
  { key: "linkedin", label: "LinkedIn" },
] as const;

export function resolveVideoEmbed(url?: string | null): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const isYoutube = /(youtube\.com|youtu\.be)/i.test(trimmed);
  const isVimeo = /vimeo\.com/i.test(trimmed);
  if (!isYoutube && !isVimeo) return null;

  try {
    const u = new URL(trimmed);
    if (isYoutube) {
      let id: string | null = null;
      if (u.hostname.includes("youtu.be")) {
        id = u.pathname.replace(/^\//, "").split("/")[0] || null;
      } else if (u.pathname.startsWith("/embed/")) {
        id = u.pathname.split("/")[2] || null;
      } else if (u.pathname.startsWith("/shorts/")) {
        id = u.pathname.split("/")[2] || null;
      } else {
        id = u.searchParams.get("v");
      }
      if (!id || !/^[\w-]{6,}$/.test(id)) return null;
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    const parts = u.pathname.split("/").filter(Boolean);
    const id = parts.find((p) => /^\d+$/.test(p)) || null;
    if (!id) return null;
    return `https://player.vimeo.com/video/${id}`;
  } catch {
    return null;
  }
}

async function fetchWelcomeVideo(): Promise<StorefrontVideo | null> {
  try {
    const rows = await getJson<
      Array<{ title?: string | null; url?: string | null; sort?: number | null }>
    >("/items/videos", {
      "filter[status][_eq]": "published",
      "filter[slot][_eq]": "welcome",
      "filter[tenant][slug][_eq]": TENANT_SLUG,
      fields: "title,url,sort",
      sort: "sort",
      limit: "1",
    });
    const row = Array.isArray(rows) ? rows[0] : null;
    const embedUrl = resolveVideoEmbed(row?.url);
    if (!embedUrl) return null;
    const title = String(row?.title || "").trim();
    return { title: title || null, embedUrl };
  } catch {
    return null;
  }
}

function normalizeSocialUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[\w.-]+\.[\w.-]+/.test(trimmed)) return `https://${trimmed}`;
  return null;
}

function asRecord(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  return {};
}

function documentIsCatalog(item: Record<string, unknown>): boolean {
  const flag = item.is_catalog;
  return flag === true || flag === "true" || flag === 1 || flag === "1";
}

function parseDocuments(raw: unknown): TechnicalSheet[] {
  const list = asRecord(raw).documents;
  if (!Array.isArray(list) || !list.length) return [];
  let catalogFileId: string | null = null;
  for (const row of list) {
    const item = asRecord(row);
    const fileId = String(item.file_id || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(fileId)) continue;
    if (documentIsCatalog(item)) {
      catalogFileId = fileId;
      break;
    }
  }
  const docs: TechnicalSheet[] = [];
  for (let i = 0; i < list.length; i++) {
    const item = asRecord(list[i]);
    const fileId = String(item.file_id || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(fileId)) continue;
    const title =
      String(item.title || "").trim() ||
      (catalogFileId && fileId === catalogFileId ? "Catálogo" : "Documento");
    const category = String(item.category || "").trim().slice(0, 40) || "Documentos";
    docs.push({
      title,
      href: catalogFileId && fileId === catalogFileId ? "/catalogo" : `/documentos/${fileId}`,
      category,
    });
  }
  return docs;
}

function parseTechnicalSheet(raw: unknown): TechnicalSheet | null {
  const list = asRecord(raw).documents;
  if (!Array.isArray(list) || !list.length) return null;
  for (const row of list) {
    const item = asRecord(row);
    const fileId = String(item.file_id || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(fileId) || !documentIsCatalog(item)) continue;
    const title = String(item.title || "").trim() || "Catálogo";
    const category = String(item.category || "").trim().slice(0, 40) || "Documentos";
    return { title, href: "/catalogo", category };
  }
  return null;
}

function catalogFile(raw: unknown, wantedId?: string): { id: string; filename: string } | null {
  const list = asRecord(raw).documents;
  if (!Array.isArray(list) || !list.length) return null;
  const entry = wantedId
    ? list.find(
        (row) =>
          String(asRecord(row).file_id || "").trim().toLowerCase() === wantedId.toLowerCase(),
      )
    : list.find((row) => documentIsCatalog(asRecord(row)));
  if (!entry) return null;
  const item = asRecord(entry);
  const id = String(item.file_id || "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rawName = String(item.filename || "documento-redex.pdf").trim();
  const filename = rawName.replace(/[^\w.\-]+/g, "") || "documento-redex.pdf";
  return { id, filename: filename.toLowerCase().endsWith(".pdf") ? filename : `${filename}.pdf` };
}

/** Same-origin PDF so the browser opens it in its own viewer. */
export async function openCatalogPdf(fileId?: string): Promise<Response> {
  let file: { id: string; filename: string } | null = null;
  try {
    const rows = await getJson<Array<{ settings?: unknown }>>("/items/tenants", {
      "filter[slug][_eq]": TENANT_SLUG,
      fields: "settings",
      limit: "1",
    });
    file = catalogFile(rows?.[0]?.settings, fileId);
  } catch {
    file = null;
  }
  if (!file) {
    return new Response("No hay documento publicado.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const headers: Record<string, string> = { Accept: "application/pdf" };
  const token = serverDirectusToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const asset = await directusBinary(`${DIRECTUS_URL}/assets/${file.id}`, headers);
  if (asset.status < 200 || asset.status >= 300 || asset.body.byteLength < 5) {
    return new Response("No se pudo abrir el catálogo.", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(asset.body, {
    status: 200,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${file.filename}"`,
      "content-length": String(asset.body.byteLength),
      "cache-control": "private, max-age=120",
    },
  });
}

/** curlFetch decodes the body as text and corrupts PDFs. Keep these bytes intact. */
function directusBinary(
  url: string,
  headers: Record<string, string>,
): Promise<{ status: number; body: Uint8Array }> {
  const childProcess = nodeChildProcess();
  if (!childProcess) {
    return fetch(url, { headers: { ...headers, "User-Agent": BROWSER_UA } }).then(async (res) => ({
      status: res.status,
      body: new Uint8Array(await res.arrayBuffer()),
    }));
  }
  const marker = Buffer.from("\n__REDEX_HTTP__:");
  const args = ["-g", "-sS", "-A", BROWSER_UA, "-w", "\n__REDEX_HTTP__:%{http_code}"];
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === "user-agent") continue;
    args.push("-H", `${key}: ${value}`);
  }
  args.push(url);
  return new Promise((resolve, reject) => {
    const child = childProcess.spawn("curl", args, { stdio: ["pipe", "pipe", "pipe"] });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on("data", (chunk) => out.push(chunk));
    child.stderr.on("data", (chunk) => err.push(chunk));
    child.on("error", (error) => reject(error));
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(Buffer.concat(err).toString() || `curl exited ${code}`));
        return;
      }
      const raw = Buffer.concat(out);
      const at = raw.lastIndexOf(marker);
      const body = at >= 0 ? raw.subarray(0, at) : raw;
      const status = Number(at >= 0 ? raw.subarray(at + marker.length).toString("utf8").trim() : 0);
      resolve({
        status: Number.isFinite(status) && status > 0 ? status : 502,
        body: new Uint8Array(body),
      });
    });
    child.stdin.end();
  });
}

function parsePayments(raw: unknown): StorefrontPayments {
  const settings = asRecord(raw);
  const payments = asRecord(settings.payments);
  const accounts: BankAccount[] = [];
  const list = Array.isArray(payments.accounts) ? payments.accounts : [];
  for (const row of list) {
    const item = asRecord(row);
    const bank = String(item.bank || "").trim();
    const accountHolder = String(item.account_holder || "").trim();
    const accountNumber = String(item.account_number || "").trim();
    if (!bank && !accountHolder && !accountNumber) continue;
    accounts.push({
      bank,
      accountHolder,
      accountNumber,
      accountType: String(item.account_type || "") === "checking" ? "checking" : "savings",
    });
    if (accounts.length >= 4) break;
  }
  if (!accounts.length) {
    const legacy = asRecord(payments.transfer);
    const bank = String(legacy.bank || "").trim();
    const accountHolder = String(legacy.account_holder || "").trim();
    const accountNumber = String(legacy.account_number || "").trim();
    if (bank || accountHolder || accountNumber) {
      accounts.push({
        bank,
        accountHolder,
        accountNumber,
        accountType: String(legacy.account_type || "") === "checking" ? "checking" : "savings",
      });
    }
  }
  const flag = (value: unknown, fallback: boolean) => {
    if (value === true || value === "true" || value === "1" || value === "on") return true;
    if (value === false || value === "false" || value === "0" || value === "off") return false;
    return fallback;
  };
  const instructions = String(payments.instructions || asRecord(payments.transfer).instructions || "").trim();
  return {
    transferEnabled: flag(payments.transfer_enabled, accounts.length > 0),
    cashEnabled: flag(payments.cash_enabled, false),
    instructions: instructions || null,
    accounts,
  };
}

function mapEmbedFromSettings(raw: unknown): string | null {
  let value = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  const settings = asRecord(value);
  const mapUrl = String(settings.map_url || "").trim();
  const fromUrl = mapUrl ? googleMapsEmbedSrc(mapUrl) : null;
  if (fromUrl) return fromUrl;
  const stored = String(settings.map_embed || "").trim();
  return stored ? googleMapsEmbedSrc(stored) : null;
}

export async function fetchWhatsappHref(): Promise<string | null> {
  const rows = await getJson<Array<{ whatsapp?: string | null }>>("/items/tenants", {
    "filter[slug][_eq]": TENANT_SLUG,
    fields: "whatsapp",
    limit: "1",
  });
  const digits = String(rows?.[0]?.whatsapp || "").replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

export async function fetchStorefrontContact(): Promise<StorefrontContact> {
  const [categories, welcomeVideo] = await Promise.all([
    fetchPublishedCategories().catch(() => [] as Category[]),
    fetchWelcomeVideo(),
  ]);
  try {
    const tenantFields =
      "name,tagline,email,phone,whatsapp,address,hours,product_schema";
    const tenantParams = {
      "filter[slug][_eq]": TENANT_SLUG,
      limit: "1",
    };
    let rows: Array<{
      name?: string | null;
      tagline?: string | null;
      email?: string | null;
      phone?: string | null;
      whatsapp?: string | null;
      address?: string | null;
      hours?: string | null;
      product_schema?: unknown;
      settings?: unknown;
    }>;
    try {
      rows = await getJson("/items/tenants", {
        ...tenantParams,
        fields: `${tenantFields},settings`,
      });
    } catch {
      rows = await getJson("/items/tenants", {
        ...tenantParams,
        fields: tenantFields,
      });
    }
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return { ...EMPTY_STOREFRONT, categories, welcomeVideo };
    let schema = row.product_schema;
    if (typeof schema === "string") {
      try {
        schema = JSON.parse(schema) as unknown;
      } catch {
        schema = null;
      }
    }
    const schemaRecord =
      schema && typeof schema === "object" && !Array.isArray(schema)
        ? (schema as { social_links?: unknown; faqs?: unknown })
        : null;
    const links = schemaRecord?.social_links ?? null;
    const faqs = parseStoreFaqs(schemaRecord?.faqs);
    const social: StoreSocialLink[] = [];
    if (links && typeof links === "object" && !Array.isArray(links)) {
      const record = links as Record<string, unknown>;
      for (const net of STORE_NETWORKS) {
        const raw = record[net.key];
        if (typeof raw !== "string") continue;
        const href = normalizeSocialUrl(raw);
        if (href) social.push({ key: net.key, label: net.label, href });
      }
    }
    const digits = String(row.whatsapp || "").replace(/\D/g, "");
    const text = (value: string | null | undefined) => {
      const trimmed = String(value || "").trim();
      return trimmed || null;
    };
    return {
      name: text(row.name) || "REDEX",
      tagline: text(row.tagline),
      email: text(row.email),
      phone: text(row.phone),
      whatsapp: text(row.whatsapp),
      whatsappHref: digits.length >= 8 ? `https://wa.me/${digits}` : null,
      address: text(row.address),
      mapEmbed: mapEmbedFromSettings(row.settings),
      hours: text(row.hours),
      faqs,
      social,
      categories,
      welcomeVideo,
      payments: parsePayments(row.settings),
      technicalSheet: parseTechnicalSheet(row.settings),
      documents: parseDocuments(row.settings),
    };
  } catch {
    return { ...EMPTY_STOREFRONT, categories, welcomeVideo };
  }
}

export function productImageUrl(product: Product, width: 480 | 800 | 1200 = 800): string | null {
  const first = product.images?.[0]?.directus_files_id;
  if (!first) return null;
  const id = typeof first === "string" ? first : first.id;
  if (!id) return null;
  // Same-origin and resized here. Directus transforms write a second copy at
  // the R2 root, so the original file stays untouched.
  return `/media/${id}?w=${width}`;
}

export function datasheetFileIds(product: Product): string[] {
  const raw = product.datasheet_images;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((id): id is string => typeof id === "string" && id.length > 0)
    .slice(0, 2);
}

export function datasheetAssetUrl(fileId: string): string {
  return `/media/${fileId}`;
}

const MEDIA_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function imageResponse(upstream: Response): Response {
  const type = upstream.headers.get("content-type") || "";
  if (!upstream.ok || !type.startsWith("image/")) {
    return new Response(null, { status: upstream.ok ? 502 : upstream.status });
  }
  const out = new Headers();
  out.set("content-type", type);
  out.set("cache-control", "public, max-age=86400");
  const length = upstream.headers.get("content-length");
  if (length) out.set("content-length", length);
  return new Response(upstream.body, { status: 200, headers: out });
}

export async function fetchStorefrontAsset(fileId: string, width = 0): Promise<Response> {
  if (!MEDIA_ID.test(fileId)) return new Response(null, { status: 404 });
  const headers: Record<string, string> = {
    Accept: "image/avif,image/webp,image/*,*/*",
    "User-Agent": BROWSER_UA,
  };
  const token = serverDirectusToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const url = `${DIRECTUS_URL}/assets/${fileId}`;
  const resize = width === 480 || width === 800 || width === 1200;
  if (resize) {
    const resized = await fetch(url, {
      headers,
      cf: {
        image: {
          width,
          quality: 82,
          fit: "scale-down",
          format: "webp",
        },
      },
    } as RequestInit);
    const type = resized.headers.get("content-type") || "";
    if (resized.ok && type.startsWith("image/")) return imageResponse(resized);
  }
  const direct = await fetch(url, { headers });
  if (!direct.ok && import.meta.env.DEV) {
    const fallbackUrl = `https://redex.ec/media/${fileId}${resize ? `?w=${width}` : ""}`;
    return Response.redirect(fallbackUrl, 302);
  }
  return imageResponse(direct);
}

export function formatPrice(
  price?: string | number | null,
  currency?: string | null,
): string | null {
  if (price == null || price === "") return null;
  const amount = typeof price === "string" ? Number(price) : price;
  const code = currency || "USD";
  if (Number.isNaN(amount)) return `${price} ${code}`;
  try {
    return new Intl.NumberFormat("es-EC", {
      style: "currency",
      currency: code,
    }).format(amount);
  } catch {
    return `${amount} ${code}`;
  }
}

export function publishedVariants(product: Product): ProductVariant[] {
  return [...(product.variants || [])]
    .filter((v) => !v.status || v.status === "published")
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

export function variantAttrEntries(
  variant: ProductVariant,
): Array<[string, string]> {
  const attrs = variant.attributes;
  if (!attrs || typeof attrs !== "object") return [];
  return Object.entries(attrs)
    .filter(([key, value]) => !SKIP_ATTR_KEYS.has(key) && value != null && value !== "")
    .map(([key, value]) => [key, String(value)]);
}

export function specColumns(variants: ProductVariant[]): string[] {
  const keys: string[] = [];
  for (const variant of variants) {
    for (const [key] of variantAttrEntries(variant)) {
      if (!keys.includes(key)) keys.push(key);
    }
  }
  return keys;
}

export function variantAttrMap(
  variant: ProductVariant,
): Record<string, string> {
  return Object.fromEntries(variantAttrEntries(variant));
}

export function variantLabel(variant: ProductVariant): string {
  const parts = variantAttrEntries(variant).map(([, value]) => value);
  if (parts.length) return parts.join(" · ");
  return variant.sku || "Standard";
}

export function optionValues(
  variants: ProductVariant[],
  column: string,
): string[] {
  const values: string[] = [];
  for (const variant of variants) {
    const value = variantAttrMap(variant)[column];
    if (value && !values.includes(value)) values.push(value);
  }
  return values;
}

function parseTaxRate(raw?: string | number | null): number | null {
  if (raw == null || raw === "") return null;
  const amount = typeof raw === "string" ? Number(raw) : raw;
  if (Number.isNaN(amount)) return null;
  return amount;
}

/** Variant rate if set; otherwise the product rate. */
export function taxRateOf(
  product: Product,
  variant?: ProductVariant | null,
): number {
  const fromVariant = variant ? parseTaxRate(variant.tax_rate) : null;
  if (fromVariant != null) return fromVariant;
  return parseTaxRate(product.tax_rate) ?? 0;
}

export function taxIncludedOf(
  product: Product,
  variant?: ProductVariant | null,
): boolean {
  const attrs = variant?.attributes;
  if (attrs && typeof attrs === "object" && "tax_included" in attrs) {
    return attrs["tax_included"] !== false;
  }
  if (product.tax_included != null) return product.tax_included !== false;
  return true;
}

export function taxLabel(rate: number, included = true): string {
  const shown = Number.isInteger(rate)
    ? String(rate)
    : String(rate)
        .replace(/(\.\d*?)0+$/, "$1")
        .replace(/\.$/, "");
  if (rate <= 0) return "IVA 0%";
  return included ? `IVA ${shown}% incluido` : `+ IVA ${shown}%`;
}

export { DIRECTUS_URL, TENANT_SLUG };
