import { InformationalHeader } from "@/components/ui/informational-header";
import { InfoAccordion } from "@/components/ui/info-accordion";

const tips = [
  { title: "Cleaning your product", text: "Turn the device off and disconnect its cables before cleaning. Gently wipe the exterior with a soft, dry, lint-free cloth. Avoid abrasive materials, sprays and cleaning products, and keep moisture away from openings." },
  { title: "Keeping it in a good environment", text: "Keep your product away from liquids, excessive dust, direct heat and prolonged sunlight. Give it enough space for ventilation and place it on a stable surface when in use." },
  { title: "Handling and storage", text: "Handle controls and connectors gently. When you are not using your product, store it in a clean, dry place where it is protected from knocks and pressure." },
  { title: "Cables and connections", text: "Connect and disconnect cables by holding the plug rather than pulling the cable. Avoid sharp bends, and do not use a damaged cable or connector." },
  { title: "If something does not seem right", text: "Stop using the device if it is damaged, exposed to liquid or behaving unusually. Disconnect it from power when safe to do so, and consult any available product instructions before using it again." },
];

export function CareMaintenance() {
  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="LEARN" title="Care & maintenance." description={["A little care goes a long way. Explore a few simple ways to look after the tools you create with.", "These are general guidelines. Follow the instructions for your specific product when available."]} />
    <section aria-label="Product care tips" className="border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)]">
      {tips.map(({ title, text }) => <InfoAccordion key={title} title={title}><p>{text}</p></InfoAccordion>)}
    </section>
  </article>;
}
