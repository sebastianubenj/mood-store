interface PolicyHighlightProps {
  title: string;
  value: string;
  description: string;
}

export function PolicyHighlight({ title, value, description }: PolicyHighlightProps) {
  return <section aria-label={title} className="grid gap-(--primitives-spacing-4) rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)] p-(--primitives-spacing-6) md:grid-cols-2 md:items-end md:gap-(--primitives-spacing-12) md:p-(--primitives-spacing-12)">
    <div className="flex flex-col items-start gap-(--primitives-spacing-3)">
      <h2 className="m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)">{title}</h2>
      <p className="m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-display-display-sm-font-size) leading-(--semantics-typography-display-display-sm-lh-tighter) tracking-(--semantics-typography-display-display-sm-tracking-tight)">{value}</p>
    </div>
    <p className="m-0 max-w-(--primitives-max-width-max-w-md) font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]">{description}</p>
  </section>;
}
