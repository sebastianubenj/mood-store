import { useId, useState, type ReactNode } from "react";

export function InfoAccordion({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return <div className="border-b-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)]">
    <h2 className="m-0">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)} className="flex w-full cursor-pointer select-none items-center justify-between gap-(--primitives-spacing-4) border-0 bg-transparent px-0 py-(--primitives-spacing-6) text-left font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight) [color:var(--semantics-colors-foreground-default)]">
        {title}<span aria-hidden="true" className="relative h-5 w-5 shrink-0 before:absolute before:top-1/2 before:left-0 before:h-px before:w-full before:bg-current after:absolute after:top-0 after:left-1/2 after:h-full after:w-px after:bg-current after:transition-transform after:duration-(--semantics-motion-duration-200) after:ease-(--semantics-motion-easing-standard) motion-reduce:after:transition-none" style={{ "--accordion-indicator-scale": open ? 0 : 1 } as React.CSSProperties} />
      </button>
    </h2>
    <div id={panelId} className="info-accordion-panel" data-open={open} inert={!open} aria-hidden={!open}>
      <div className="min-h-0 overflow-hidden"><div className="max-w-(--primitives-max-width-max-w-md) pb-(--primitives-spacing-6) font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)] [&_p]:m-0">{children}</div></div>
    </div>
  </div>;
}
