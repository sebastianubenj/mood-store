import { PolicyHighlight } from "@/components/ui/policy-highlight";
import { Link } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

const sections = [
  { title: "Return condition", text: "Products should be returned in their original condition, together with their included accessories and packaging. Proof of purchase is needed." },
  { title: "Return shipping", text: "Under this sample policy, standard return shipping is free within the contiguous United States." },
  { title: "Refunds", text: "After a return is received and checked, a refund would be issued to the original payment method. Allow an estimated 5–10 business days for the refund to appear, depending on the payment provider." },
  { title: "Damaged or incorrect items", text: "In a real store, an item that arrives damaged or is not what you ordered would be reviewed separately. Keep the product and its packaging while the issue is assessed." },
];

export function ReturnsRefunds() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="SUPPORT" title="Returns & refunds." description={["Learn about our sample return conditions and how refunds would work.", "This is a demo store. No payments, returns or refunds are processed."]} />
    <PolicyHighlight title="Return window" value="14 days" description="Our sample policy allows returns within 14 calendar days of receiving a product purchased from mood." />
    <div className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-12) md:grid-cols-2 md:gap-x-(--primitives-spacing-12) md:gap-y-(--primitives-spacing-12) md:pt-(--primitives-spacing-20)">{sections.map(({ title, text }) => <section key={title} className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)"><h2 className={heading}>{title}</h2><p className={body}>{text}</p></section>)}</div>
    <section aria-labelledby="questions-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] mt-(--primitives-spacing-12) pt-(--primitives-spacing-8) md:mt-(--primitives-spacing-20) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <h2 id="questions-heading" className={heading}>Have a question?</h2>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Explore more information about mood. and the store.</p><Link href="/support/faqs" className={link}>Frequently asked questions</Link></div>
    </section>
  </article>;
}
