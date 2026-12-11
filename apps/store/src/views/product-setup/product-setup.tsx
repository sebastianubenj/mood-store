import { Link } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const eyebrow = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

const steps = [
  { label: "01 / PREPARE", title: "Make space to create.", text: "Choose a stable, dry place with enough room for your product and any connections it needs. Take a moment to look over your setup and keep the product's instructions nearby." },
  { label: "02 / CONNECT", title: "Get connected.", text: "Check the instructions for your product before connecting power or other equipment. Use the appropriate cables and connections for your setup, and avoid forcing a connector into place." },
  { label: "03 / EXPLORE", title: "Get to know your tools.", text: "Familiarize yourself with the controls and follow the product's instructions to get started. Give yourself time to experiment and discover a way of working that feels natural to you." },
];

export function ProductSetup() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="LEARN" title="Product setup." description={["A little preparation makes room for more creativity. Here are a few general steps to help you get started.", "Every product is different. Follow its specific instructions for setup and use."]} />
    <ol className="m-0 list-none p-0">{steps.map(({ label, title, text }) => <li key={label} className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] py-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-12)"><div className="flex flex-col gap-(--primitives-spacing-3)"><span className={eyebrow}>{label}</span><h2 className={heading}>{title}</h2></div><p className={`${body} max-w-(--primitives-max-width-max-w-md)`}>{text}</p></li>)}</ol>
    <section aria-labelledby="care-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <div className="flex flex-col gap-(--primitives-spacing-3)"><span className={eyebrow}>KEEP IT IN GOOD SHAPE</span><h2 id="care-heading" className={heading}>Care for your tools.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Simple habits can help you look after the things you create with.</p><Link href="/learn/care-maintenance" className={link}>Care &amp; maintenance</Link></div>
    </section>
  </article>;
}
