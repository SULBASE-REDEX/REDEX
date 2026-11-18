import { useState } from "react";

import {
  optionValues,
  specColumns,
  variantAttrMap,
  type Product,
  type ProductVariant,
} from "@/lib/directus";
import { useStorefront } from "@/lib/storefront";
import { whatsappConsultPath } from "@/lib/whatsapp-message";
import { useRegisterWhatsappProduct } from "@/lib/whatsapp-product";

export function QuoteLink({ product }: { product: string }) {
  const { whatsappHref } = useStorefront();
  const href = whatsappHref ? whatsappConsultPath(product) : "/contact";

  return (
    <a
      href={href}
      {...(whatsappHref ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="wa-pulse mt-8 inline-flex items-center rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#128C7E]"
    >
      Cotizar
    </a>
  );
}

export function VariantPicker({
  product,
  variants,
}: {
  product: Product;
  variants: ProductVariant[];
}) {
  const columns = specColumns(variants);
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? "");
  const selected =
    variants.find((v) => v.id === selectedId) ?? variants[0] ?? null;
  const selectedAttrs = selected ? variantAttrMap(selected) : {};
  const sku = selected?.sku || product.sku;
  const productLabel = [product.name, ...columns.map((column) => selectedAttrs[column])]
    .filter(Boolean)
    .join(" ");
  useRegisterWhatsappProduct(productLabel);

  function selectOption(column: string, value: string) {
    const next = { ...selectedAttrs, [column]: value };
    const exact = variants.find((v) => {
      const attrs = variantAttrMap(v);
      return columns.every((col) => attrs[col] === next[col]);
    });
    if (exact) {
      setSelectedId(exact.id);
      return;
    }
    const fallback = variants.find((v) => variantAttrMap(v)[column] === value);
    if (fallback) setSelectedId(fallback.id);
  }

  return (
    <div>
      {sku ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Article{" "}
          <span className="font-medium tabular-nums text-foreground">{sku}</span>
        </p>
      ) : null}

      {columns.map((column) => (
        <div key={column} className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {column}
            {selectedAttrs[column] ? (
              <span className="ml-2 font-medium normal-case tracking-normal text-foreground">
                {selectedAttrs[column]}
              </span>
            ) : null}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {optionValues(variants, column).map((value) => {
              const active = selectedAttrs[column] === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => selectOption(column, value)}
                  className={`border px-3 py-2 text-sm transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:border-primary"
                  }`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <QuoteLink product={productLabel} />
    </div>
  );
}
