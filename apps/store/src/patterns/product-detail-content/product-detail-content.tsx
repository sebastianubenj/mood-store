import { StoreImage } from "@/components/store-image";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Button, Icon } from "@weaveui/ds";
import type { HomeProduct } from "@/lib/catalog";

export interface ProductDetailContentProps {
  product: HomeProduct;
  onAdd: () => void;
}

export function ProductDetailContent({ product, onAdd }: ProductDetailContentProps) {
  const [slide, setSlide] = useState(0);
  const [viewportRef, carousel] = useEmblaCarousel({
    loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const images = [{ src: product.src, alt: product.alt }, ...(product.images ?? [])];
  const slideCount = Math.max(4, images.length);

  useEffect(() => {
    if (!carousel) return;
    const syncSlide = () => setSlide(carousel.selectedScrollSnap());
    syncSlide();
    carousel.on("select", syncSlide);
    carousel.on("reInit", syncSlide);
    return () => { carousel.off("select", syncSlide); carousel.off("reInit", syncSlide); };
  }, [carousel]);

  const move = (offset: number) => offset < 0 ? carousel?.scrollPrev() : carousel?.scrollNext();
  const goToSlide = (index: number) => carousel?.scrollTo(index);

  return (
    <div className="flex justify-center px-(--semantics-layout-mobile-grid-margin) md:px-(--primitives-spacing-8)">
      <div className="flex w-full max-w-(--semantics-layout-desktop-content-max-width-1062) flex-col gap-(--primitives-spacing-4) pt-(--primitives-spacing-4) pb-(--primitives-spacing-32) md:flex-row md:gap-(--primitives-spacing-6)">
        <section aria-label={`${product.name} images`} aria-roledescription="carousel" className="relative aspect-square w-full overflow-hidden [background-color:var(--semantics-colors-background-subtle)] md:w-0 md:flex-1">
          <div ref={viewportRef} tabIndex={0} aria-label="Product images" role="group" onKeyDown={(event) => { if (event.key === "ArrowLeft") { event.preventDefault(); carousel?.scrollPrev(); } else if (event.key === "ArrowRight") { event.preventDefault(); carousel?.scrollNext(); } }} className="size-full overflow-hidden touch-pan-y focus-visible:outline-(--semantics-colors-border-highlight) focus-visible:outline-offset-[-2px]">
            <div className="flex h-full">
              {Array.from({ length: slideCount }, (_, index) => (
                <div key={index} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slideCount}`} aria-hidden={slide !== index} className="flex min-w-0 flex-[0_0_100%] items-center justify-center">
                  {images[index] ? <StoreImage src={images[index].src} alt={images[index].alt} draggable={false} className="size-full object-contain" /> : <Icon name="image" aria-label="Product image coming soon" size="58.4%" className="[color:var(--semantics-colors-border-default)]" />}
                </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-between md:flex">
            <button type="button" aria-label="Previous image" onClick={() => move(-1)} className="cursor-pointer border-0 bg-transparent p-0 [color:var(--semantics-colors-foreground-subtle)] focus-visible:outline-(--semantics-colors-border-highlight)"><Icon name="chevron-left" size="var(--primitives-spacing-8)" /></button>
            <button type="button" aria-label="Next image" onClick={() => move(1)} className="cursor-pointer border-0 bg-transparent p-0 [color:var(--semantics-colors-foreground-subtle)] focus-visible:outline-(--semantics-colors-border-highlight)"><Icon name="chevron-right" size="var(--primitives-spacing-8)" /></button>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex justify-center gap-(--primitives-spacing-2) pb-(--primitives-spacing-2)">
            {Array.from({ length: slideCount }, (_, index) => <button key={index} type="button" aria-label={`Show image ${index + 1}`} aria-current={slide === index ? "true" : undefined} onClick={() => goToSlide(index)} className="size-(--primitives-spacing-2) cursor-pointer rounded-full border-0 p-0 [background-color:var(--semantics-colors-background-secondary)] aria-[current=true]:[background-color:var(--semantics-colors-background-primary)] focus-visible:outline-(--semantics-colors-border-highlight)" />)}
          </div>
        </section>
        <div className="flex min-w-0 flex-1 flex-col gap-(--primitives-spacing-8)">
          <div className="flex flex-col gap-(--primitives-spacing-2) [color:var(--semantics-colors-foreground-default)]">
            <div className="font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-md-font-size) leading-(--semantics-typography-heading-heading-md-lh-tight) tracking-(--semantics-typography-heading-heading-md-tracking-tight) md:text-(length:--semantics-typography-heading-heading-lg-font-size) md:leading-(--semantics-typography-heading-heading-lg-lh-tight) md:tracking-(--semantics-typography-heading-heading-lg-tracking-tight)">
              <h1 className="m-0 text-inherit font-inherit">{product.name}</h1><p className="m-0">{product.price}</p>
            </div>
            {product.description && <p className="m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-md-font-size) leading-(--semantics-typography-body-body-md-lh-normal) tracking-(--semantics-typography-body-body-md-tracking-tight) md:text-(length:--semantics-typography-body-body-lg-font-size) md:leading-(--semantics-typography-body-body-lg-lh-normal) md:tracking-(--semantics-typography-body-body-lg-tracking-tight)">{product.description}</p>}
          </div>
          <Button size="lg" className="w-full md:max-w-[22.375rem] md:self-center" onClick={onAdd}>Add to bag</Button>
        </div>
      </div>
    </div>
  );
}
