import { createFileRoute, notFound } from "@tanstack/react-router";
import { isPageDisabled } from "@/lib/disabled-pages";

import { Header } from "@/components/wefa/Header";
import { Footer } from "@/components/wefa/Footer";
import { PageHero } from "@/components/wefa/PageHero";
import { RiseIn, riseStagger } from "@/components/wefa/RiseIn";
import { loadCatalog } from "@/lib/catalog";
import { type Product, type TechnicalSheet } from "@/lib/directus";
import { useStorefront } from "@/lib/storefront";
import heroDownloads from "@/assets/hero-solutions.webp";

type DatasheetLink = {
  productId: string;
  name: string;
  href: string;
  label: string;
};

type DatasheetGroup = {
  category: string;
  links: DatasheetLink[];
};

function datasheetGroups(products: Product[]): DatasheetGroup[] {
  const byCategory = new Map<string, DatasheetLink[]>();

  for (const product of products) {
    if (product.datasheet_enabled === false) continue;
    const pdfUrl =
      product.datasheet_url && /^https?:\/\//i.test(product.datasheet_url.trim())
        ? product.datasheet_url.trim()
        : null;
    if (!pdfUrl) continue;

    const category = product.category?.name?.trim() || "Otros";
    const links = byCategory.get(category) ?? [];
    links.push({
      productId: product.id,
      name: product.name,
      href: pdfUrl,
      label: `${product.name} (PDF)`,
    });
    byCategory.set(category, links);
  }

  return [...byCategory.entries()]
    .sort(([a], [b]) => {
      if (a === "Otros") return 1;
      if (b === "Otros") return -1;
      return a.localeCompare(b, "es");
    })
    .map(([category, links]) => ({
      category,
      links: links.sort((a, b) => a.label.localeCompare(b.label, "es")),
    }));
}

export const Route = createFileRoute("/downloads")({
  beforeLoad: () => {
    if (isPageDisabled("/downloads")) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Descargas — REDEX" },
      {
        name: "description",
        content:
          "Fichas técnicas de tubería y accesorios REDEX, agrupadas por categoría.",
      },
    ],
  }),
  loader: () => loadCatalog(),
  component: DownloadsPage,
});

const SECTION_HEADING =
  "border-b border-border pb-3 text-xl font-semibold uppercase tracking-[0.06em] text-primary-ink sm:text-2xl";
const PDF_LINK =
  "text-base uppercase text-foreground underline-offset-4 transition-colors hover:text-primary-ink hover:underline";

type DocumentGroup = { category: string; links: { key: string; href: string; label: string }[] };

function documentGroups(docs: TechnicalSheet[]): DocumentGroup[] {
  const byCategory = new Map<string, DocumentGroup["links"]>();
  docs.forEach((doc, index) => {
    const category = doc.category?.trim() || "Documentos";
    const list = byCategory.get(category) ?? [];
    list.push({ key: `doc-${index}-${doc.href}`, href: doc.href, label: doc.title });
    byCategory.set(category, list);
  });
  return [...byCategory.entries()].map(([category, links]) => ({ category, links }));
}

function DownloadsPage() {
  const { products } = Route.useLoaderData();
  const { documents, technicalSheet } = useStorefront();
  const docs = documents.length ? documents : technicalSheet ? [technicalSheet] : [];
  const docGroups = documentGroups(docs);
  const productGroups = datasheetGroups(products);
  const empty = docGroups.length === 0 && productGroups.length === 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PageHero eyebrow="REDEX" title="Descargas" image={heroDownloads} alt="" />

      <main className="mx-auto w-full max-w-[1100px] px-5 pb-24 pt-12 lg:px-10">
        <div className="mt-14 space-y-14">
          {docGroups.map((group, i) => (
            <RiseIn key={`doc-${group.category}`} delay={riseStagger(i, 80, 8)}>
              <section>
                <h2 className={SECTION_HEADING}>{group.category}</h2>
                <ul className="mt-5 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.key}>
                      <a href={link.href} target="_blank" rel="noreferrer" className={PDF_LINK}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </RiseIn>
          ))}

          {productGroups.map((group, i) => (
            <RiseIn
              key={`product-${group.category}`}
              delay={riseStagger(docGroups.length + i, 80, 8)}
            >
              <section>
                <h2 className={SECTION_HEADING}>{group.category}</h2>
                <ul className="mt-5 space-y-2">
                  {group.links.map((link) => (
                    <li key={`${link.productId}-${link.href}`}>
                      <a href={link.href} target="_blank" rel="noreferrer" className={PDF_LINK}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </RiseIn>
          ))}

          {empty ? (
            <RiseIn>
              <p className="text-muted-foreground">
                Todavía no hay fichas técnicas en PDF publicadas.
              </p>
            </RiseIn>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}
