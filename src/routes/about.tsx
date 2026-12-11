import { createFileRoute } from "@tanstack/react-router";
import { Handshake, ShieldCheck, Target, type LucideIcon } from "lucide-react";

import { Header } from "@/components/wefa/Header";
import { Footer } from "@/components/wefa/Footer";
import { PageHero } from "@/components/wefa/PageHero";
import { RiseIn, riseStagger } from "@/components/wefa/RiseIn";
import heroAbout from "@/assets/hero-about.webp";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Nuestra Empresa — REDEX" },
      {
        name: "description",
        content:
          "REDEX provee sistemas de tuberías, conexiones y accesorios de termofusión PN25 en Ecuador.",
      },
    ],
  }),
  component: AboutPage,
});

const pillars: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Target,
    title: "Nuestra misión",
    body: "Garantizar el abastecimiento continuo de tuberías y accesorios de termofusión PN25 de máxima calidad, brindando asesoría técnica y soluciones confiables para proyectos residenciales, comerciales e industriales a nivel nacional.",
  },
  {
    icon: Handshake,
    title: "Nuestra visión",
    body: "Posicionarnos como la marca y distribuidor referente en sistemas de termofusión en Ecuador, reconocidos por la resistencia PN25 de nuestros productos, la rapidez en entregas y el respaldo técnico a nuestros clientes.",
  },
  {
    icon: ShieldCheck,
    title: "Política de\ncalidad",
    body: "En REDEX estamos orientados a satisfacer y cumplir los requisitos de nuestros clientes a través de la provisión de sistemas de tuberías, conexiones y accesorios de termofusión PN25, mediante el cumplimiento de la normativa aplicable, el uso eficiente de nuestros recursos, el uso de la tecnología adecuada y la mejora continua de nuestros procesos.",
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PageHero
        title="Nuestra Empresa"
        subtitle="Especialistas en conducción e infraestructura de fluidos mediante termofusión."
        image={heroAbout}
        alt=""
      />

      <main>
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-5 lg:px-10">
            <RiseIn>
              <h2 className="text-center text-3xl font-semibold text-[#193454] sm:text-5xl">
                Quiénes somos
              </h2>
            </RiseIn>
            <RiseIn delay={riseStagger(1)} className="mt-8 space-y-6 text-lg leading-relaxed text-muted-foreground">
              <p>
                En <strong className="font-bold text-[#193454]">REDEX</strong> somos especialistas
                en{" "}
                <strong className="font-bold text-[#193454]">
                  sistemas de tuberías, conexiones y accesorios de termofusión en clase PN25 en
                  Ecuador
                </strong>
                . Trabajamos con tubería tricapa de alta resistencia (hasta 95 °C) orientada a
                instalaciones de agua potable, construcción nueva, remodelación, proyectos
                residenciales, comerciales, industriales y suministro ferretero.
              </p>
              <p>
                Nuestra propuesta se apoya en características técnicas de alto desempeño —similares
                a los estándares exigidos en edificaciones de gran altura y desarrollos urbanos de
                vanguardia a nivel internacional—, respaldadas por pruebas físicas de resistencia,
                asesoría práctica y disponibilidad en el mercado ecuatoriano.
              </p>
            </RiseIn>
          </div>
        </section>

        <section
          className="border-t border-border bg-[#f4f6f8] pb-20"
          aria-label="Misión, visión y política de calidad"
        >
          <div className="mx-auto grid max-w-[1200px] items-stretch gap-6 px-5 py-16 md:grid-cols-3 lg:gap-8 lg:px-10 lg:py-20">
            {pillars.map((pillar, index) => (
              <RiseIn key={pillar.title} delay={riseStagger(index)} className="h-full">
                <article className="flex h-full flex-col items-center bg-white px-7 py-12 text-center shadow-[0_10px_28px_rgba(25,52,84,0.06)] sm:px-8 sm:py-14">
                  <pillar.icon
                    className="size-14 text-[#1d4ed8]"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                  <h2 className="mt-6 whitespace-pre-line text-xl font-bold uppercase leading-snug tracking-wide text-[#193454] sm:text-[1.35rem]">
                    {pillar.title}
                  </h2>
                  <p className="mt-5 text-[0.95rem] leading-7 text-[#5b6570]">{pillar.body}</p>
                </article>
              </RiseIn>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
