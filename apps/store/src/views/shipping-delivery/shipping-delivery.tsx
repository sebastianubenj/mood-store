import { Link } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

const sections = [
  { title: "Where we deliver", text: "Our sample shipping policy covers residential and business addresses in the contiguous United States. P.O. boxes are not included." },
  { title: "Shipping cost", text: "Standard shipping is free on all orders. The checkout shows the shipping cost before you place an order." },
  { title: "Delivery times", text: "Orders are typically prepared in 1–2 business days. Standard delivery is estimated at 3–5 business days after dispatch. These estimates may vary depending on location and product availability." },
  { title: "Tracking an order", text: "In a real store, a tracking link would be sent when an order ships. This demo does not send tracking emails or deliver products." },
];

export function ShippingDelivery() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="SUPPORT" title="Shipping & delivery." description={["Find the essentials about shipping, delivery times and tracking.", "This is a demo store. Orders and deliveries are simulated, and no products will be shipped."]} />
    <div>{sections.map(({ title, text }) => <section key={title} className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] py-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-12)"><h2 className={heading}>{title}</h2><p className={`${body} max-w-(--primitives-max-width-max-w-md)`}>{text}</p></section>)}</div>
    <section aria-labelledby="questions-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <h2 id="questions-heading" className={heading}>Have a question?</h2>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Explore more information about mood. and the store.</p><Link href="/support/faqs" className={link}>Frequently asked questions</Link></div>
    </section>
  </article>;
}
