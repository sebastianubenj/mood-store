import { Link } from "@weaveui/ds";

const eyebrow = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

export function GettingStarted() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <header className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4) pt-(--primitives-spacing-8) pb-(--primitives-spacing-12) md:gap-(--primitives-spacing-6) md:pt-(--primitives-spacing-20) md:pb-(--primitives-spacing-20)">
      <span className={eyebrow}>LEARN</span>
      <h1 className="m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)">Getting started.</h1>
      <p className={body}>Discover mood. Explore the collection, find inspiration and make space to create at your own pace.</p>
    </header>
    <div className="grid gap-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12)">
      <section aria-labelledby="explore-heading" className="flex min-h-[17rem] flex-col items-start rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)] p-(--primitives-spacing-6) md:min-h-[23rem] md:p-(--primitives-spacing-12)">
        <span className={eyebrow}>EXPLORE</span>
        <h2 id="explore-heading" className={`${heading} mt-(--primitives-spacing-4)`}>Find what moves you.</h2>
        <p className={`${body} mt-(--primitives-spacing-4) max-w-(--primitives-max-width-max-w-md)`}>Get to know the collection and take a closer look at the tools that spark your curiosity.</p>
        <Link href="/#products" className={`${link} mt-auto pt-(--primitives-spacing-8)`}>Explore products</Link>
      </section>
      <div className="flex flex-col">
        <section aria-labelledby="ideas-heading" className="flex flex-1 flex-col items-start border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-6) pb-(--primitives-spacing-8)">
          <span className={eyebrow}>GET INSPIRED</span><h2 id="ideas-heading" className={`${heading} mt-(--primitives-spacing-3)`}>Follow an idea.</h2>
          <p className={`${body} mt-(--primitives-spacing-3) max-w-(--primitives-max-width-max-w-md)`}>Explore ways to begin, experiment and make a creative moment your own.</p>
          <Link href="/discover/creative-workflows" className={`${link} mt-(--primitives-spacing-4)`}>Discover creative workflows</Link>
        </section>
        <section aria-labelledby="setup-heading" className="flex flex-1 flex-col items-start border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-6)">
          <span className={eyebrow}>GET SET UP</span><h2 id="setup-heading" className={`${heading} mt-(--primitives-spacing-3)`}>Ready when you are.</h2>
          <p className={`${body} mt-(--primitives-spacing-3) max-w-(--primitives-max-width-max-w-md)`}>Make space, get connected and take the first steps with your tools.</p>
          <Link href="/learn/product-setup" className={`${link} mt-(--primitives-spacing-4)`}>Product setup</Link>
        </section>
      </div>
    </div>
  </article>;
}
