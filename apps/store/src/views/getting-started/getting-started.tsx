import { InformationalHeader } from "@/components/ui/informational-header";
import { Link } from "@weaveui/ds";

const eyebrow = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const subheading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

export function GettingStarted() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="LEARN" title="Getting started." description={["New to mood.? Start by exploring the collection, finding what inspires you, and getting to know the experience at your own pace."]} />
    <section aria-labelledby="explore-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] py-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-12)">
      <div className="flex flex-col gap-(--primitives-spacing-3)"><span className={eyebrow}>01 / EXPLORE</span><h2 id="explore-heading" className={subheading}>Find what moves you.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Browse the collection or use search to find a product. Open a product to see its details and take a closer look.</p><Link href="/#products" className={link}>Explore products</Link></div>
    </section>
    <section aria-labelledby="ideas-heading" className="grid gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] py-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-12)">
      <div className="flex flex-col gap-(--primitives-spacing-3)"><span className={eyebrow}>02 / GET INSPIRED</span><h2 id="ideas-heading" className={subheading}>Follow an idea.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>There is no single way to begin. Explore a few ways to approach a creative moment, from the first sound to an idea you want to share.</p><Link href="/discover/creative-workflows" className={link}>Discover creative workflows</Link></div>
    </section>
    <section aria-labelledby="make-it-yours-heading" className="grid gap-(--primitives-spacing-4) border-y-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] py-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-12)">
      <div className="flex flex-col gap-(--primitives-spacing-3)"><span className={eyebrow}>03 / MAKE IT YOUR OWN</span><h2 id="make-it-yours-heading" className={subheading}>Make it your own.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Make space for curiosity, follow what feels right, and let your ideas evolve. The best place to start is wherever inspiration finds you.</p><Link href="/about/our-philosophy" className={link}>Our philosophy</Link></div>
    </section>
  </article>;
}
