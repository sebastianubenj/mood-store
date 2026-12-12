import type { ComponentProps } from "react";

// These public assets have both AVIF and WebP versions. Keep other image URLs
// unchanged, including images supplied by stories or existing order history.
const optimizedAssets = new Set([
  "/product-ar-4.png", "/product-a01.png", "/product-fx-mic.png", "/product-gx-24.png",
  "/product-sp-40.png", "/product-fx-32.png", "/product-mx-4.png", "/product-sp-12.png",
  "/product-mk-20.png", "/product-sp-16.png", "/order-confirmed.png", "/search-empty.png",
  "/payment-methods-empty.png", "/saved-addresses-empty.png",
]);

const productWidths: Record<string, number> = {
  "/product-a01.png": 1360, "/product-ar-4.png": 1609, "/product-fx-32.png": 1297,
  "/product-fx-mic.png": 1320, "/product-gx-24.png": 1500, "/product-mk-20.png": 1400,
  "/product-mx-4.png": 1435, "/product-sp-12.png": 1400, "/product-sp-16.png": 1380,
  "/product-sp-40.png": 1558,
};

export function StoreImage({ src, ...props }: Omit<ComponentProps<"img">, "src"> & { src: string }) {
  if (!optimizedAssets.has(src)) return <img src={src} {...props} />;
  const base = src.slice(0, -4);
  const width = productWidths[src];
  const responsive = Boolean(width && props.sizes);
  const sources = (format: "avif" | "webp") => responsive
    ? `${base}-800.${format} 800w, ${base}.${format} ${width}w`
    : `${base}.${format}`;
  return <picture className="contents"><source srcSet={sources("avif")} sizes={props.sizes} type="image/avif" /><img src={`${base}.webp`} srcSet={responsive ? sources("webp") : undefined} {...props} /></picture>;
}
