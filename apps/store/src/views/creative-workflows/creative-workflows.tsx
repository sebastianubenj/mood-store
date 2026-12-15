import { Link } from "@weaveui/ds";
import { StoreImage } from "@/components/store-image";

const eyebrow = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)";
const subheading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

export function CreativeWorkflows() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <header className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-8) pb-(--primitives-spacing-12) md:grid-cols-2 md:items-end md:pt-(--primitives-spacing-20) md:pb-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>CREATIVE WORKFLOWS</span><h1 className={heading}>Follow the sound.</h1></div>
      <p className={`${body} md:max-w-(--primitives-max-width-max-w-md)`}>A creative moment can start with a melody, a rhythm, or a sound you almost missed. Give it a little time and see where it takes you.</p>
    </header>
    <figure className="m-0 overflow-hidden rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)]"><picture><source srcSet="/creative-workflows-a01.avif" type="image/avif" /><img src="/creative-workflows-a01.webp" alt="A musician holding and playing an A01 synthesizer" className="aspect-4/3 w-full object-cover md:aspect-video" /></picture></figure>
    <section aria-labelledby="explore-heading" className="grid gap-(--primitives-spacing-8) py-(--primitives-spacing-12) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>01 / EXPLORE</span><h2 id="explore-heading" className={heading}>Start anywhere.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)"><p className={body}>Play a few notes. Listen to the sounds around you. Follow whatever catches your attention, even if you don't know where it is going yet.</p><p className={body}>There is no need for a finished idea at the beginning. Curiosity is enough.</p></div>
    </section>
    <section aria-labelledby="develop-heading" className="grid gap-(--primitives-spacing-8) md:grid-cols-2 md:items-center md:gap-(--primitives-spacing-12)">
      <figure className="m-0 [background-color:var(--semantics-colors-background-subtle)]"><StoreImage src="/product-sp-16.png" alt="SP-16 sampler" className="aspect-square w-full object-contain p-(--primitives-spacing-4) md:aspect-3/2 md:p-(--primitives-spacing-8)" /></figure>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>02 / DEVELOP</span><h2 id="develop-heading" className={heading}>Give an idea room to grow.</h2><p className={body}>Return to the sound that stays with you. Change its rhythm, try it alongside something else, or leave it just as it is. Small choices can take an idea in unexpected directions.</p><p className={body}>Make space to experiment, pause, and come back with fresh ears.</p></div>
    </section>
    <section aria-labelledby="share-heading" className="grid gap-(--primitives-spacing-8) pt-(--primitives-spacing-12) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-20)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>03 / SHARE</span><h2 id="share-heading" className={subheading}>Let it become something of your own.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>Keep a sketch for yourself, play it for a friend, or bring it into your next session. However you choose to share it, every idea is a place to begin again.</p><Link href="/#products" className={link}>Explore products</Link></div>
    </section>
  </article>;
}
