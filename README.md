# mood. — a storefront built with Weave UI

mood. is a conceptual commerce experience for a creative audio technology brand. It brings together a responsive storefront, an accessible design system, and a Figma-to-code workflow in one project. The store is a portfolio demo: checkout and payment methods are simulated.

![mood. storefront showing the product catalog](docs/images/mood-store.png)

The project is an exploration of design engineering: translating visual decisions into reusable, tested interfaces while keeping the product experience and the design system connected.

## The experience

- Browse and search a catalog, explore product details, and manage a bag that persists in the browser.
- Create an account, sign in, recover a password, and manage saved shipping addresses and demo payment methods.
- Complete a simulated checkout and explore editorial pages about the brand and its design approach.
- Explore the foundations, components, states, and interactions in Storybook, including light and dark themes.

## From Figma to code

Weave UI is the React and TypeScript design system behind mood. Its visual language comes from [Figma](https://www.figma.com/design/PMZpYxijxLhjDlvMbtVY5j/weaveui). Figma variables are exported and normalized into primitive and semantic tokens; Style Dictionary transforms those sources into CSS consumed by the components and storefront. Typography and effect styles are maintained in the token source alongside the normalized variables.

The workflow combines design inspection through Figma MCP, AI-assisted implementation, and human review. Existing tokens, React components, Tailwind CSS v4, shadcn conventions, and Base UI primitives provide the foundation; Storybook, accessibility checks, interaction tests, and builds help verify the result. Repository guidance in [`AGENTS.md`](AGENTS.md) gives coding agents shared context about the system and its implementation constraints. AI assists the workflow; it does not replace design decisions or review.

- **mood. storefront:** `apps/store` (`@mood/store`).
- **Weave UI design system:** `packages/ds` (`@weaveui/ds`).
- **Design source:** [Figma file](https://www.figma.com/design/PMZpYxijxLhjDlvMbtVY5j/weaveui).

## Run locally

```bash
npm install
npx playwright install chromium
npm run dev
```

Open the store at [http://localhost:5173](http://localhost:5173). The store consumes the built design system workspace package; its npm scripts build the package as needed.

To run the design system or store Storybook:

```bash
npm run storybook
npm run storybook:store
```

The design system catalog runs at [http://localhost:6006](http://localhost:6006), and the store's views and commerce components at [http://localhost:6007](http://localhost:6007).

## Authentication and demo data

Copy `apps/store/.env.example` to `apps/store/.env` and set the Supabase project URL and public anon key to enable authentication. Configure allowed email redirects for `/login` and `/reset-password` on local and deployed origins. The forms require passwords of at least 15 characters; configure the backend password policy accordingly in [Supabase Auth](https://supabase.com/docs/guides/auth/password-security).

For account-bound shipping addresses and demo cards, apply `supabase/migrations/202612030001_saved_checkout_data.sql` in the project's Supabase SQL Editor. New accounts start with no saved data. Only card display metadata and billing addresses are stored, never full card numbers or security codes.

The bag persists product IDs and quantities in the current browser and does not sync across accounts or devices. Guest addresses and demo cards stay in the current tab and are not transferred to an account on sign-in. Checkout and order confirmation are simulated: no payment is processed, email sent, or order stored in a database. Confirmation remains in browser history while that entry is available.

Registration and password recovery check compromised passwords using the [Pwned Passwords range API](https://haveibeenpwned.com/API/v3#PwnedPasswords). Only a five-character SHA-1 prefix is sent, with response padding; the password and full hash stay in the browser. An unavailable check blocks submission and allows retry. This client check complements the backend policy.

## Verification

```bash
npm run check
```

This runs type checking, lint, token tests, Storybook interaction and accessibility tests, and production builds. Storybook authentication flows use simulated services and do not create real accounts. Accessibility test details are in [`packages/ds/.storybook/a11y-status.md`](packages/ds/.storybook/a11y-status.md).

## Project structure

| Path | Purpose |
| --- | --- |
| `apps/store/src/views/` | Storefront pages and flows |
| `apps/store/src/patterns/` | Store-specific composed experiences |
| `apps/store/src/components/` | Store-specific components and UI |
| `apps/store/design.md` | Editorial direction for informational pages |
| `packages/ds/src/components/` | Reusable design system components and icons |
| `packages/ds/src/patterns/` | Shared form patterns |
| `packages/ds/src/foundations/` | Design token specimens |
| `packages/ds/tokens/` | Token sources and Figma variable export |
| `packages/ds/figma/export-variables/` | Development plugin for exporting Figma variables |
| `supabase/migrations/` | Database setup for saved demo checkout data |

The design system package is private and not published to a registry. Its styles are available through the workspace exports `@weaveui/ds/styles.css`, `@weaveui/ds/preflight.css`, and `@weaveui/ds/preset.css`; the store uses the preset. Dark mode is applied with `data-weaveui-theme="dark"`.

## License

The `packages/ds` package is licensed under MIT. The bundled Inter font remains under SIL Open Font License 1.1; see [`packages/ds/LICENSES/Inter-OFL-1.1.txt`](packages/ds/LICENSES/Inter-OFL-1.1.txt). This license does not extend to the rest of the repository.
