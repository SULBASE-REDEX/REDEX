import { RiseIn } from "@/components/wefa/RiseIn";
import { useStorefront } from "@/lib/storefront";

export function WelcomeVideo() {
  const { name, welcomeVideo } = useStorefront();
  if (!welcomeVideo) return null;

  return (
    <section className="bg-[#2a2a2a] py-20 text-white">
      <div className="mx-auto max-w-[1100px] px-5 lg:px-10">
        <RiseIn className="text-center">
          <h2 className="text-4xl font-semibold sm:text-6xl">
            ¿Por qué elegir <span className="font-bold">REDEX</span>?
          </h2>
        </RiseIn>

        <RiseIn className="mt-12" delay={90}>
          <div className="overflow-hidden bg-black">
            <div className="relative aspect-video w-full">
              <iframe
                src={welcomeVideo.embedUrl}
                title={welcomeVideo.title || `Video de bienvenida de ${name}`}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </RiseIn>
      </div>
    </section>
  );
}
