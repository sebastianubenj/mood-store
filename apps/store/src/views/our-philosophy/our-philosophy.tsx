import { StoreImage } from "@/components/store-image";
import { Link } from "@weaveui/ds";

const eyebrow = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const sectionHeading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";

export function OurPhilosophy() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <header className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-8) pb-(--primitives-spacing-12) md:grid-cols-2 md:items-end md:pt-(--primitives-spacing-20) md:pb-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)">
        <span className={eyebrow}>ABOUT MOOD.</span>
        <h1 className={heading}>Made for the moments that move you.</h1>
      </div>
      <div className="flex flex-col gap-(--primitives-spacing-4) md:max-w-(--primitives-max-width-max-w-md)">
        <p className={body}>An idea can begin anywhere: a sound, a feeling, a moment of curiosity. We make audio tools that invite you to follow it.</p>
        <p className={body}>Our philosophy is simple: make room for more of those moments.</p>
      </div>
    </header>
    <div className="grid overflow-hidden rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)] md:grid-cols-2">
      <div className="flex flex-col justify-between gap-(--primitives-spacing-12) p-(--primitives-spacing-6) md:p-(--primitives-spacing-10)">
        <span className={eyebrow}>OUR PHILOSOPHY</span>
        <p className={sectionHeading}>Creative technology for creative minds.</p>
      </div>
      <img src="/our-philosophy-sp16.webp" alt="A woman exploring sounds on an SP-16 sampler" className="aspect-3/2 w-full object-cover" />
    </div>
    <section aria-labelledby="principles-heading" className="py-(--primitives-spacing-12) md:py-(--primitives-spacing-20)">
      <div className="grid gap-(--primitives-spacing-6) md:grid-cols-2 md:gap-(--primitives-spacing-12)">
        <div><span className={eyebrow}>WHAT GUIDES US</span><h2 id="principles-heading" className={`${heading} mt-(--primitives-spacing-4)`}>A little more feeling. A lot more possibility.</h2></div>
        <p className={`${body} md:max-w-(--primitives-max-width-max-w-md)`}>The best tools feel natural in your hands and leave space for your own way of doing things. That idea shapes how we think about sound, design, and the experience of making.</p>
      </div>
      <div className="mt-(--primitives-spacing-12) grid gap-(--primitives-spacing-8) md:grid-cols-3">
        {[{number: "01", title: "Start with curiosity", text: "A new sound can take you somewhere unexpected. We believe in tools that make it easy to experiment, play, and see where an idea leads."}, {number: "02", title: "Make space for ideas", text: "Thoughtful details and intuitive controls help you stay close to the creative moment. Less time figuring things out, more time finding your sound."}, {number: "03", title: "Enjoy the process", text: "Making is more than the finished piece. It is the small discoveries along the way, and the feeling of creating something that is yours."}].map(item => <div key={item.number} className="flex flex-col gap-(--primitives-spacing-4) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-4)"><span className={eyebrow}>{item.number}</span><h3 className={sectionHeading}>{item.title}</h3><p className={body}>{item.text}</p></div>)}
      </div>
    </section>
    <section aria-labelledby="explore-heading" className="grid gap-(--primitives-spacing-8) rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)] p-(--primitives-spacing-6) md:grid-cols-2 md:items-center md:p-(--primitives-spacing-10)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>KEEP EXPLORING</span><h2 id="explore-heading" className={heading}>Find your sound.</h2><p className={body}>Wherever you are in your creative journey, there is always something new to make.</p><Link href="/#products" className="font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]">Explore products</Link></div>
      <div className="flex justify-center"><StoreImage src="/product-a01.png" alt="" className="aspect-square w-full max-w-(--primitives-max-width-max-w-md) object-contain" /></div>
    </section>
  </article>;
}
