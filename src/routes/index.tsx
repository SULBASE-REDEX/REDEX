import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Gauge, Hourglass, ShieldCheck, Truck, Wrench } from "lucide-react";

import { Header } from "@/components/wefa/Header";
import { useStorefront } from "@/lib/storefront";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Footer } from "@/components/wefa/Footer";
import { RiseIn, riseStagger } from "@/components/wefa/RiseIn";
import { SlideFromRight } from "@/components/wefa/SlideFromRight";
import { WelcomeVideo } from "@/components/wefa/WelcomeVideo";
import { loadCatalog } from "@/lib/catalog";
import { whatsappConsultPath } from "@/lib/whatsapp-message";
import { productImageUrl, type Product } from "@/lib/directus";
import heroImg from "@/assets/hero-pipes.jpg";
import fusionImg from "@/assets/termofusion-obra.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "REDEX – Sistemas de Tuberías y Accesorios de Termofusión PN25 Tricapa en Ecuador" },
      {
        name: "description",
        content:
          "Soluciones de alta confiabilidad en tubería y accesorios de termofusión PN25 tricapa (hasta 95 °C) para agua potable, construcción, remodelación, proyectos y ferreterías en Ecuador.",
      },
      {
        property: "og:title",
        content: "REDEX – Sistemas de Tuberías y Accesorios de Termofusión PN25 Tricapa en Ecuador",
      },
      {
        property: "og:description",
        content:
          "Soluciones de alta confiabilidad para agua potable en construcción, remodelación, edificaciones, proyectos y ferreterías, con resistencia de hasta 95 °C y respaldo técnico en todo el país.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  loader: () => loadCatalog(),
});

const advantages = [
  {
    title: "Resistencia Térmica y Mecánica",
    body: "Soportan presiones nominales de 25 bares (PN25) y variaciones de temperatura sin deformarse.",
  },
  {
    title: "Inocuidad y Sanidad",
    body: "Material libre de toxinas, libre de sarro, ideal para transporte de agua potable según normativas de salud.",
  },
  {
    title: "Ahorro en Mantenimiento",
    body: "Elimina el uso de pegamentos, roscados débiles o soldaduras metálicas propensas a corrosión.",
  },
  {
    title: "Compatibilidad Estándar",
    body: "Diseñado para fusionarse perfectamente con las termofusoras y dados estándar del mercado.",
  },
];

const cardButton =
  "mt-5 inline-flex items-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground";

const promises = [
  {
    icon: ShieldCheck,
    title: "Ingeniería PN25 tricapa hasta 95 °C",
    body: "Diseñada para conducción segura de agua potable fría y caliente bajo exigencia térmica y de presión, siguiendo estándares técnicos utilizados en edificaciones modernas y de gran altura en mercados desarrollados.",
  },
  {
    icon: Truck,
    title: "Cobertura y logística en Ecuador",
    body: "Abastecimiento a ferreterías, constructores y obras con presencia y coordinación en ciudades como Riobamba, Ambato y Quito (El Condado y Chillogallo) y envíos a nivel nacional.",
  },
  {
    icon: Wrench,
    title: "Respaldo técnico y pruebas reales",
    body: "Acompañamiento en selección y fusión, capacitación en campo y validación de resistencia para uniones duraderas sin fugas.",
  },
];

const featuredCategories: {
  categoryId: string;
  fallbackTitle: string;
  body: string;
  fallbackButton: string;
  fallbackSlug: string;
  filter?: (product: Product) => boolean;
}[] = [
  {
    categoryId: "1f606e32-49b9-45f2-9435-477e7a19a1bd",
    fallbackTitle: "Tuberías de Termofusión PN25",
    body: "Tuberías de alta resistencia para conducción de agua fría y caliente a alta presión.",
    fallbackButton: "Ver Tuberías",
    fallbackSlug: "tuberia",
  },
  {
    categoryId: "4c69d7bc-65e7-4cc9-ba5d-51aca3e964cb",
    fallbackTitle: "Accesorios y Conexiones PPR / Termofusión",
    body: "Codos (90° y 45°), tees, uniones, reducciones y tapones diseñados para acople térmico perfecto.",
    fallbackButton: "Ver Conexiones",
    fallbackSlug: "conexiones",
    filter: (product) => !/rosca/i.test(product.name),
  },
  {
    categoryId: "36f41792-5990-4db7-beb1-66901a4aa0d1",
    fallbackTitle: "Accesorios Insertos",
    body: "Uniones, codos y tees con rosca macho/hembra en latón de alta calidad para transición a grifería y equipos.",
    fallbackButton: "Ver Accesorios Insertos",
    fallbackSlug: "accesorios-insertos",
  },
  {
    categoryId: "cb6dc49e-bc92-4578-b18a-2433365cb5d3",
    fallbackTitle: "Válvulas y Llaves de Paso de Termofusión",
    body: "Válvulas de empotrar, esféricas y de paso corrido integrables directamente al sistema termofusionado.",
    fallbackButton: "Ver Llaves",
    fallbackSlug: "llaves",
  },
];

const stats = [
  {
    icon: Gauge,
    title: "PN25 (2.5 MPa)",
    body: "Diseñado para soportar altas presiones y exigencias térmicas.",
  },
  {
    icon: ShieldCheck,
    title: "Cero Fugas",
    body: "Tecnología de fusión molecular homogénea e inalterable.",
  },
  {
    icon: Truck,
    title: "Atención a Nivel Nacional",
    body: "Despacho continuo a proyectos, ferreterías y constructoras en todo el país.",
  },
  {
    icon: Hourglass,
    title: "Larga Vida Útil",
    body: "Materiales de alta durabilidad resistentes a la corrosión y sarro.",
  },
];

function PillLink({
  children,
  to,
  href,
  variant = "solid",
  external = false,
}: {
  children: string;
  to?: "/products" | "/about" | "/contact" | "/solutions" | "/downloads" | "/";
  href?: string;
  variant?: "solid" | "outline";
  external?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3 text-center text-[0.95rem] font-medium transition-colors";
  const styles =
    variant === "solid"
      ? "bg-primary text-primary-foreground hover:bg-primary-dark"
      : "border border-primary text-primary-ink hover:bg-primary hover:text-primary-foreground";
  const className = `${base} ${styles}`;
  const content = (
    <>
      {children}
      <ArrowRight className="h-4 w-4" />
    </>
  );
  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}

function Index() {
  const line = "Sistemas de Tuberías y Accesorios de Termofusión PN25 Tricapa en Ecuador";
  const subtitle =
    "Soluciones de alta confiabilidad para agua potable en construcción, remodelación, edificaciones, proyectos y ferreterías, con resistencia de hasta 95 °C y respaldo técnico en todo el país.";
  const { products } = Route.useLoaderData();
  const { whatsappHref, faqs, categories } = useStorefront();
  const featured = featuredCategories.map((item) => {
    const category = categories.find((c) => c.id === item.categoryId);
    const title = category?.name || item.fallbackTitle;
    const button = category ? `Ver ${category.name}` : item.fallbackButton;
    const categoria = category?.slug || item.fallbackSlug;
    return {
      ...item,
      title,
      button,
      categoria,
      pick: (product: Product) =>
        product.category?.id === item.categoryId && (!item.filter || item.filter(product)),
    };
  });
  const quoteHref = whatsappHref ? whatsappConsultPath("tubería y accesorios PN25") : null;
  const volumeHref = whatsappHref ? whatsappConsultPath("lista de precios por volumen") : null;
  return (
    <div id="top" className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-background">
        <img
          src={heroImg}
          alt="Tuberías y accesorios de termofusión PN25 tricapa en Ecuador"
          width={1920}
          height={652}
          className="absolute inset-0 h-full w-full object-cover object-center sm:object-contain"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-background via-background/75 to-transparent sm:h-44" />
        <div className="relative px-5 text-center">
          <h1 className="hero-rise mx-auto max-w-4xl text-xl font-bold uppercase leading-snug tracking-tight sm:text-3xl lg:text-4xl">
            <span className="bg-primary px-4 py-1 text-primary-foreground">
              {line}
            </span>
          </h1>
          <p className="hero-rise mx-auto mt-5 max-w-3xl rounded-md bg-background/90 px-5 py-3 text-sm font-medium leading-relaxed text-[#193454] shadow-sm sm:text-base">
            {subtitle}
          </p>
          <div className="hero-rise mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <PillLink to="/products">Ver Catálogo PN25</PillLink>
            {quoteHref ? (
              <PillLink href={quoteHref} external>
                Cotizar por WhatsApp / Contacto
              </PillLink>
            ) : (
              <PillLink to="/contact">Cotizar por WhatsApp / Contacto</PillLink>
            )}
          </div>
        </div>
      </section>
      <section className="overflow-x-clip bg-background" aria-label="Entrega, garantía y asesoría">
        <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:px-10 lg:py-20">
          <div>
            <RiseIn>
              <p className="text-[0.78rem] font-semibold uppercase tracking-[0.22em] text-primary">
                Cómo trabajamos
              </p>
              <h2 className="mt-4 max-w-xl text-[2.35rem] font-semibold leading-[1.08] text-[#193454] sm:text-5xl">
                De la entrega
                <br />
                a la fusión en obra.
              </h2>
            </RiseIn>
            <ul className="mt-10 space-y-8">
              {promises.map((item, i) => (
                <RiseIn key={item.title} as="li" delay={riseStagger(i + 1)} className="flex gap-4">
                  <item.icon
                    className="mt-0.5 h-7 w-7 shrink-0 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#193454]">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </RiseIn>
              ))}
            </ul>
            <RiseIn
              delay={riseStagger(promises.length + 1)}
              className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
            >
              <PillLink to="/products">Ver Catálogo PN25</PillLink>
              {quoteHref ? (
                <PillLink href={quoteHref} variant="outline" external>
                  Cotizar por WhatsApp / Contacto
                </PillLink>
              ) : (
                <PillLink to="/contact" variant="outline">
                  Cotizar por WhatsApp / Contacto
                </PillLink>
              )}
            </RiseIn>
          </div>
          <div className="flex items-center justify-center">
            <SlideFromRight className="max-w-xl">
              <img
                src={fusionImg}
                alt="Termofusión en obra de tubería y codo PN25"
                width={1024}
                height={682}
                className="w-full object-contain"
                loading="lazy"
                decoding="async"
              />
            </SlideFromRight>
          </div>
        </div>
      </section>

      <section aria-label="Cifras y garantía técnica" className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {stats.map((item, i) => (
            <RiseIn key={item.title} delay={riseStagger(i)}>
              <div className="flex h-full flex-col items-center text-center">
                <item.icon className="h-9 w-9 text-primary" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="mt-4 text-lg font-semibold text-[#193454]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            </RiseIn>
          ))}
        </div>
      </section>

      <section className="py-20" aria-label="Categorías destacadas de productos">
        <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
          <RiseIn>
            <h2 className="text-center text-3xl font-semibold sm:text-5xl">
              Categorías destacadas
            </h2>
          </RiseIn>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item, i) => {
              const product = products.find(item.pick);
              const image = product ? productImageUrl(product) : null;
              return (
                <RiseIn key={item.title} delay={riseStagger(i)} className="h-full">
                  <article className="group flex h-full flex-col border border-border bg-background">
                    <div className="flex aspect-[5/4] items-center justify-center bg-white p-4">
                      {image ? (
                        <img
                          src={image}
                          alt=""
                          className="h-full w-full object-contain grayscale transition-[filter] duration-300 ease-out group-hover:grayscale-0"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col border-t border-border p-5">
                      <h3 className="text-lg font-semibold leading-snug text-[#193454]">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                      {item.categoria ? (
                        <Link
                          to="/products"
                          search={{ categoria: item.categoria }}
                          className={`${cardButton} transition-colors hover:bg-primary-dark`}
                        >
                          {item.button}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <span className={cardButton}>{item.button}</span>
                      )}
                    </div>
                  </article>
                </RiseIn>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-card py-20" aria-label="Ventajas del sistema de termofusión">
        <div className="mx-auto max-w-[1100px] px-5 lg:px-10">
          <RiseIn>
            <h2 className="text-center text-3xl font-semibold sm:text-5xl">
              Ventajas del Sistema de Termofusión REDEX PN25
            </h2>
          </RiseIn>
          <div className="mt-14 grid gap-10 sm:grid-cols-2">
            {advantages.map((item, i) => (
              <RiseIn key={item.title} delay={riseStagger(i)}>
                <div className="h-full border-l-2 border-primary pl-6">
                  <h3 className="text-xl font-semibold text-[#193454]">{item.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </RiseIn>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary px-5 py-16 text-center text-primary-foreground sm:py-20">
        <p className="mx-auto max-w-3xl text-2xl font-semibold leading-snug sm:text-4xl">
          ¿Eres constructor, instalador o distribuidor ferretero? Pide tu lista de precios por
          volumen.
        </p>
        <div className="mt-8 flex justify-center">
          <a
            href={volumeHref || "/contact"}
            {...(volumeHref ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3 text-[0.95rem] font-medium text-[#193454] transition-colors hover:bg-white/90"
          >
            Cotizar por WhatsApp
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <WelcomeVideo />

      {faqs.length ? (
        <section className="border-t border-border py-20" aria-label="Preguntas frecuentes">
          <div className="mx-auto max-w-3xl px-5 lg:px-10">
            <RiseIn>
              <h2 className="text-center text-3xl font-semibold sm:text-5xl">Preguntas frecuentes</h2>
            </RiseIn>
            <Accordion type="single" collapsible className="mt-12 border-t border-border">
              {faqs.map((faq, index) => (
                <AccordionItem key={`${faq.question}-${index}`} value={`faq-${index}`}>
                  <AccordionTrigger className="py-5 text-left text-base font-semibold text-[#193454] hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <div className="mt-12 flex justify-center">
              <PillLink to="/contact">Contáctanos</PillLink>
            </div>
          </div>
        </section>
      ) : (
        <div className="flex justify-center px-5 py-16">
          <PillLink to="/contact">Contáctanos</PillLink>
        </div>
      )}

      <Footer />
    </div>
  );
}
