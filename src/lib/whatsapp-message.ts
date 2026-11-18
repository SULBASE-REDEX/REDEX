/** Exact prefix a WhatsApp bot can match. The product name is the only variable. */
export const WHATSAPP_PRODUCT_MESSAGE_PREFIX =
  "Hola, necesito más información sobre el producto:";

export function whatsappProductMessage(product: string): string {
  const name = product.replace(/\s+/g, " ").trim();
  return `${WHATSAPP_PRODUCT_MESSAGE_PREFIX} ${name}`;
}

export function whatsappConsultPath(product: string): string {
  const params = new URLSearchParams({ product: product.replace(/\s+/g, " ").trim() });
  return `/whatsapp?${params.toString()}`;
}

export function whatsappContactMessage({
  name,
  email,
  phone,
  requirement,
}: {
  name: string;
  email: string;
  phone: string;
  requirement: string;
}): string {
  return [
    "Contacto desde la web REDEX",
    "",
    `Nombre: ${name}`,
    `Correo: ${email}`,
    `Teléfono: ${phone}`,
    "",
    "Requerimiento:",
    requirement,
  ].join("\n");
}

export function whatsappTextHref(phoneHref: string | null, message: string): string | null {
  if (!phoneHref) return null;
  const sep = phoneHref.includes("?") ? "&" : "?";
  return `${phoneHref}${sep}text=${encodeURIComponent(message)}`;
}
