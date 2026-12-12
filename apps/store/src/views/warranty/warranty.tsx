import { PolicyHighlight } from "@/components/ui/policy-highlight";
import { Link } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

const sections = [
  { title: "What is not covered", text: "This sample warranty does not cover normal wear, cosmetic damage or damage caused by accidents, liquids, misuse or unauthorized modifications or repairs." },
  { title: "If something goes wrong", text: "In a real store, a product with a possible manufacturing defect would be assessed with proof of purchase. An eligible product could be repaired or replaced after review." },
  { title: "Consumer rights", text: "A warranty is separate from applicable consumer rights, which may vary by location. This sample policy is illustrative and does not provide actual warranty coverage." },
];

export function Warranty() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="SUPPORT" title="Warranty." description={["Learn about the sample warranty for mood. products.", "This is a demo store. No products are sold and warranty requests cannot be submitted."]} />
    <PolicyHighlight title="Limited warranty" value="1 year" description="Our sample limited warranty covers defects in materials and workmanship in mood. products for one year from the original purchase date, when used according to their instructions." />
    <div className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-12) md:grid-cols-2 md:gap-x-(--primitives-spacing-12) md:gap-y-(--primitives-spacing-12) md:pt-(--primitives-spacing-20)">{sections.map(({ title, text }) => <section key={title} className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)"><h2 className={heading}>{title}</h2><p className={body}>{text}</p></section>)}</div>
    <section aria-labelledby="questions-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] mt-(--primitives-spacing-12) pt-(--primitives-spacing-8) md:mt-(--primitives-spacing-20) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <h2 id="questions-heading" className={heading}>Have a question?</h2>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Explore more information about mood. and the store.</p><Link href="/support/faqs" className={link}>Frequently asked questions</Link></div>
    </section>
  </article>;
}
