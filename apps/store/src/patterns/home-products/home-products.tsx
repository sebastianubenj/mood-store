import * as React from "react";

import { ProductCard } from "@/components/ui/product-card";
import { cn, useIsDesktop } from "@weaveui/ds";
import { PRODUCTS, type HomeProduct } from "@/lib/catalog";

const headingClassName = `m-0 w-full scroll-mt-(--primitives-spacing-20) font-sans
  [font-weight:var(--semantics-typography-heading-font-weight)]
  text-(length:--semantics-typography-heading-heading-xl-font-size)
  leading-(--semantics-typography-heading-heading-xl-lh-tight)
  tracking-(--semantics-typography-heading-heading-xl-tracking-tight)
  [color:var(--semantics-colors-foreground-default)]`;

// `sizes` cannot use CSS custom properties. These widths follow the catalog grid's
// 80rem maximum, 2rem desktop margins and 1.5rem gutters; horizontal images
// occupy the height of their two-column media box, rather than its full width.
const horizontalImageSizes = "(min-width: 84rem) 389px, (min-width: 48rem) 31vw, calc(100vw - 32px)";
const verticalImageSizes = "(min-width: 84rem) 302px, (min-width: 48rem) 25vw, calc(100vw - 32px)";

export type { HomeProduct } from "@/lib/catalog";

export interface HomeProductsProps {
  onAction?: (
    product: HomeProduct,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => void;
}

export function HomeProducts({ onAction }: HomeProductsProps) {
  const isDesktop = useIsDesktop();

  return (
    <div
      className="flex min-h-dvh w-full flex-col items-center px-(--semantics-layout-mobile-grid-margin) md:px-(--primitives-spacing-8) [background-color:var(--semantics-colors-background-page)]"
    >
      <div className="flex w-full max-w-(--semantics-layout-desktop-content-max-width) flex-col items-start pb-(--primitives-spacing-32)">
        <div className="flex w-full items-start py-(--primitives-spacing-4)">
          <h1 id="products" className={headingClassName}>All products</h1>
        </div>
        <div
          className="grid w-full grid-cols-1 gap-(--primitives-spacing-6) md:grid-cols-4 md:gap-x-(--semantics-layout-desktop-grid-gutter) md:gap-y-(--primitives-spacing-10)"
        >
          {PRODUCTS.map((product, index) => (
            <ProductCard
              key={product.id}
              id={`product-${product.id}`}
              aria-label={product.name}
              tabIndex={-1}
              className={cn(
                "scroll-mt-(--primitives-spacing-20) outline-none focus-visible:[outline:var(--primitives-ring-focus-width-ring-2)_solid_var(--semantics-colors-border-highlight)] focus-visible:[outline-offset:var(--primitives-spacing-out-of-scale-0-75)]",
                product.layout === "horizontal" && "md:col-span-2",
              )}
              layout={isDesktop ? product.layout : "square"}
              name={product.name}
              href={`/products/${product.id}`}
              price={product.price}
              src={product.src}
              imageLoading={index === 0 ? "eager" : "lazy"}
              imagePriority={index === 0 ? "high" : undefined}
              imageSizes={product.layout === "horizontal" ? horizontalImageSizes : verticalImageSizes}
              alt={product.alt}
              onAction={
                onAction
                  ? (event) => onAction(product, event)
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
