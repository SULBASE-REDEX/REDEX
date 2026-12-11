import { useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Header } from "@/components/wefa/Header";
import { Footer } from "@/components/wefa/Footer";
import { PageHero } from "@/components/wefa/PageHero";
import heroApplications from "@/assets/hero-applications.webp";
import residentialPipesImg from "@/assets/app-residential.jpg";
import solarImg from "@/assets/utility.webp";
import commercialImg from "@/assets/comercial.webp";
import wholesaleImg from "@/assets/stock.webp";

export const Route = createFileRoute("/applications")({
  head: () => ({
    meta: [
      { title: "Aplicaciones — REDEX" },
      {
        name: "description",
        content:
          "Campos de aplicación de los sistemas de termofusión PN25 de REDEX: redes residenciales, agua caliente, proyectos comerciales e industriales y distribución ferretera.",
      },
    ],
  }),
  component: AplicacionesPage,
});

const fields = [
  {
    title: "Agua Potable, Construcción y Remodelación",
    body: "Redes de conducción de agua fría y caliente para viviendas, ampliaciones, reformas y obras que exigen uniones homogéneas por termofusión y alta durabilidad.",
    image: residentialPipesImg,
    alt: "Tuberías de agua fría y caliente en obra residencial y remodelación",
    imagePosition: "object-[22%_center]",
  },
  {
    title: "Edificios y Proyectos Exigentes",
    body: "Sistemas PN25 tricapa (hasta 95 °C) pensados para proyectos que requieren estabilidad térmica, resistencia a presión y continuidad operativa.",
    image: commercialImg,
    alt: "Red de tubería PN25 en proyecto comercial y edificación exigente",
    imagePosition: "object-[15%_center]",
  },
  {
    title: "Distribución Ferretera",
    body: "Abastecimiento por volumen, variedad de medidas, conexiones, llaves/válvulas, herramientas y máquinas de termofusión para ferreterías y puntos de venta en Ecuador.",
    image: wholesaleImg,
    alt: "Bodega con tubería, accesorios y herramientas de termofusión para ferreterías en Ecuador",
  },
  {
    title: "Agua Caliente, Solar e Industrial",
    body: "Conducción confiable en sistemas de agua caliente, calentamiento solar y procesos exigentes donde el desempeño térmico es determinante.",
    image: solarImg,
    alt: "Calentadores solares y sistemas de agua caliente",
  },
];

const AUTOPLAY_MS = 4200;

function AplicacionesPage() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const paused = useRef(false);

  useEffect(() => {
    if (!emblaApi) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (!paused.current) emblaApi.scrollNext();
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [emblaApi]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PageHero
        title="Aplicaciones"
        subtitle="Campos de aplicación"
        image={heroApplications}
        alt="Tuberías sobre muro de ladrillo"
      />

      <main>
        <section
          className="relative overflow-hidden text-white"
          aria-label="Usos y aplicaciones"
          onMouseEnter={() => {
            paused.current = true;
          }}
          onMouseLeave={() => {
            paused.current = false;
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#06284f] via-[#0b4f97] to-[#3d7ec4]" />

          <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(220px,0.62fr)_minmax(0,1.5fr)] lg:gap-6 lg:px-10 lg:py-16">
            <div className="max-w-sm lg:pb-6">
              <p className="flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.32em]">
                <span className="h-4 w-[3px] bg-white" aria-hidden="true" />
                Aplicaciones
              </p>
              <h2 className="mt-6 text-[2.6rem] font-semibold leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
                Usos y
                <br />
                Aplicaciones
              </h2>
            </div>

            <div className="relative min-w-0">
              <button
                type="button"
                aria-label="Aplicación anterior"
                onClick={() => emblaApi?.scrollPrev()}
                className="absolute top-1/2 left-0 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#5c6770] shadow-md transition-colors hover:bg-white sm:left-1"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Siguiente aplicación"
                onClick={() => emblaApi?.scrollNext()}
                className="absolute top-1/2 right-0 z-10 flex h-11 w-11 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#5c6770] shadow-md transition-colors hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="overflow-hidden" ref={emblaRef}>
                <div className="flex">
                  {fields.map((field) => (
                    <div
                      key={field.title}
                      className="min-w-0 flex-[0_0_100%] px-2 sm:flex-[0_0_52%] sm:px-3"
                    >
                      <article className="relative h-[440px] overflow-hidden bg-[#d7dde3] sm:h-[520px]">
                        <img
                          src={field.image}
                          alt={field.alt}
                          className={`absolute inset-0 h-full w-full object-cover ${field.imagePosition ?? "object-center"}`}
                          loading="lazy"
                          decoding="async"
                        />
                        <div className="absolute inset-x-4 bottom-4 bg-white/92 px-5 py-5 text-center shadow-sm sm:inset-x-5 sm:bottom-5 sm:px-6 sm:py-6">
                          <h3 className="text-lg font-semibold text-[#1d4e89] sm:text-xl">{field.title}</h3>
                          <p className="mt-2 text-sm leading-relaxed text-neutral-600">{field.body}</p>
                        </div>
                      </article>
                    </div>
                  ))}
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
