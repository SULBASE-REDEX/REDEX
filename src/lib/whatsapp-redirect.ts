import { fetchWhatsappHref } from "@/lib/directus";
import { whatsappContactMessage, whatsappProductMessage, whatsappTextHref } from "@/lib/whatsapp-message";
import { clientIp, takeWhatsappSlot, whatsappRequestAllowed } from "@/lib/whatsapp-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function page(status: number, message: string, retryAfter?: number): Response {
  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>WhatsApp</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 16px/1.5 system-ui, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      p { max-width: 28rem; text-align: center; }
      a { color: #128C7E; }
    </style>
  </head>
  <body>
    <p>${message} <a href="/contact">Volver a contacto</a></p>
  </body>
</html>`;
  const headers: Record<string, string> = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
  };
  if (retryAfter) headers["retry-after"] = String(retryAfter);
  return new Response(html, { status, headers });
}

function json(status: number, body: Record<string, string>, retryAfter?: number): Response {
  const headers: Record<string, string> = { "cache-control": "no-store" };
  if (retryAfter) headers["retry-after"] = String(retryAfter);
  return Response.json(body, { status, headers });
}

function wantsJson(request: Request): boolean {
  return (request.headers.get("accept") || "").includes("application/json");
}

function fail(request: Request, status: number, message: string, retryAfter?: number): Response {
  if (wantsJson(request)) return json(status, { error: message }, retryAfter);
  return page(status, message, retryAfter);
}

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

async function messageFor(request: Request): Promise<string | Response> {
  if (request.method === "GET") {
    const product = clip(new URL(request.url).searchParams.get("product") || "consulta general", 180);
    if (product.length < 2) return fail(request, 400, "Escribe qué necesitas consultar.");
    return whatsappProductMessage(product);
  }

  if (request.method !== "POST") {
    return fail(request, 405, "No se pudo abrir WhatsApp.");
  }

  const form = await request.formData();
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const dial = String(form.get("dial") || "").replace(/\D/g, "");
  const digits = String(form.get("phone") || "").replace(/\D/g, "");
  const requirement = String(form.get("requirement") || "").trim();

  if (name.length < 3) return fail(request, 400, "Escribe tu nombre.");
  if (name.length > 80) return fail(request, 400, "El nombre es demasiado largo.");
  if (email.length > 120 || !EMAIL_RE.test(email)) {
    return fail(request, 400, email.length > 120 ? "El correo es demasiado largo." : "Escribe un correo válido.");
  }
  if (dial.length > 4 || !dial || digits.length < 6 || digits.length > 15) {
    return fail(request, 400, "Escribe un teléfono válido.");
  }
  if (requirement.length < 8) return fail(request, 400, "Cuéntanos tu requerimiento.");
  if (requirement.length > 2000) return fail(request, 400, "El requerimiento es demasiado largo.");

  return whatsappContactMessage({
    name,
    email,
    phone: `+${dial} ${digits}`,
    requirement,
  });
}

export async function handleWhatsappRequest(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/whatsapp") return null;

  if (!whatsappRequestAllowed(request)) {
    return fail(request, 403, "No se pudo abrir WhatsApp.");
  }

  const message = await messageFor(request);
  if (message instanceof Response) return message;

  const slot = takeWhatsappSlot(clientIp(request));
  if (!slot.ok) {
    return fail(
      request,
      429,
      "Demasiadas consultas de WhatsApp. Espera un momento e intenta de nuevo.",
      slot.retryAfter,
    );
  }

  const phoneHref = await fetchWhatsappHref();
  const href = whatsappTextHref(phoneHref, message);
  if (!href) return fail(request, 503, "WhatsApp no está disponible en este momento.");

  if (wantsJson(request)) return json(200, { href });
  return new Response(null, {
    status: 302,
    headers: { location: href, "cache-control": "no-store" },
  });
}
