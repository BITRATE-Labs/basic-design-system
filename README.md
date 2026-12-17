# BASIC Design System

Shared design tokens, UI components and one Storybook, used across BASIC's products.

- **Tokens:** Style Dictionary sources with DTCG keys, built into CSS variables and a TypeScript file.
- **Components** ship as React imports for shared updates or shadcn registry files that a product can customise.
- **Brands:** each product keeps its own palette, fonts and radius in one small brand file.
- **Storybook:** every component in every brand, light and dark.

## Look

Stock shadcn structure, with these decisions shared by every product:

- **Motion:** Perkcord's motion tokens (160, 240 and 420ms, standard and emphasised easing) time every popup, dialog, sheet and toast, and collapse under reduced motion. Storybook **Foundations / Motion**.
- **Focus:** a solid 2px outline in the brand's ring colour instead of the translucent stock ring, drawn inside menus, lists and scroll areas.
- **Status:** success, warning, info and destructive each have soft, soft-foreground and line roles for a consistent callout (`<Alert data-tone="success">`).
- **Filled actions:** an opaque hover tint keeps the label readable on light and dark surfaces.
- **Wash:** hover and highlight are a faint tint of the brand's primary with the normal text colour.
- **Touch:** icon buttons and other small controls get 44px targets on coarse pointers.
- **Surfaces:** per brand. Flat stock surfaces by default; perkcord uses lit-edge glass. Storybook **Foundations / Surfaces**.
- **Control size:** per brand. Stock sizes (32px buttons and fields) by default; perkcord draws them at Perkcord's 44px.
- **Selection:** the weighted segmented control and the sliding tabs.
- **Lists:** drasil's one-surface ruled list on the stock Item (`<ItemGroup data-variant="ruled">`); tables stay stock. Storybook **Components / Item**.

Tokens live in `tokens/` and `brands/`; the rules that apply them ship in `theme.css`. `AGENTS.md` ("Look") lists the file behind each.

## Choosing a shared pattern

Start with the task on the current screen. A marketplace grid helps shoppers compare photos and prices. A meeting list lets people scan titles and dates. Both benefit from a clear primary action, visible focus and controls that stay usable when text grows.

Use the shared defaults for interactions people repeat across products. Give a row with one destination a single link or button. When a card also links to a seller or a slot names two performers, give each action its own target. Leave names without a destination as text. At 200% text, let the layout change so people can still read the price, meeting title or set time.

Compare the current and proposed screens with the same content on a phone and a desktop. State which differences help the task and which details the product should keep. Try the [directory example](https://bitrate-labs.github.io/basic-design-system/?path=/docs/examples-directory-discovery--docs) for a result with a separate bookmark.

## Use it in a product

Install the [GitHub package](https://github.com/BITRATE-Labs/basic-design-system/tags) once. A normal dependency update then picks up compatible controls and colours together. Each product keeps its own brand and commits its own lockfile.

```json
{
  "dependencies": {
    "@bitrate-labs/design-system": "git+https://github.com/BITRATE-Labs/basic-design-system.git#semver:0.x"
  }
}
```

Use the package manager already in the product. [Versioning and upgrades](docs/versioning.md) covers the update commands, checks and rollback. The tagged files include CSS, JavaScript and declarations. Installing the package requires no build scripts.

Apps that still use TypeScript's `moduleResolution: "node"` can import tokens and brands directly. The package maps those imports to the same types through [`typesVersions`](https://www.typescriptlang.org/docs/handbook/modules/reference.html#packagejson-typesversions). For React controls, use a resolver that understands package exports, such as `bundler`, so it can also find types in peer packages.

### Use the scales with an existing theme

An app that owns its controls can use the same sizes, type, spacing, focus and motion as the other products. Import the foundations once. If the app also owns the light and dark switch, import one palette and map its roles to the app’s theme.

```css
@import "@bitrate-labs/design-system/foundations.css";
@import "@bitrate-labs/design-system/palettes/drasil.css";

:root {
  --action: var(--bl-light-primary);
  --on-action: var(--bl-light-primary-foreground);
  --focus: var(--bl-light-ring);
}
:root[data-theme="dark"] {
  --action: var(--bl-dark-primary);
  --on-action: var(--bl-dark-primary-foreground);
  --focus: var(--bl-dark-ring);
}
.save {
  min-block-size: var(--bl-control-lg);
  padding-inline: var(--bl-control-padding-x);
  border-radius: var(--bl-control-radius);
  background: var(--action);
  color: var(--on-action);
}
.save:focus-visible {
  outline: var(--bl-focus-width) solid var(--focus);
  outline-offset: var(--bl-focus-offset);
}
```

Use `lg` for primary actions and fields, `md` for regular actions and the compact steps in dense rows. At the default type size the five steps measure 32, 36, 40, 44 and 48px. Allow labels to wrap. Keep both dimensions of small targets at least `var(--bl-target-touch)` on coarse pointers and give icon buttons an accessible name.

Both sheets define only `--bl-*` properties. The palette includes both modes. The app decides when to switch and which tenant colours to override. The foundations respect reduced motion. In JavaScript, use `scales["--control-lg"]` from `@bitrate-labs/design-system/tokens` for the same value. Use CSS duration variables for animations so changes to motion preferences take effect.

### Touch targets in a row

When actions sit close together, an invisible hit area can cover the edge of a neighbouring button. Import `@bitrate-labs/design-system/touch.css` once if your app owns its styles. The full `theme.css` already includes it. Apply the attribute to a wrapping flex or grid row. This gives native links a box that can grow along with buttons.

```css
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--bl-control-gap, 0.5rem);
}
```

```html
<div data-bl-touch="size" class="actions">
  <a href="/drafts">Cancel</a>
  <button>Save</button>
</div>
```

- Use `size` for filters, form actions and dialog footers. Each direct button, link or input gets at least 44 × 44 CSS pixels. An InputGroup can carry the attribute itself or sit directly inside the row. The direct InputGroupInput and the InputGroupButton inside its addon get separate targets.
- Use `space` for a wrapping flex or grid of stock Buttons when the difference in visible sizes matters. The gap leaves room for each target to extend past the button. The smallest supported side is 1.5rem. Leave room around the row for those extensions (10px at the default text size). For clipped rows, smaller artwork or controls with their own `::after`, use `size`.

The layout uses `--bl-target-touch` and `--bl-control-gap` from the foundations. The rules apply when any pointer is coarse, including on touchscreen laptops. Mouse-only layouts keep their normal sizes and gaps. See **Components / Button / Sizes**, **Filter chip / Many chips** and **Input group / With buttons**.

### Shared controls

React 19 products can import individual controls. In a Tailwind v4 application, follow [the theme setup](#tokens) and include `@bitrate-labs/design-system/ui.css` so Tailwind scans the packaged controls.

```tsx
import { Button } from "@bitrate-labs/design-system/ui/button";
import { FilterChip, FilterChips } from "@bitrate-labs/design-system/ui/filter-chip";
```

Products with their own buttons can import `FilterChipGroup`, `useFilterChip` and `useClearFilters` from `@bitrate-labs/design-system/ui/filter-chip-group`. This entry only needs React. Use a child component for each button and spread the result of `useFilterChip(label, onRemove)` or `useClearFilters(onClear)` onto a `<button type="button">`. Keep the group mounted when the filters are empty. Its status message uses the `sr-only` utility. Pass `emptyFocusRef` pointing to a persistent heading or search form with `tabIndex={-1}` to receive focus after the last filter disappears.

For a server-rendered list that only needs the container, import `ItemGroup` from `@bitrate-labs/design-system/ui/item-group`. This entry uses React and `cn`. It avoids loading the interactive Item controls and Separator. The existing `ui/item` import and registry copy still include the full family.

Token consumers can omit all UI peers. If a peer is already present, its version must satisfy the package range. For the directory controls, use React and React DOM 19 with compatible versions of the following packages. These are the versions tested by the library.

```sh
npm install --save-exact @base-ui/react@1.9.0 class-variance-authority@0.7.1 cn@0.5.2 lucide-react@1.81.0
```

The Sonner control also needs `sonner` and `next-themes`. See the peer ranges in [package.json](package.json). Try [Directory discovery](https://bitrate-labs.github.io/basic-design-system/?path=/story/examples-directory-discovery--browse) to test search, bookmarking and keyboard return.

### Product-owned copies

Use the registry when the product needs to edit the source, or for the separate UI SDK, hook and utility items. Copied files stay under the product's control. Changing a lockfile leaves those files intact.

The repository is a [shadcn GitHub registry](https://ui.shadcn.com/docs/registry/github): `registry.json` at the root lists every item.

1. The product needs a `components.json`. If it has none, run `npx shadcn@latest init -b base -p nova`, which writes the `base-nova` style this registry uses (`-p base-nova` is rejected, and without `-p` init stops at a preset prompt). The components import each other through the `@/components/ui` alias and merge classes with the `cn` package (shadcn's), which the CLI installs; `utils` adds `@/lib/utils` re-exporting it. A public GitHub registry needs no `registries` entry.
2. Add a component at a pinned tag:

   ```sh
   npx shadcn@latest add BITRATE-Labs/basic-design-system/button#v0.3.0
   ```

   The address is `owner/repo/item`, and `#` takes a tag, branch or commit SHA. Without it the CLI uses the default branch.

3. The CLI resolves each dependency independently. Every internal reference in `registry.json` pins the same release tag. The version script updates those pins together.
4. To see whether a copied component has drifted from the tag, run `npx shadcn@latest add BITRATE-Labs/basic-design-system/button#v0.3.0 --diff`.

For an unreleased change, build the registry locally and install the resulting files.

```sh
npm run registry:build-local -- ../built ../my-product   # output dir, then the product's dir
cd ../my-product && npx shadcn@latest add ../built/combobox.json
```

The script rewrites the tag-pinned same-repo dependencies to the built files, as paths relative to the product's directory: the CLI cannot resolve a local dependency given as an absolute Windows path ("unknown scheme").

Items: `utils`, `button`, `input`, `label`, `separator`, `field`, `dialog`, `dropdown-menu`, `tabs`, `sliding-tabs`, `segmented-control`, `filter-chip`, `kbd`, `tooltip`, `popover`, `textarea`, `select`, `checkbox`, `switch`, `radio-group`, `input-group`, `combobox`, `alert`, `sonner` (toasts), `skeleton`, `spinner`, `empty`, `badge`, `progress`, `card`, `avatar`, `table`, `item`, `scroll-area`, `sheet`, `alert-dialog`, `direction`, `accordion`, `collapsible`, `slider`, `use-dirty-dismiss`.

UI SDK items: `sdk-agent`, `sdk-command`, `sdk-calendar`, `sdk-date-picker`, `sdk-otp-input`, `sdk-token-input` (see UI SDK below).

### UI SDK

[UI SDK](https://github.com/vercel-labs/ui) (`@ui-sdk/core` and `@ui-sdk/react`, Apache-2.0) supplies the components shadcn builds on third-party libraries or does not ship (command, calendar, date picker, OTP input, token input) and the agent bridge that lets an AI agent operate them. Everything else stays stock shadcn on Base UI.

It is allowed in products as a **beta, pinned exactly** to `0.1.0-beta.17`. Its patch releases change behaviour. UI SDK's README refers to Vercel's public beta terms; check them before shipping it in a commercial product.

Install:

1. Set `save-exact=true` in the product's `.npmrc`. The CLI installs `@ui-sdk/core@0.1.0-beta.17` and `@ui-sdk/react@0.1.0-beta.17` with the product's own save settings, and npm otherwise writes `^0.1.0-beta.17`, which admits later betas.
2. Add the items like any other, for example `npx shadcn@latest add BITRATE-Labs/basic-design-system/sdk-date-picker#v0.3.0`. Their files land in `ui-sdk/` under the `components` alias (`src/components/ui-sdk/` with this repository's `components.json`). The lint preset allows `@ui-sdk/*` imports only there.
3. Add `@layer ui-sdk;` as the first line of the global stylesheet, above `@import "tailwindcss"`.
4. Wrap the app root in `AgentProvider` (from `sdk-agent`) beside the isolated root and `TooltipProvider`:

   ```tsx
   <div className="isolate">
     <TooltipProvider>
       <AgentProvider>{children}</AgentProvider>
     </TooltipProvider>
   </div>
   ```

5. Check the pin in CI with `npx check-ui-sdk-pin`, shipped in this package. It fails unless `package.json` declares, and `node_modules` holds, both packages at exactly the version this release pins.

Known gaps, as measured in this repository: the bridge sees only UI SDK components; the `data-agent-*` marks do not reach portaled content unless placed on the portaled element; a refused confirm step can still switch tabs; `TokenInput` must not sit inside the shared Dialog; WebMCP is untested against a real browser implementation.

To bump it, bump both packages together: read the changelog, run `npm install --save-exact @ui-sdk/core@<version> @ui-sdk/react@<version>`, change every `@ui-sdk/*` pin in `registry.json` to the same version, then run `npm test` (fails if any pin differs), `npm run build-storybook`, `npm run test:agent` and `npm run test:stories`. A product bumps by taking the design system release that carries the new pin.

### Tokens

The [package import](#use-it-in-a-product) provides colours in JavaScript and CSS. A product that already has its own theme can import a single brand and keep its existing components.

`shadcn init` writes its own `:root`, `.dark`, `@custom-variant dark` and `@theme inline` blocks and a font import into the main CSS file. Delete them: they come later in the file than the imports and override the brand's colours, font and radius. The whole file should be:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@bitrate-labs/design-system/tokens.css"; /* scales + the basic brand */
@import "@bitrate-labs/design-system/brands/vrdex.css"; /* your brand */
@import "@bitrate-labs/design-system/theme.css"; /* Tailwind utilities, dark variant, component state styles */
@import "@bitrate-labs/design-system/ui.css"; /* only for packaged controls */

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}
```

The package ships no `@font-face` rules, so the product loads its brand's fonts itself, for example with a `@fontsource` package or the Google Fonts `css2` family spec given in the brand file's `$extensions`; otherwise the font stack falls back to system fonts. After deleting init's font import, `npm uninstall @fontsource-variable/geist` removes the font it installed.

Then set the brand on the root element: `<html data-brand="vrdex">`. Dark mode is the `dark` class on the same element. Products without Tailwind (Mantine, MUI) can import concrete hex and rgba values from `@bitrate-labs/design-system/brands/<name>` (plain JavaScript with type declarations).

`theme.css` also retimes the shared popups, dialogs, sheets and toasts with the motion tokens, collapsing them under `prefers-reduced-motion` or `data-motion="reduce"` on `<html>`, and adds the `motion-enter`, `motion-delay-1` to `-4` and `motion-arrival` classes. Storybook **Foundations / Motion** shows each animation.

### Layers

Tooltips, popovers, menus and dialogs portal to the end of `<body>`. Wrap the app in one element with the `isolate` class and, inside it, `TooltipProvider`; then popups always sit above the page, whatever z-index the page uses. Anything else portaled to `<body>` goes inside that element or stays below z-index 50. Mount the shared `Toaster` inside it too: it renders in place at a z-index far above 50. An open dialog or sheet covers toasts with its overlay, so show success toasts after it closes. Inside a top-layer element (a modal `<dialog>`, or an element with the `popover` attribute), pass it as the popup's `container` and give it `overflow-visible`. Tooltip text is visual only, so an icon-only trigger needs an `aria-label`. The rule and its checks are in Storybook under **Foundations / Layers**.

### Agents

An AI agent can operate ui-sdk components through ui-sdk's agent bridge. Add the `sdk-agent` item and wrap the app root in `AgentProvider`; steps on controls marked `data-agent-confirm` ask the person first. Only the UI SDK items are agent-drivable: the bridge does not see the stock Base UI components, so a page built from them shows the agent nothing. Marks do not cross portals, so a portaled element carries its own. Setup and known gaps are under UI SDK above; details in Storybook **Agents (UI SDK beta) / Agent bridge**.

### Lint preset

`@bitrate-labs/design-system/eslint` is a flat ESLint config that keeps product code on the shared components and role colours. It can be installed from a pinned Git tag before npm publishing; see [docs/lint-preset.md](docs/lint-preset.md).

## Work on this repository

Needs Node 24 and npm 11.

```sh
npm ci
npm run storybook        # builds tokens, opens http://localhost:6006
npm run build:package
npm run check:compat
npm run lint
npm run typecheck
npm test
npm run registry:check
npm run build-storybook
npm run test:stories     # every story renders, every brand, light and dark
npm run test:agent
```

`npm run test:stories` loads every non-Lab story from the built Storybook in every brand, light and dark, and fails on a render or console error, a failed play function, a missing brand or mode, an empty story or a brand font that did not load. It includes the interaction checks hidden from the sidebar (tagged `!dev` and `!autodocs`), since it reads every story from `index.json`. It runs on any platform and compares no images. Visual changes are reviewed by looking at the Storybook, not by CI.

Use the toolbar to switch brand and light or dark.

## Try variants

When you want to compare options for a component, an agent adds them as lab stories under `src/lab/`. You look at them in Storybook, say what to change, and pick one. The winner becomes the real component and the lab stories are deleted. Lab stories never enter the registry or the story render check. The full steps are in Storybook under **Lab / Trying variants**, and the rules are in `src/lab/README.md`.

## Adding a brand

Add `brands/<name>.tokens.json` and run `npm run build:tokens`. The build picks up every file in `brands/` and writes `dist/brands/<name>.css` (scoped to `[data-brand="<name>"]`, dark under `.dark`) and `dist/brands/<name>.js` with its `.d.ts`. Copy `brands/basic.tokens.json` for the shape: `color.light` and `color.dark` give a value for every role in `tokens/roles.tokens.json`, plus `font.sans`, `font.display`, `font.mono` and `radius`. A missing role fails the build. To load a font from Google Fonts in Storybook, give it `"$extensions": { "com.bitrate-labs.google-fonts": "<css2 family spec>" }`, for example `"Inter:wght@100..900"`; fonts without one use their fallback stack. An optional `surface` block turns on Perkcord's glass surfaces for the brand (see `brands/perkcord.tokens.json` and Storybook **Foundations / Surfaces**), and an optional `control` block sets the brand's control heights and padding (perkcord's is the example; `AGENTS.md`, Control size). `npm test` checks text pairs at 4.5:1 and input boundaries, focus rings and status lines at 3:1 on their tested surfaces. Adjust the role in the brand file if a pairing falls short.

## License

MIT
