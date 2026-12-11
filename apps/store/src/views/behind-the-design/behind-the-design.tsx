import { StoreImage } from "@/components/store-image";
import { Link } from "@weaveui/ds";

const eyebrow = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)";
const subheading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

export function BehindTheDesign() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <header className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-8) pb-(--primitives-spacing-12) md:grid-cols-2 md:items-end md:pt-(--primitives-spacing-20) md:pb-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>BEHIND THE DESIGN</span><h1 className={heading}>Designed to bring ideas to life.</h1></div>
      <p className={`${body} md:max-w-(--primitives-max-width-max-w-md)`}>Creative tools should feel like an invitation. At mood., we think about the small details that make it easier to pick something up, explore, and make it your own.</p>
    </header>
    <figure className="m-0 overflow-hidden rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)]"><picture><source srcSet="/behind-the-design-fx32.avif" type="image/avif" /><img src="/behind-the-design-fx32.webp" alt="A hand adjusting the controls of an FX-32 DJ controller" className="aspect-4/3 w-full object-cover md:aspect-video" /></picture></figure>
    <section aria-labelledby="feel-heading" className="grid gap-(--primitives-spacing-8) py-(--primitives-spacing-12) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>FORM AND FEEL</span><h2 id="feel-heading" className={heading}>Made to be picked up.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)"><p className={body}>The way a tool feels is part of the creative experience. A control invites a touch; a familiar shape gives you a place to begin. These details can make the distance between an idea and a sound feel a little smaller.</p><p className={body}>We want the objects you create with to feel at home in your hands and in your space.</p></div>
    </section>
    <section aria-labelledby="possibilities-heading" className="grid gap-(--primitives-spacing-8) md:grid-cols-2 md:items-center md:gap-(--primitives-spacing-12)">
      <figure className="m-0 [background-color:var(--semantics-colors-background-subtle)]"><StoreImage src="/product-a01.png" alt="A01 synthesizer" className="aspect-square w-full object-contain p-(--primitives-spacing-8)" /></figure>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>SPACE TO EXPLORE</span><h2 id="possibilities-heading" className={heading}>Simple to approach. Open to possibility.</h2><p className={body}>Clarity gives curiosity room to grow. We look for ways to make the starting point feel approachable, while leaving the direction of the journey up to you.</p><p className={body}>There is no single way to make something meaningful. The most interesting results often come from trying something new.</p></div>
    </section>
    <section aria-labelledby="detail-heading" className="grid gap-(--primitives-spacing-8) py-(--primitives-spacing-12) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>THE DETAILS</span><h2 id="detail-heading" className={subheading}>Considered, so you can stay in the moment.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>From the layout of a control to the way an object fits into your day, every detail is an opportunity to make creating feel more natural. Our goal is to make space for the person using the tool.</p><Link href="/about/our-philosophy" className={link}>Read our philosophy</Link></div>
    </section>
  </article>;
}
