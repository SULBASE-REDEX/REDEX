import { createServerFn } from "@tanstack/react-start";

import {
  fetchPublishedCategories,
  fetchPublishedProducts,
  type Category,
  type Product,
  type ProductVariant,
  type StoreDiscount,
} from "@/lib/directus";

function hidePrices(product: Product): Product {
  const variants = product.variants?.map(
    (variant): ProductVariant => ({ ...variant, price: null }),
  );
  return { ...product, price: null, variants };
}

type BakedCatalog = {
  products: Product[];
  categories: Category[];
  paths: Array<{ slug: string; date_updated?: string | null }>;
};

function isDirectusOutage(error: unknown) {
  return error instanceof Error && error.message.startsWith("Directus ");
}

async function bakedCatalog(): Promise<BakedCatalog> {
  const mod = await import("./catalog-fallback.json");
  return (mod.default ?? mod) as BakedCatalog;
}

/** Always runs on the server so Directus is never called from the browser (CORS). */
export const loadCatalog = createServerFn({ method: "GET" }).handler(
  async (): Promise<{
    products: Product[];
    categories: Category[];
    discounts: StoreDiscount[];
  }> => {
    try {
      const [products, categories] = await Promise.all([
        fetchPublishedProducts(),
        fetchPublishedCategories(),
      ]);
      return { products: products.map(hidePrices), categories, discounts: [] };
    } catch (error) {
      if (!isDirectusOutage(error)) throw error;
      const baked = await bakedCatalog();
      return {
        products: baked.products.map(hidePrices),
        categories: baked.categories,
        discounts: [],
      };
    }
  },
);

export const loadProductBySlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(
    async ({
      data: slug,
    }): Promise<{
      product: Product | null;
      similar: Product[];
      discounts: StoreDiscount[];
    }> => {
      const products = await fetchPublishedProducts()
        .then((rows) => rows.map(hidePrices))
        .catch(async (error: unknown) => {
          if (!isDirectusOutage(error)) throw error;
          const baked = await bakedCatalog();
          return baked.products.map(hidePrices);
        });
      const discounts: StoreDiscount[] = [];
      const product = products.find((p) => p.slug === slug) || null;
      if (!product) return { product: null, similar: [], discounts };
      const sameCategory = products.filter(
        (p) =>
          p.id !== product.id &&
          p.category?.slug &&
          p.category.slug === product.category?.slug,
      );
      const rest = products.filter(
        (p) => p.id !== product.id && !sameCategory.some((s) => s.id === p.id),
      );
      return {
        product,
        similar: [...sameCategory, ...rest].slice(0, 4),
        discounts,
      };
    },
  );
