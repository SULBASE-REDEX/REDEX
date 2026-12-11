import { createFileRoute } from "@tanstack/react-router";

import { Header } from "@/components/wefa/Header";
import { Footer } from "@/components/wefa/Footer";

export const Route = createFileRoute("/politica-de-privacidad")({
  head: () => ({
    meta: [
      { title: "Política de privacidad — REDEX" },
      {
        name: "description",
        content:
          "Política de privacidad de REDEX sobre el tratamiento de datos personales en Ecuador.",
      },
    ],
  }),
  component: PrivacyPage,
});

const sections: { title: string; blocks: (string | string[])[] }[] = [
  {
    title: "1. Introducción",
    blocks: [
      "REDEX (RUC 0602686552), empresa ecuatoriana dedicada a sistemas de tuberías, conexiones y accesorios de termofusión PN25 tricapa, reconoce la importancia de proteger la privacidad y los datos personales de sus usuarios, clientes, proveedores y visitantes de su sitio web www.redex.ec.",
      "La presente Política de Privacidad establece los términos en los que se recopila, utiliza, almacena y protege la información personal, en cumplimiento de la normativa vigente en la República del Ecuador, especialmente la Ley Orgánica de Protección de Datos Personales (LOPDP), la cual regula el tratamiento de datos personales y garantiza su uso adecuado.",
    ],
  },
  {
    title: "2. Responsable del tratamiento de datos",
    blocks: [
      "En cumplimiento de la Ley Orgánica de Protección de Datos Personales del Ecuador, REDEX informa que los datos personales que los usuarios compartan a través de esta página web, redes sociales, formularios, mensajes privados o cualquier otro medio digital serán tratados de forma confidencial y utilizados únicamente para fines informativos, comerciales, administrativos o para el contacto relacionado con nuestros productos y servicios.",
      "El titular de los datos podrá ejercer en cualquier momento sus derechos de acceso, rectificación, actualización, eliminación, oposición y portabilidad, mediante el envío de una solicitud al correo electrónico: ventas@redex.ec.",
      "REDEX no compartirá información personal con terceros sin el consentimiento del titular, salvo en los casos previstos por la ley o cuando exista obligación legal. Al interactuar con nuestros canales digitales, el usuario declara haber leído y aceptado el presente aviso de protección de datos.",
    ],
  },
  {
    title: "3. Información que se recopila",
    blocks: [
      "REDEX podrá recopilar información personal a través de su sitio web, formularios de contacto o canales digitales, incluyendo:",
      [
        "Nombres y apellidos",
        "Dirección de correo electrónico",
        "Número telefónico",
        "Información de empresa (cuando aplique)",
        "Información técnica de navegación (IP, cookies, tipo de navegador)",
      ],
      "Estos datos permiten identificar directa o indirectamente a una persona, conforme a la normativa ecuatoriana.",
    ],
  },
  {
    title: "4. Finalidad del tratamiento de datos",
    blocks: [
      "La información recopilada será utilizada para:",
      [
        "Atender solicitudes, consultas o cotizaciones",
        "Brindar información sobre sistemas de termofusión PN25 y productos",
        "Mejorar la experiencia del usuario en el sitio web",
        "Enviar comunicaciones comerciales o informativas (previo consentimiento)",
        "Cumplir obligaciones legales y contractuales",
      ],
    ],
  },
  {
    title: "5. Base legal para el tratamiento",
    blocks: [
      "El tratamiento de datos personales se fundamenta en:",
      [
        "El consentimiento del titular",
        "La ejecución de una relación contractual",
        "El cumplimiento de obligaciones legales",
      ],
    ],
  },
  {
    title: "6. Protección y seguridad de la información",
    blocks: [
      "REDEX adopta medidas técnicas, administrativas y organizativas necesarias para garantizar la seguridad de los datos personales, evitando su alteración, pérdida, acceso no autorizado o uso indebido.",
    ],
  },
  {
    title: "7. Compartición de datos",
    blocks: [
      "REDEX no venderá, cederá ni compartirá los datos personales con terceros, salvo en los siguientes casos:",
      [
        "Cuando exista autorización expresa del titular",
        "Por obligación legal",
        "Para prestación de servicios necesarios (proveedores tecnológicos), bajo acuerdos de confidencialidad",
      ],
    ],
  },
  {
    title: "8. Derechos del titular de los datos",
    blocks: [
      "Los usuarios tienen derecho a:",
      [
        "Acceder a sus datos personales",
        "Rectificar información incorrecta o incompleta",
        "Solicitar la eliminación de sus datos",
        "Oponerse al tratamiento de su información",
        "Retirar su consentimiento en cualquier momento",
      ],
      "Estos derechos están garantizados por la legislación ecuatoriana en materia de protección de datos personales.",
      "Para ejercer estos derechos, el usuario puede enviar una solicitud al correo electrónico ventas@redex.ec.",
    ],
  },
  {
    title: "9. Uso de cookies",
    blocks: [
      "El sitio web puede utilizar cookies para mejorar la experiencia de navegación. El usuario puede configurar su navegador para rechazar o eliminar cookies en cualquier momento.",
    ],
  },
  {
    title: "10. Conservación de datos",
    blocks: [
      "Los datos personales serán almacenados únicamente durante el tiempo necesario para cumplir con las finalidades descritas o conforme a obligaciones legales aplicables.",
    ],
  },
  {
    title: "11. Modificaciones a la política",
    blocks: [
      "REDEX se reserva el derecho de modificar la presente Política de Privacidad en cualquier momento. Las actualizaciones serán publicadas en este sitio web.",
    ],
  },
  {
    title: "12. Aceptación de la política",
    blocks: [
      "El uso del sitio web implica la aceptación de esta Política de Privacidad. En caso de no estar de acuerdo, el usuario deberá abstenerse de utilizar los servicios del sitio.",
    ],
  },
  {
    title: "13. Legislación aplicable",
    blocks: [
      "La presente política se rige por la legislación vigente en la República del Ecuador.",
    ],
  },
];

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header solid />
      <main className="mx-auto max-w-3xl px-5 py-16 lg:px-10">
        <h1 className="text-3xl font-semibold text-[#193454] sm:text-5xl">Política de privacidad</h1>
        <div className="mt-12 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold text-[#193454]">{section.title}</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
                {section.blocks.map((block) =>
                  Array.isArray(block) ? (
                    <ul key={block[0]} className="list-disc space-y-1 pl-5">
                      {block.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={block.slice(0, 48)}>{block}</p>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
