import { Link } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

const sections = [
  { title: "Where we deliver", text: "Our sample shipping policy covers residential and business addresses in the contiguous United States. P.O. boxes are not included." },
  { title: "Preparing your order", text: "Orders are typically prepared in 1–2 business days before dispatch." },
  { title: "Tracking an order", text: "In a real store, a tracking link would be sent when an order ships. This demo does not send tracking emails or deliver products." },
];

export function ShippingDelivery() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="SUPPORT" title="Shipping & delivery." description={["Find the essentials about shipping, delivery times and tracking.", "This is a demo store. Orders and deliveries are simulated, and no products will be shipped."]} />
    <section aria-label="Standard shipping at a glance" className="grid gap-(--primitives-spacing-8) rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)] p-(--primitives-spacing-6) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:p-(--primitives-spacing-12)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-3)"><h2 className={heading}>Standard shipping</h2><p className="m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-display-display-sm-font-size) leading-(--semantics-typography-display-display-sm-lh-tighter) tracking-(--semantics-typography-display-display-sm-tracking-tight)">Free</p><p className={body}>Standard shipping is free on all orders.</p></div>
      <div className="flex flex-col items-start gap-(--primitives-spacing-3) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-8) md:border-t-0 md:border-l-(length:--primitives-stroke-width-stroke-0-75) md:pt-0 md:pl-(--primitives-spacing-12)"><h2 className={heading}>Estimated delivery</h2><p className="m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-display-display-sm-font-size) leading-(--semantics-typography-display-display-sm-lh-tighter) tracking-(--semantics-typography-display-display-sm-tracking-tight)">3–5 business days</p><p className={body}>After dispatch, depending on your location and product availability.</p></div>
    </section>
    <div className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-12) md:grid-cols-3 md:gap-(--primitives-spacing-8) md:pt-(--primitives-spacing-20)">{sections.map(({ title, text }) => <section key={title} className="flex flex-col gap-(--primitives-spacing-4)"><h2 className={heading}>{title}</h2><p className={body}>{text}</p></section>)}</div>
    <section aria-labelledby="questions-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] mt-(--primitives-spacing-12) pt-(--primitives-spacing-8) md:mt-(--primitives-spacing-20) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <h2 id="questions-heading" className={heading}>Have a question?</h2>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Explore more information about mood. and the store.</p><Link href="/support/faqs" className={link}>Frequently asked questions</Link></div>
    </section>
  </article>;
}
