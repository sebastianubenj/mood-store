import { StoreImage } from "@/components/store-image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Icon } from "@weaveui/ds";
import type { HomeProduct } from "@/lib/catalog";

export interface ProductDetailContentProps {
  product: HomeProduct;
  onAdd: () => void;
}

export function ProductDetailContent({ product, onAdd }: ProductDetailContentProps) {
  const [slide, setSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const targetPosition = useRef(0);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const touching = useRef(false);
  const images = [{ src: product.src, alt: product.alt }, ...(product.images ?? [])];
  const slideCount = Math.max(4, images.length);
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (track) {
      targetPosition.current = slideCount;
      track.scrollTo({ left: slideCount * track.clientWidth, behavior: "instant" });
    }
  }, [slideCount]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  function scrollToPosition(position: number) {
    const track = trackRef.current;
    if (!track) return;
    clearTimeout(settleTimer.current);
    if (position >= slideCount * 3 || position < 0) {
      normalizePosition(track);
      position = targetPosition.current + (position < 0 ? -1 : 1);
    }
    targetPosition.current = position;
    track.scrollTo({ left: position * track.clientWidth });
  }

  function goToSlide(index: number) {
    const currentPosition = targetPosition.current;
    const current = ((currentPosition % slideCount) + slideCount) % slideCount;
    let delta = index - current;
    if (delta > slideCount / 2) delta -= slideCount;
    if (delta < -slideCount / 2) delta += slideCount;
    const position = currentPosition + delta;
    scrollToPosition(position);
  }
  const move = (offset: number) => scrollToPosition(targetPosition.current + offset);

  function normalizePosition(track: HTMLDivElement) {
    if (!track.clientWidth) return;
    const position = Math.round(track.scrollLeft / track.clientWidth);
    if ((position >= slideCount && position < slideCount * 2) || Math.abs(track.scrollLeft - position * track.clientWidth) > 2) {
      targetPosition.current = position;
      return;
    }
    const normalized = slideCount + ((position % slideCount) + slideCount) % slideCount;
    targetPosition.current = normalized;
    // The cloned slide is identical; jump without letting smooth scrolling or snap animate it.
    const snap = track.style.scrollSnapType;
    const behavior = track.style.scrollBehavior;
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";
    track.scrollLeft = normalized * track.clientWidth;
    void track.offsetWidth;
    track.style.scrollSnapType = snap;
    track.style.scrollBehavior = behavior;
  }

  function syncScroll(track: HTMLDivElement) {
    if (!track.clientWidth) return;
    const position = Math.round(track.scrollLeft / track.clientWidth);
    setSlide(((position % slideCount) + slideCount) % slideCount);
    clearTimeout(settleTimer.current);
    if (touching.current || "onscrollend" in track) return;
    settleTimer.current = setTimeout(() => normalizePosition(track), 300);
  }

  return (
    <div className="flex justify-center px-(--semantics-layout-mobile-grid-margin) md:px-(--primitives-spacing-8)">
      <div className="flex w-full max-w-(--semantics-layout-desktop-content-max-width-1062) flex-col gap-(--primitives-spacing-4) pt-(--primitives-spacing-4) pb-(--primitives-spacing-32) md:flex-row md:gap-(--primitives-spacing-6)">
        <section aria-label={`${product.name} images`} aria-roledescription="carousel" className="relative aspect-square w-full overflow-hidden [background-color:var(--semantics-colors-background-subtle)] md:w-0 md:flex-1">
          <div ref={trackRef} tabIndex={0} aria-label="Product images" role="group" onTouchStart={() => {
            clearTimeout(settleTimer.current);
            touching.current = true;
          }} onTouchEnd={(event) => {
            touching.current = false;
            syncScroll(event.currentTarget);
          }} onTouchCancel={(event) => {
            touching.current = false;
            syncScroll(event.currentTarget);
          }} onScroll={(event) => syncScroll(event.currentTarget)} onScrollEnd={(event) => { if (!touching.current) normalizePosition(event.currentTarget); }} className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-reduce:scroll-auto focus-visible:outline-(--semantics-colors-border-highlight) focus-visible:outline-offset-[-2px]">
            {Array.from({ length: slideCount * 3 }, (_, position) => {
              const index = position % slideCount;
              const clone = position < slideCount || position >= slideCount * 2;
              return (
              <div key={position} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slideCount}`} aria-hidden={clone || slide !== index} className="flex size-full shrink-0 snap-start items-center justify-center">
                {images[index] ? <StoreImage src={images[index].src} alt={images[index].alt} draggable={false} className="size-full object-contain" /> : <Icon name="image" aria-label="Product image coming soon" size="58.4%" className="[color:var(--semantics-colors-border-default)]" />}
              </div>
              );
            })}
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
