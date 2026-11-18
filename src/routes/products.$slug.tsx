import { createFileRoute, Link } from "@tanstack/react-router";

import { Header } from "@/components/wefa/Header";
import { Footer } from "@/components/wefa/Footer";
import { ProductCard } from "@/components/wefa/ProductCard";
import { RiseIn, riseStagger } from "@/components/wefa/RiseIn";
import { QuoteLink, VariantPicker } from "@/components/wefa/VariantPicker";
import { loadProductBySlug } from "@/lib/catalog";
import { useRegisterWhatsappProduct } from "@/lib/whatsapp-product";
import { productImageUrl, publishedVariants, datasheetAssetUrl, datasheetFileIds } from "@/lib/directus";
import { useStorefront } from "@/lib/storefront";

export const Route = createFileRoute("/products/$slug")({
  head: ({ loaderData, params }) => ({
    meta: [
      {
        title: `${loaderData?.product?.name || params.slug} — REDEX`,
      },
    ],
  }),
  loader: ({ params }) => loadProductBySlug({ data: params.slug }),
  component: ProductDetailPage,
});

function CatalogButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="mt-8 inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-dark"
    >
      Ficha técnica
    </a>
  );
}

function ProductDescription({ text }: { text: string }) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const bullets = lines.length > 1 && lines.every((line) => /^[•\-]\s*/.test(line));
  if (!bullets) {
    return (
      <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
        {text}
      </p>
    );
  }
  return (
    <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
      {lines.map((line) => (
        <li key={line}>{line.replace(/^[•\-]\s*/, "")}</li>
      ))}
    </ul>
  );
}

function ProductDetailPage() {
  const { product, similar } = Route.useLoaderData();
  const technicalSheet = useStorefront().technicalSheet;
  const variants = product ? publishedVariants(product) : [];
  useRegisterWhatsappProduct(product && variants.length === 0 ? product.name : null);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <div className="relative border-b border-border">
          <Header solid />
        </div>
        <main className="mx-auto max-w-3xl px-5 py-24 text-center">
          <h1 className="text-2xl font-semibold">Producto no encontrado</h1>
          <Link to="/products" className="mt-6 inline-block text-primary-ink">
            ← Volver al catálogo
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const image = productImageUrl(product, 1200);
  const datasheetIds = datasheetFileIds(product);
  const datasheetUrl =
    product.datasheet_url && /^https?:\/\//i.test(product.datasheet_url)
      ? product.datasheet_url
      : null;
  const hasDatasheet = Boolean(product.datasheet_enabled && (datasheetIds.length > 0 || datasheetUrl));
  const catalogHref = technicalSheet?.href || null;

  return (
    <div className="min-h-screen bg-background">
      <div className="relative border-b border-border">
        <Header solid />
      </div>
      <main>
        <section className="mx-auto max-w-[1200px] px-5 py-12 lg:px-10 lg:py-16">
          <p className="text-sm text-muted-foreground">
            <Link to="/products" className="hover:text-primary-ink">
              Productos
            </Link>
            {product.category?.name ? (
              <>
                <span className="mx-2">/</span>
                <span>{product.category.name}</span>
              </>
            ) : null}
          </p>

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <RiseIn className="flex aspect-square items-center justify-center bg-white p-6">
              {image ? (
                <img
                  src={image}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-muted-foreground">
                  REDEX
                </div>
              )}
            </RiseIn>

            <RiseIn delay={riseStagger(1)}>
              <div>
              <h1 className="text-3xl font-semibold uppercase tracking-tight sm:text-4xl">
                {product.name}
              </h1>
              {product.description ? <ProductDescription text={product.description} /> : null}
              <div className="mt-8">
                {variants.length > 0 ? (
                  <VariantPicker
                    key={product.id}
                    product={product}
                    variants={variants}
                  />
                ) : (
                  <div>
                    <p className="text-muted-foreground">
                      Este producto no tiene variantes publicadas.
                    </p>
                    <QuoteLink product={product.name} />
                  </div>
                )}
              </div>
              </div>
            </RiseIn>
          </div>
        </section>

        {hasDatasheet ? (
          <section className="border-t border-border">
            <RiseIn className="mx-auto max-w-[1200px] px-5 py-12 lg:px-10">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Ficha técnica
              </h2>
              {product.datasheet_enabled && datasheetIds.length > 0 ? (
                <div
                  className={`mt-6 flex flex-col items-center gap-6 ${
                    datasheetIds.length > 1 ? "sm:flex-row" : ""
                  }`}
                >
                  {datasheetIds.map((id, index) => {
                    const table =
                      datasheetIds.length > 1 && index === datasheetIds.length - 1;
                    return (
                      <RiseIn key={id} delay={riseStagger(index)}>
                        <img
                          src={datasheetAssetUrl(id)}
                          alt=""
                          className={
                            table
                              ? "h-auto w-full min-w-0 flex-1 object-contain"
                              : "h-44 w-auto max-w-full shrink-0 object-contain sm:h-52"
                          }
                          loading="lazy"
                          decoding="async"
                        />
                      </RiseIn>
                    );
                  })}
                </div>
              ) : null}
              {datasheetUrl ? (
                <a
                  href={datasheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block text-sm font-medium uppercase tracking-wide text-primary-ink hover:text-primary-ink"
                >
                  Ver ficha técnica
                </a>
              ) : null}
              {catalogHref ? <CatalogButton href={catalogHref} /> : null}
            </RiseIn>
          </section>
        ) : catalogHref ? (
          <div className="mx-auto max-w-[1200px] px-5 pb-12 lg:px-10">
            <CatalogButton href={catalogHref} />
          </div>
        ) : null}

        {similar.length > 0 ? (
          <section className="border-t border-border bg-card py-16">
            <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10 md:px-14 lg:px-16 xl:px-20">
              <RiseIn>
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  Productos similares
                </h2>
              </RiseIn>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {similar.map((item, i) => (
                  <RiseIn key={item.id} delay={riseStagger(i)} className="h-full">
                    <ProductCard product={item} />
                  </RiseIn>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
