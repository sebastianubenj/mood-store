import { InformationalHeader } from "@/components/ui/informational-header";
import { InfoAccordion } from "@/components/ui/info-accordion";
import { Link } from "@weaveui/ds";

const link = "[color:var(--semantics-colors-foreground-default)]";

const questions = [
  { question: "Where can I learn more about a product?", answer: <>Explore the <Link href="/#products" className={link}>product collection</Link> and open a product to see its details.</> },
  { question: "How do I get started with a product?", answer: <>Visit <Link href="/learn/product-setup" className={link}>Product setup</Link> for general guidance on preparing your space, checking connections and getting familiar with your tools.</> },
  { question: "How should I care for my product?", answer: <>Find general guidance on cleaning, storage and handling in <Link href="/learn/care-maintenance" className={link}>Care &amp; maintenance</Link>.</> },
  { question: "Where do you ship and how much does it cost?", answer: <>Our sample policy offers free standard shipping to the contiguous United States. Visit <Link href="/support/shipping-delivery" className={link}>Shipping &amp; delivery</Link> for the details. Orders and deliveries are simulated.</> },
  { question: "What is the return policy?", answer: <>Our sample policy describes a 14-day return window. Read <Link href="/support/returns-refunds" className={link}>Returns &amp; refunds</Link> for the conditions. The demo does not process returns or refunds.</> },
  { question: "Are products covered by a warranty?", answer: <>Our sample warranty describes one year of coverage for manufacturing defects. Visit <Link href="/support/warranty" className={link}>Warranty</Link> for the details. The demo does not provide actual warranty coverage.</> },
  { question: "Do I need an account to browse or try checkout?", answer: <>No. You can explore the collection and try checkout as a guest. You can also <Link href="/register" className={link}>create an account</Link>.</> },
  { question: "What if I forget my password?", answer: <>Visit <Link href="/forgot-password" className={link}>Forgot password</Link> and follow the instructions to reset it.</> },
  { question: "Can I contact support?", answer: <>You can explore the <Link href="/support/contact-us" className={link}>contact form</Link> as part of the demo. Messages are not sent or stored, and there is no live support team.</> },
];

export function Faqs() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="SUPPORT" title="Frequently asked questions." description={["A few helpful answers, all in one place. Find your way around mood. and get to know the tools you create with."]} />
    <section aria-label="Frequently asked questions" className="border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)]">
      {questions.map(({ question, answer }) => <InfoAccordion key={question} title={question}><p>{answer}</p></InfoAccordion>)}
    </section>
  </article>;
}
