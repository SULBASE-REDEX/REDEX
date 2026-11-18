import { Link } from "@tanstack/react-router";

import { productImageUrl, type Product } from "@/lib/directus";

export function ProductCard({ product }: { product: Product }) {
  const image = productImageUrl(product, 480);
  const categoryName = product.category?.name || "Otros";

  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group flex flex-col border border-border bg-background transition-colors hover:border-[#193454]"
    >
      <div className="relative block overflow-hidden bg-white">
        <div className="flex aspect-[5/4] items-center justify-center p-3">
          {image ? (
            <img
              src={image}
              alt=""
              className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-xs uppercase tracking-widest text-muted-foreground transition-transform duration-300 ease-out group-hover:scale-[1.04]">
              REDEX
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 border-t border-border p-3.5 sm:p-4">
        <h2 className="text-[11px] font-bold uppercase leading-snug tracking-wide text-foreground sm:text-xs">
          {product.name}
        </h2>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground sm:text-[11px]">
          {categoryName}
        </p>
      </div>
    </Link>
  );
}
