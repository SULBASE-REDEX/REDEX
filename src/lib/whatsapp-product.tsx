import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const WhatsappProductContext = createContext<{
  product: string | null;
  setProduct: (product: string | null) => void;
} | null>(null);

export function WhatsappProductProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<string | null>(null);
  const value = useMemo(() => ({ product, setProduct }), [product]);
  return <WhatsappProductContext.Provider value={value}>{children}</WhatsappProductContext.Provider>;
}

export function useWhatsappProductName() {
  return useContext(WhatsappProductContext)?.product ?? null;
}

/** Publishes the product open on this page so every WhatsApp button can name it. */
export function useRegisterWhatsappProduct(name: string | null) {
  const setProduct = useContext(WhatsappProductContext)?.setProduct;
  useEffect(() => {
    if (!setProduct || !name) return;
    setProduct(name);
    return () => setProduct(null);
  }, [setProduct, name]);
}
