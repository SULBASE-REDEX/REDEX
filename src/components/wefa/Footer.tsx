import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { SocialIcons } from "./StoreLinks";
import { isPageDisabled } from "@/lib/disabled-pages";
import { useStorefront } from "@/lib/storefront";

export function Footer() {
  const { social } = useStorefront();
  return (
    <footer className="border-t border-border bg-card py-14 text-black">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-10 px-5 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p className="text-base leading-relaxed text-black">
            Proveedores especializados en sistemas de tuberías, conexiones y accesorios de
            termofusión en clase PN25.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-7 gap-y-3 text-base text-black">
          {isPageDisabled("/solutions") ? null : (
            <Link to="/solutions" className="transition-colors hover:text-primary-ink">
              Soluciones
            </Link>
          )}
          <Link to="/products" className="transition-colors hover:text-primary-ink">
            Productos
          </Link>
          <Link to="/applications" className="transition-colors hover:text-primary-ink">
            Aplicaciones
          </Link>
          {isPageDisabled("/downloads") ? null : (
            <Link to="/downloads" className="transition-colors hover:text-primary-ink">
              Descargas
            </Link>
          )}
          <Link to="/about" className="transition-colors hover:text-primary-ink">
            Nosotros
          </Link>
          <Link to="/politica-de-privacidad" className="transition-colors hover:text-primary-ink">
            Política de privacidad
          </Link>
          <Link to="/contact" className="transition-colors hover:text-primary-ink">
            Contacto
          </Link>
        </nav>

        <SocialIcons links={social} />
      </div>
      <div className="mx-auto mt-10 max-w-[1600px] border-t border-border px-5 pt-5 lg:px-10">
        <p className="text-left text-sm text-black">© REDEX Cía. Ltda. Derechos Reservados.</p>
      </div>
    </footer>
  );
}
