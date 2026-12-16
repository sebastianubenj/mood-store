import { infoEyebrow as eyebrow, infoHeadingLg as heading, infoBody as body } from "@/components/ui/informational-typography";
import { Link } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";

const milestones = [
  { year: "2022", title: "An idea takes shape.", text: "mood. began with a small group of designers, engineers and musicians exploring a shared question: how can technology make it easier to follow a creative impulse? Early sketches and conversations became the starting point for a new kind of creative tool." },
  { year: "2023", title: "Learning through making.", text: "Our first prototypes brought those ideas into the studio. We explored how materials, controls and sound could come together in objects that feel inviting from the moment you pick them up." },
  { year: "2024", title: "Finding our rhythm.", text: "As the team grew, we shared our work with creative people and listened to how they approached their craft. Their perspectives helped us refine the details and find a clearer direction for mood." },
  { year: "TODAY", title: "Still exploring.", text: "We continue to bring different perspectives together around a simple idea: creative tools should leave room for curiosity, experimentation and the unexpected." },
];

export function OurStory() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="ABOUT" title="Our story." description={["mood. started with a belief that the tools we create with can be as inspiring as the ideas themselves."]} />
    <figure className="m-0 overflow-hidden rounded-(--primitives-radius-rounded-14) [background-color:var(--semantics-colors-background-subtle)]"><picture><source srcSet="/our-story-studio.avif" type="image/avif" /><img src="/our-story-studio.webp" alt="A team of designers and engineers collaborating on an audio instrument prototype in their studio" className="aspect-4/3 w-full object-cover md:aspect-video" /></picture></figure>
    <section aria-labelledby="beginning-heading" className="grid gap-(--primitives-spacing-6) py-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:py-(--primitives-spacing-12)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>THE BEGINNING</span><h2 id="beginning-heading" className={heading}>Made for the moments in between.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)"><p className={body}>Founded in 2022, mood. grew from a love of sound and the unexpected places creativity can take us. We wanted to make technology that feels approachable, considered and ready to be part of everyday life.</p><p className={body}>From a quiet idea to a shared session, we believe every moment of exploration deserves a little more room.</p></div>
    </section>
    <section aria-labelledby="journey-heading" className="border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-8) md:pt-(--primitives-spacing-12)">
      <div className="flex flex-col gap-(--primitives-spacing-4) pb-(--primitives-spacing-8) md:pb-(--primitives-spacing-12)"><span className={eyebrow}>OUR JOURNEY</span><h2 id="journey-heading" className={heading}>A work in progress.</h2></div>
      <ol className="m-0 list-none border-l-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] p-0">{milestones.map(({ year, title, text }) => <li key={year} className="relative grid gap-(--primitives-spacing-4) pb-(--primitives-spacing-12) pl-(--primitives-spacing-6) last:pb-0 md:grid-cols-[minmax(0,1fr)_2fr] md:gap-(--primitives-spacing-12) md:pl-(--primitives-spacing-8)"><span aria-hidden="true" className="absolute top-2 -left-1 h-2 w-2 rounded-full [background-color:var(--semantics-colors-foreground-default)]" /><span className={eyebrow}>{year}</span><div className="flex max-w-(--primitives-max-width-max-w-md) flex-col gap-(--primitives-spacing-4)"><h3 className={heading}>{title}</h3><p className={body}>{text}</p></div></li>)}</ol>
    </section>
    <section aria-labelledby="team-heading" className="grid gap-(--primitives-spacing-6) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] mt-(--primitives-spacing-12) pt-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><span className={eyebrow}>THE TEAM</span><h2 id="team-heading" className={heading}>Different minds, shared curiosity.</h2></div>
      <div className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><p className={body}>We are a team of designers, engineers and musicians who care about how things sound, feel and fit into people's lives. Different backgrounds and ways of thinking help us ask better questions and make more thoughtful choices.</p><p className={body}>What brings us together is the joy of making something and seeing where someone else takes it.</p><Link href="/about/our-philosophy" className={link}>Our philosophy</Link></div>
    </section>
  </article>;
}
