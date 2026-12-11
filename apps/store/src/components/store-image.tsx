import type { ComponentProps } from "react";

// These public assets have both AVIF and WebP versions. Keep other image URLs
// unchanged, including images supplied by stories or existing order history.
const optimizedAssets = new Set([
  "/product-ar-4.png", "/product-a01.png", "/product-fx-mic.png", "/product-gx-24.png",
  "/product-sp-40.png", "/product-fx-32.png", "/product-mx-4.png", "/product-sp-12.png",
  "/product-mk-20.png", "/product-sp-16.png", "/order-confirmed.png", "/search-empty.png",
  "/payment-methods-empty.png", "/saved-addresses-empty.png",
]);

export function StoreImage({ src, ...props }: Omit<ComponentProps<"img">, "src"> & { src: string }) {
  if (!optimizedAssets.has(src)) return <img src={src} {...props} />;
  const base = src.slice(0, -4);
  return <picture className="contents"><source srcSet={`${base}.avif`} type="image/avif" /><img src={`${base}.webp`} {...props} /></picture>;
}
