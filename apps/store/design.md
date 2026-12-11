# mood. — informational pages

This is a visual brief for the store's planned informational pages. Existing components and tokens remain the source of truth; implementation and repository rules are in `AGENTS.md`.

## Existing visual language

- mood. presents creative audio products through a restrained interface: a page-colored canvas, dark text, short headings, generous space, and product imagery as the focus.
- The store uses the shared navigation and footer around its content. Desktop pages sit within the existing store content widths; mobile pages use the established page margin and stack content in reading order.
- Headings, body copy, colors, borders, spacing and focus states follow the existing semantic typography and design tokens. Use the existing Button, Link, PageHeader and Icon components where appropriate.
- The Home catalog uses product images, a responsive grid and concise descriptions; checkout and account pages use a narrower content width for focused tasks.

## Direction for the new pages

- Keep the navigation and footer consistent with the rest of the store. Give every page a clear heading and a short introduction.
- Use the wider store content area for image-led discovery, and the narrower reading width for explanations, help and brand narratives. Stack sections on small screens.
- Reuse existing product assets when they support the content. Avoid making unsupported claims about products or presenting invented support policies as actual commitments.
- Write concise, approachable English in the same voice as the storefront. Mark illustrative support content as demo content when it could otherwise be mistaken for a real service or policy.
- Links and actions should have real destinations or be omitted. Keep headings, link labels, focus behavior and images accessible.

## Editorial character

mood. is minimal, warm and product-led. Give the message and imagery room to breathe; create hierarchy through scale, alignment and space rather than decoration. Minimal does not mean removing context or making interactions hard to find.

### Do

- Give each page one clear idea and a small number of distinct sections. Let the content determine the layout instead of repeating a fixed template on every page.
- Pair concise, human copy with a clear typographic hierarchy. Use a restrained palette and subtle surfaces to organize content.
- Give imagery a purpose: show a product, explain an idea or establish an editorial mood. Keep its treatment consistent with the store.
- Use short, descriptive calls to action. A navigation destination uses a Link; an action that changes state uses a Button. Establish the text style around a Link so it has intentional emphasis.
- Use a prominent action only when it serves the page's main purpose. Supporting or editorial navigation can remain a text link.

### Avoid

- Dense walls of copy, repeated slogans, decorative labels and sections that add visual weight without adding meaning.
- Cards, borders, gradients, shadows or large images added only to fill space. Not every section needs a container.
- Multiple competing calls to action or button-like links invented outside the design system.
- Borrowing another brand's phrases, visuals or claims. References can inform the tone, but mood. should retain its own voice.
- Imagined product capabilities, support commitments, contact channels or policies presented as facts.

## Button hierarchy

- Use the design system `Button` with `variant="primary"` for the main action that advances or completes a flow, such as “Send message” or “Continue to checkout”.
- Use `variant="outline"` for secondary actions in the store, including alternatives or optional follow-up actions such as “Cancel”, “Back” and “Try again”. The design system also exposes a filled `secondary` variant; for mood. store secondary actions, use `outline`.
- Choose hierarchy based on the action’s role in the flow, not solely on the number of buttons. For example, “Try again” remains secondary after a demo is complete even when it is the only button.
- Preserve the component’s focus, hover, disabled and loading states, and use a Link for navigation destinations.

## Editorial photography

Use references for visual direction, not as assets to reproduce. Photography should feature mood. products and retain their recognizable shape, controls, materials and proportions. Review generated images against the product source before using them; treat them as editorial imagery, not as a source for product specifications.

- Favor considered compositions with room around the subject, close details and a clear focal point. Use soft natural or studio light, visible textures and restrained colors; introduce color when it supports the scene.
- Show people in a believable creative moment: holding, playing or adjusting a product naturally. The person can be partially or fully visible when that adds context; hands alone are not a requirement. Keep posture, hand placement and product scale credible.
- Reflect mood.’s multicultural audience across the imagery through varied people, features, hairstyles and personal styles. Give each scene its own considered wardrobe and setting instead of repeating the same look; no single background or style defines the brand.
- Prioritize an authentic moment of someone using the product in context over arranging a perfect product showcase. A natural gesture, partial view or an imperfectly centered product is welcome when it supports the story. Keep the interaction understandable and the product recognizable, with enough room for the image to adapt to smaller screens.
- Let the product's identity guide the image: preserve its silhouette, materials, color accents, screen, controls and their relative positions. Review small details and anatomy in generated imagery; avoid portraying invented controls or capabilities as real.
- A more conceptual, technology-focused setting can use minimal architectural forms, carefully directed light and tactile materials while still feeling human. Vary settings and compositions between pages rather than repeating the same studio scene. Use accent colors when they suit a specific image; the blue furniture in Creative workflows is an example, not a required brand color.
- Keep the number of images deliberate: one lead image and up to one or two supporting images when the content benefits. Do not add images simply to fill space.
- Compose and check both wide and narrow screens. On mobile, a tighter crop can work if the product and meaningful action remain visible; use a separate composition when a crop loses essential details.
- Use the store's existing radius tokens when an editorial image needs rounded corners. The Behind the design lead image uses the same rounded treatment as the earlier editorial container.

## Applying the direction

Our philosophy is the first editorial proposal, not a fixed template. Its product-led visuals, breathing room and three principles are starting points to review against the brand. The closing “Explore products” action leads to another page, so an intentional, clearly styled text Link is appropriate; use a button only when the design system provides an appropriate navigation treatment and the page needs stronger emphasis.

## Page scope

Each child link has its own page; the parent navigation sections do not have standalone pages.

- Discover: Creative workflows; Behind the design.
- Learn: Getting started; Product setup; Care & maintenance.
- Support: FAQs; Shipping & delivery; Returns & refunds; Warranty; Contact us.
- About: Our story; Our philosophy.

## Content to confirm

The owner will provide the copy and policies. Contact details and the intended behavior of the contact page also need to be supplied; do not present invented policies or contact channels as real.

