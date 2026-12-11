interface InformationalHeaderProps {
  category: string;
  title: string;
  description: string[];
}

export function InformationalHeader({ category, title, description }: InformationalHeaderProps) {
  return <header className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-8) pb-(--primitives-spacing-12) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-20) md:pb-(--primitives-spacing-20)">
    <div className="flex flex-col items-start gap-(--primitives-spacing-4)">
      <span className="font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]">{category}</span>
      <h1 className="m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)">{title}</h1>
    </div>
    <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)">
      {description.map(paragraph => <p key={paragraph} className="m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]">{paragraph}</p>)}
    </div>
  </header>;
}
