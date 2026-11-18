import { createFileRoute } from "@tanstack/react-router";

import { Header } from "@/components/wefa/Header";
import { Footer } from "@/components/wefa/Footer";
import { ContactForm } from "@/components/wefa/ContactForm";
import { SocialIcons } from "@/components/wefa/StoreLinks";
import logoRedex from "@/assets/logo-redex.webp";
import heroContact from "@/assets/hero-contact.jpg";
import { useStorefront } from "@/lib/storefront";
import { whatsappConsultPath } from "@/lib/whatsapp-message";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contacto — REDEX" },
      {
        name: "description",
        content: "Escríbenos o consulta la dirección, el correo, los teléfonos y las redes de REDEX.",
      },
    ],
  }),
  component: ContactPage,
});

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const grouped = (local: string) => {
    if (local.startsWith("9") && local.length === 9) {
      return `+593 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
    }
    if (local.length === 8) {
      return `+593 ${local.slice(0, 1)} ${local.slice(1, 4)} ${local.slice(4)}`;
    }
    return null;
  };
  if (digits.startsWith("593")) return grouped(digits.slice(3)) || raw.trim();
  if (digits.startsWith("0")) return grouped(digits.slice(1)) || raw.trim();
  return raw.trim();
}

function ContactPage() {
  const store = useStorefront();
  const address = store.address?.trim() || "";
  const mapSrc =
    store.mapEmbed ||
    (address
      ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&hl=es&z=16&output=embed`
      : "");
  const phones = [
    store.phone
      ? { key: "phone", text: formatPhone(store.phone), href: `tel:${store.phone.replace(/\s/g, "")}` }
      : null,
    store.whatsapp && store.whatsapp !== store.phone
      ? {
          key: "whatsapp",
          text: formatPhone(store.whatsapp),
          href: whatsappConsultPath("consulta general"),
        }
      : null,
  ].filter((item): item is { key: string; text: string; href: string } => Boolean(item));

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main>
        <section className="relative overflow-hidden px-6 pb-16 pt-36 sm:px-12 sm:pb-20 sm:pt-44">
          <img
            src={heroContact}
            alt=""
            width={1024}
            height={640}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-background via-background/75 to-transparent sm:h-44" />
          <div className="relative mx-auto w-full max-w-3xl">
            <h1 className="text-center text-3xl font-bold text-white sm:text-5xl">
              ¡Contacta con nosotros!
            </h1>
            <ContactForm />
          </div>
        </section>

        <section className={`grid bg-white ${mapSrc ? "lg:grid-cols-2" : ""}`}>
          {mapSrc ? (
            <div className="flex items-center px-4 py-8 sm:px-8 lg:px-10 lg:py-12">
              <iframe
                title={`Mapa de ${store.name}`}
                src={mapSrc}
                className="h-[240px] w-full border-0 sm:h-[280px] lg:h-[320px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : null}

          <div className="flex items-center justify-center px-6 py-16 sm:px-12 lg:py-20">
            <div className="w-full max-w-xl">
              <img
                src={logoRedex}
                alt={store.name}
                className="mx-auto h-16 w-auto object-contain sm:h-[4.5rem]"
                loading="lazy"
                decoding="async"
              />

              <div className="mt-16 grid gap-y-14 sm:grid-cols-2 sm:gap-x-10">
                <div className="text-center">
                  <h2 className="text-lg font-bold text-primary">Dirección</h2>
                  {address ? (
                    <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-neutral-600">
                      {address}
                    </p>
                  ) : null}
                </div>

                <div className="text-center">
                  <h2 className="text-lg font-bold text-primary">E-Mail</h2>
                  {store.email ? (
                    <a
                      href={`mailto:${store.email}`}
                      className="mt-3 inline-block text-[15px] text-neutral-600 transition-colors hover:text-primary"
                    >
                      {store.email}
                    </a>
                  ) : null}
                </div>

                <div className="text-center">
                  <h2 className="text-lg font-bold text-primary">Contacto</h2>
                  {phones.length ? (
                    <div className="mt-3 space-y-1">
                      {phones.map((phone) => (
                        <a
                          key={phone.key}
                          href={phone.href}
                          className="block text-[15px] text-neutral-600 transition-colors hover:text-primary"
                          {...(phone.key === "whatsapp"
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                        >
                          {phone.text}
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>

                {store.hours ? (
                  <div className="text-center">
                    <h2 className="text-lg font-bold text-primary">Horario</h2>
                    <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-neutral-600">
                      {store.hours}
                    </p>
                  </div>
                ) : null}

                <div className="text-center">
                  <h2 className="text-lg font-bold text-primary">Síguenos</h2>
                  {store.social.length ? (
                    <div className="mt-4 flex justify-center">
                      <SocialIcons links={store.social} />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
