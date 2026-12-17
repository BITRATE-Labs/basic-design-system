# AGENTS.md - BASIC Design System

Shared tokens, stock shadcn/ui components on Base UI, and one Storybook for every product brand.

## Hard rules

- **This repository is public.** Never write customer community names, member names, real people, internal hostnames, emails, tokens or secrets anywhere: code, stories, fixtures, comments, commit messages or PR text. Stories use invented, obviously synthetic content ("Sample Workspace", "name@example.com").
- **Stock shadcn first.** Install components with the shadcn CLI on the Base UI base. Keep them unmodified except where tokens require it. Never hand-write a primitive that shadcn ships. Do not add abstractions the repository does not need.
- **Check current docs before changing config.** shadcn CLI v4, Base UI, GitHub registries, Tailwind v4, Storybook 10 and Style Dictionary v5 are newer than most training data. Read ui.shadcn.com, base-ui.com, storybook.js.org and styledictionary.com first. If a doc disagrees with this file, follow the doc and say so in the PR.
- **Git releases.** After review, a clean consumer install and green CI on the exact commit, push its immutable `vX.Y.Z` tag without a separate approval prompt. Follow [versions and upgrades](docs/versioning.md). Publishing to npm remains a separate action and requires an explicit request.
- Use npm with exact versions (`.npmrc` sets `save-exact`). Keep one `package-lock.json`.
- On Windows, never redirect to `nul` in Git Bash; use `/dev/null`.

## Where things live

| Path                       | What                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| `tokens/`                  | Shared scales and role names (DTCG JSON); `tokens/css/`: theme CSS for the stock components    |
| `brands/`                  | One DTCG file per brand: every role in light and dark, fonts, radius                           |
| `scripts/build-tokens.mjs` | Style Dictionary build into `dist/` (shipped in Git tags)                                      |
| `theme/motion.css`         | Hand-written motion rules, appended to `dist/theme.css` by the token build                     |
| `scripts/surfaces.css`     | Glass surface rules, scoped to glass brands and written into `dist/theme.css`                  |
| `scripts/control-size.css` | Control size rules, scoped to brands with a `control` block and written into `dist/theme.css`  |
| `src/components/ui/`       | Stock shadcn as the CLI wrote it, except the changes listed below                              |
| `src/components/ui-sdk/`   | The UI SDK wrappers and the agent bridge (`sdk-*` registry items)                              |
| `src/lib/utils.ts`         | `cn`                                                                                           |
| `src/hooks/`               | Shared hooks: `use-dirty-dismiss` (see Additions beyond stock)                                 |
| `registry.json`            | shadcn registry: every installable item                                                        |
| `src/stories/`             | One stories file per component, plus `Examples/`                                               |
| `src/docs/`                | Storybook docs pages (Start here, Tokens, Layers, attached component pages, Trying variants)   |
| `src/lab/`                 | Throwaway option stories; see the lab convention below                                         |
| `eslint/`                  | The lint preset that products extend                                                           |
| `tests/`                   | Vitest checks: token build, every role in every brand, WCAG AA contrast, registry, lint preset |
| `tests/stories/`           | Playwright render check of every story in the built Storybook (no screenshots)                 |
| `docs/`                    | Repository docs, such as the lint preset                                                       |
| `.github/workflows/`       | CI, Pages deploy, PR reviewer caller                                                           |

Build the tagged package with `npm run build:package`. Commit the generated tokens and controls in `dist/` with their source changes. See [versions and upgrades](docs/versioning.md) for the compatibility check and the difference between imported and copied controls.

## Changes from stock

Every change to a file in `src/components/ui/` is listed here with its reason. Regenerating a file with `npx shadcn@<pinned version> add <name> --overwrite` must reproduce it apart from these.

- `tooltip`, `popover`, `dropdown-menu`, `select`, `combobox`: Content forwards `container` to the Base UI Portal (see Layers). Stock Select and Combobox forward none, so inside a native modal `<dialog>` their popups were hidden behind it.
- `item`: `item-group.tsx` holds the stock `ItemGroup` so server-rendered lists can import it without the Separator client component. `item.tsx` still exports it, and the registry installs both files together.
- `scroll-area`: the unused `import * as React from "react"` is removed, because `noUnusedLocals` fails the typecheck on it.
- `combobox`: the icon-only trigger, clear and chip-remove buttons get `aria-label`s ("Open popup", "Clear selection", "Remove", as in the Base UI combobox docs), because stock leaves them without an accessible name and the stock `ComboboxInput` gives a product no way to pass one. The trigger also gets `tabIndex={-1}`: Base UI marks its addon `aria-hidden` while the list is open, and the input already opens the list from the keyboard.
- `button`: writes `data-variant` and `data-size`, so theme CSS (`tokens/css/`) can tell ghost from outline and find icon sizes; the variant classes overlap and a consumer `className` can add `size-*` to any button.
- `alert`: writes `data-variant`, so theme CSS can draw the destructive callout from the status roles.
- `slider`: takes `getAriaLabel` and passes it to each `Slider.Thumb` (Base UI's documented way to name range thumbs). Stock renders the thumbs itself and gives them no route for a name, so both thumbs of a range took the slider's one label ("Price" twice).

`components.json` sets `rsc: true`, so the CLI keeps stock's `"use client"` lines; with `rsc: false` it strips them, and a Next App Router product then fails to build on the Toaster (`useTheme` on the server). Every file that uses hooks or client-only parts starts with the directive, as stock does.

The CLI writes `font-heading` on the dialog, sheet, card, alert-dialog and empty titles only when `src/index.css` itself contains `--font-heading:`. It does not, so titles use `font-sans`; adding that variable there changes all five at once.

## Look

The shared look is stock shadcn structure with a few system-wide decisions on top, all shipped in `dist/theme.css` (or the token CSS) and aimed at the stock components' `data-slot` attributes:

| Decision                                                                                                   | Where it lives                                                                                 |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Motion tokens (durations, standard and emphasised easing, rise, delay step, reduced-motion collapse)       | `tokens/scales.tokens.json`, `theme/motion.css`; see Motion                                    |
| Solid 2px focus outline in `--ring`, offset out on controls and inset inside menus, lists and scroll areas | `tokens/css/colour-focus-touch.css`; see Theme CSS                                             |
| Status roles: `-soft`, `-soft-foreground` and `-line` for success, warning, info and destructive           | `tokens/roles.tokens.json`, every `brands/*.tokens.json`, `tokens/css/`                        |
| Hover and active wash: 5% of the brand's primary with normal text colour (10% in glass menus)              | `--accent` in every brand file, `tokens/css/colour-focus-touch.css`                            |
| 44px touch targets on coarse pointers                                                                      | `tokens/css/colour-focus-touch.css`                                                            |
| Per-brand surface style: flat (stock) by default, lit-edge glass for perkcord                              | the `surface` block in `brands/perkcord.tokens.json`, `scripts/surfaces.css`; Surfaces         |
| Per-brand control size: stock (32px default) by default, Perkcord's 44px for perkcord                      | the `control` block in `brands/perkcord.tokens.json`, `scripts/control-size.css`; Control size |
| Selection: the weighted segmented control and the sliding tabs                                             | `src/components/ui/segmented-control.tsx`, `src/components/ui/sliding-tabs.tsx`                |
| Lists: drasil's one-surface ruled list on the stock Item; tables stay stock                                | `tokens/css/ruled-list.css`; see Ruled list                                                    |

Cascade order in `dist/theme.css`: motion (base and utilities layers, toasts unlayered), then glass surfaces (`@layer surfaces`, after Tailwind's), then control size (`@layer controls`), then `tokens/css/` unlayered. So the focus outline and the destructive soft wash beat a glass rule where both apply, and glass beats stock utilities.

## Theme CSS

`tokens/css/*.css` is appended to `dist/theme.css` by the token build and styles the stock components through their `data-slot` (and the Button's `data-variant`/`data-size`) attributes. It is unlayered so it beats stock utilities without `!important`. `colour-focus-touch.css` holds:

- Status: success, warning, info and destructive each have `-soft`, `-soft-foreground` and `-line` roles (derived per brand: text 4.5:1 on its wash, line 3:1 on background and card; `tests/tokens.test.ts` checks both). The destructive Button (also `buttonVariants({ variant: "destructive" })` used as a className, matched by its `bg-destructive/10` class since it writes no `data-variant`), Badge and menu item and the destructive Alert read them. Stock Alert has no success, warning or info variant, so those are `<Alert data-tone="success">` (also `warning`, `info`, `destructive`); the title names the status, because forced colours draw every line alike.
- Hover wash: `--accent` is 5% of primary over the popover, with `--accent-foreground` the normal text colour; ghost buttons and table rows hover on the same 5% as a translucent wash. Outline buttons keep their stock hover. Glass brands highlight menu items at Perkcord's 10% (`scripts/surfaces.css`).
- Primary tone: `data-tone="primary"` on an outline Button (or on a link or trigger styled with `buttonVariants({ variant: "outline" })`) draws a page's second action in the brand colour beside its one filled primary, as Perkcord's toolbar Post item (border `--primary`, text and icon `--primary-text`). Hover and an open menu are Perkcord's: 10% primary over the resting fill (12% under more contrast), a 1px transform lift (none under reduced motion) and Perkcord's `shadow-sm`, and pressed is 95% brightness. Stock has no such variant, and a product className would restate the dark fill and hover utilities, and `text-primary` misses 4.5:1 in three brands, so it is theme CSS on a documented attribute, like `<Alert data-tone>`, and `button.tsx` stays stock. `--primary-text` is a derived role in every brand file: the brand primary where it reaches 4.5:1 on the button's fill and its hover fills on background and card, else the smallest step toward `--foreground` that does (chronote, loominist light, vrdex light); `tests/tokens.test.ts` checks the text at 4.5:1 and the border at 3:1. Use it for one action per region; it is not a second filled primary.
- Focus: a solid 2px outline in `--ring` on `:focus-visible`, 3px out on form controls (the UI SDK date picker field, OTP slot and token editor too, accordion and collapsible triggers, and the slider thumb around its focused input) and focusable tab panels, 5px out on buttons and links, 1px out on calendar days (a selected day is filled with the ring's hue), 2px inside within menus, lists, tabs, scroll areas and the sliding nav. A menu, select or combobox list that holds focus itself is never outlined (Perkcord outlines items only). `--ring` reaches 3:1 on every surface it can sit on in each brand (tested).
- Slider track: `--muted-foreground` instead of stock's `--muted`, 3:1 on background, card and muted in every brand (tested); the range stays `--primary`. Value labels under the thumbs are a composition, not a part: Storybook **Components / Slider**.
- Touch: on `pointer: coarse`, buttons, badge links, select triggers, tabs and switches get an invisible 44px hit area (checkboxes and radios 44px wide only, since they stack about 31px apart; the small segmented control 44px tall only). Rows that would be clipped or overlap grow instead, which changes their layout: menu, select and combobox rows, and sliding tabs triggers (their list scrolls sideways and clips a hit area). The slider thumb's hit area grows to 44px square and accordion triggers grow to 44px tall. Known exceptions: text inputs stay 32px tall (a replaced element takes no hit-area pseudo-element; WCAG 2.5.8 asks 24px; a brand with a control size draws them at its own height, 44px in perkcord), and buttons closer than 44px apart can share the overlap. For adjacent actions, use `data-bl-touch="size"` on their row. Where visible sizes must differ, `data-bl-touch="space"` reserves space in a wrapping row of stock Buttons. Both options cover hybrid touchscreens too. See `tokens/css/touch.css` and the README section on touch targets.
- Each part has its forced-colours, `prefers-contrast: more`, reduced-motion and reduced-transparency path in the same file.

## Ruled list

`<ItemGroup data-variant="ruled">` on the stock `item` (unedited) is drasil's one-surface list: one bordered surface on `--card` with `--border` rules between rows and no box per row (drasil's rule: count visible layers before adding one). `tokens/css/ruled-list.css` styles it through `data-slot`. Rows keep drasil's 18px by 20px padding (18px below 760px) and 14px gap, and below 40rem a row's actions drop under its text, plus a 4px rail drawn as an inset shadow inside padding that already allows for it, so selecting shifts nothing. Selected (`aria-current` on the row or on its link or button, or `aria-selected="true"`) adds the rail in `--primary` and 7% `--foreground`, a step of ink above the hover wash; checked (a stock Checkbox with `data-checked` inside) is a separate 10% primary wash (14% dark); both is drasil's gradient of the two. Hover and `:focus-within` use the system's 5% brand-tint wash. The washes are translucent, so they read over glass; reduced transparency mixes them over `--card`. On a washed row the muted description moves toward `--foreground` (20% light, 50% dark), which keeps 4.5:1 in every brand (chronote's product muted text needs the most; `tests/tokens.test.ts`). Inside a Card the list goes flush (the card is the surface); standalone in a glass brand it takes the panel glass (`scripts/surfaces.css`). A focusable Item gets the solid outline, inset in a ruled list. Tables stay exactly stock. When to use which: Storybook **Components / Item**.

## Motion

Perkcord's motion tokens are the system's motion for every brand: `--duration-fast` 160ms, `--duration-base` 240ms, `--duration-slow` 420ms, `--ease-standard`, `--ease-emphasized`, `--motion-rise-distance` 18px and `--motion-delay-step` 70ms, in `tokens/scales.tokens.json` beside the sliding indicator's `--duration-indicator` and `--ease-indicator`. `prefers-reduced-motion: reduce` and `data-motion="reduce"` (an in-app setting; put it on `<html>`, since popups portal to `<body>`) collapse every duration to 1ms and the rise and step to 0. `theme/motion.css` points the stock components at them through their `data-slot` attributes, with no change to `src/components/ui`: menu, popover, select, combobox and tooltip fast and standard; accordion panels (and a collapsible panel given `animate-collapsible-down`/`-up`) base and standard; dialog and alert dialog base and emphasised in, fast and standard out; sheet slow and emphasised in, base and standard out; toast slow and emphasised in, fast out. To retime one popup use `animation-duration-*` and `ease-*` (`duration-*` no longer changes its animation); one sheet needs `!duration-*`. It also ships the `.motion-enter`, `.motion-enter-soft` and `.motion-delay-1` to `-4` section entrance (first paint of key sections only) and the `.motion-arrival` deep-link highlight. Storybook **Foundations / Motion** plays each one beside stock's timing, one column at a time or both (its interaction check is the separate **Motion click check** story, so nothing opens by itself on the page).

## Layers

Shared popups portal to the end of `<body>` at `z-50`. Products wrap the app root in an element with `isolate` and in `TooltipProvider`; z-index inside that root never covers a popup. Anything else portaled to `<body>` (third-party widgets) goes inside the root or stays below z-index 50; the shared `Toaster` renders in place at z-index 999999999, so it is mounted inside the root. An open modal's overlay covers toasts, so products show success toasts after the modal closes. Inside a top-layer element (a modal `<dialog>`, or an element shown with the `popover` attribute), popups take `container` pointing at it, and it gets `overflow-visible`. `tooltip`, `popover`, `dropdown-menu`, `select` and `combobox` forward `container` for this (see Changes from stock). Use the shared Tooltip for hover hints, never the native `title` attribute. Tooltip text is visual only: Base UI gives the popup no role and the trigger no `aria-describedby`, so an icon-only trigger needs an `aria-label`, usually the tooltip text (the lint preset reports a `TooltipTrigger` rendering an icon-size `Button` without one). The `Layering` stories prove each case with a hit test; keep them passing when changing a popup. Details: Storybook **Foundations / Layers**.

## Surfaces

A brand file's optional `surface` block picks the brand's surface style: flat (default, stock) or glass (Perkcord's lit-edge glass; the perkcord brand). `scripts/build-tokens.mjs` writes its values as `--surface-*` properties into the brand CSS and copies `scripts/surfaces.css` into `dist/theme.css`, scoped to the glass brands, in a `surfaces` cascade layer after Tailwind's. The rules target the stock `data-slot` attributes, so no file in `src/components/ui/` changes. Opt-ins: `data-surface-backdrop` (page backdrop, on `<body>` or the app root), `data-fill="uniform"` (Card, long lists), `data-transparency="reduce"` (forces the opaque fallback). Keep the reduced-transparency, more-contrast and forced-colours fallbacks when changing it, and re-measure text contrast over the backdrop. Details: Storybook **Foundations / Surfaces**.

## Control size

A brand file's optional `control` block sets the brand's control heights and padding: no block keeps stock sizes exactly (button xs to lg 24, 28, 32 and 36px, fields 32px); perkcord sets Perkcord's 44px default (`min-h-11` in the product), 16px button and 12px field padding, and 32, 36 and 48px for xs, sm and lg, so the scale keeps stock's order. `scripts/build-tokens.mjs` writes the keys as `--control-*` properties into the brand CSS and copies `scripts/control-size.css` into `dist/theme.css` scoped to those brands, in a `controls` cascade layer after Tailwind's. The rules target the stock `data-slot` attributes and size classes (Button and `buttonVariants` on a link or trigger, the icon sizes, Input, Textarea padding, Select trigger, InputGroup, Combobox chips, the UI SDK date picker field, OTP slots and token editor, the small segmented control), so no file in `src/components/ui/` changes. Each rule also names the stock class it replaces (`h-8`, `size-8`, `px-2.5`): `cn` drops that class when a product passes its own `h-*`, `size-*` or `px-*`, so the product's value wins. The Select trigger's height is a `data-[size]` variant `cn` keeps, so a different one there needs `!h-*`. A search box inside a Combobox popup keeps the stock height, like the popup's rows. Icons in xs and sm buttons keep 16px, as Perkcord's do. The coarse-pointer 44px hit area still applies to the smaller sizes. Storybook **Components / Button**, Sizes, in each brand.

## Agents

- The ui-sdk agent bridge lives in `src/components/ui-sdk/agent.tsx` (registry item `sdk-agent`). Products wrap the app root in `AgentProvider`, beside the isolated root and `TooltipProvider`; Storybook wraps every story in it and puts the bridge on `window.agent`. Details: Storybook **Agents (UI SDK beta) / Agent bridge**.
- The bridge sees ui-sdk components only. "Agent-drivable" means the UI SDK items and nothing else: every stock Base UI component in `src/components/ui` (button, input, select, combobox, checkbox, dialog, sheet, tabs, tooltip, popover, sliding-tabs and the rest) is invisible to it, and a page built from them shows the agent nothing (`snapshot()` returns `[]`; the first agent test checks this). The agent-drivable controls a product can install are the `sdk-*` items (`sdk-command`, `sdk-calendar`, `sdk-date-picker`, `sdk-otp-input`, `sdk-token-input`; `sdk-agent` is the bridge). The registry ships no UI SDK button, input, field, dialog or tabs, and the lint preset reports raw `@ui-sdk/*` imports outside `components/ui-sdk/`. A surface that needs an agent-pressable button or text field needs a new `sdk-*` wrapper under `components/ui-sdk/` (see Proposing a new shared component), not a raw import. The Agents stories use raw UI SDK parts on purpose; they are not a product pattern.
- The marks follow the DOM, not the React tree. Content portaled out of a marked element (the shared Popover, Dialog, DropdownMenu and Tooltip contents, any `createPortal`) is not covered: a hidden value is listed and writable, and a confirm-gated control runs without asking. Put the mark on the portaled element itself (`<PopoverContent data-agent-hidden>`). The `Agents / Portaled marks` story and its agent test show this; another agent test pins the ui-sdk behaviour.
- AgentProvider shows and announces (polite live region, `data-slot="agent-notice"`) each state change an agent makes. A press that changes no component state (a Save button) is not announced; the app's own result is.
- A step whose target sits in a closed tab opens that tab before the confirm prompt, and a refused step leaves it open. A step that cannot find its target opens other tabs looking for it. Do not treat a tab change with `source: "agent"` as intent (URL sync, analytics).
- Style ui-sdk selection with `aria-selected:` or `data-[selected]:`, not `data-selected:`: `shadcn/tailwind.css` redefines `data-selected:` as `[data-selected="true"]`, and ui-sdk writes `data-selected=""`, so the class never applies.
- Mark controls with `data-agent-confirm`, `data-agent-secret` and `data-agent-hidden` only. Never write an `allow` that returns `true` for a step with `confirm`.
- `@ui-sdk/core` and `@ui-sdk/react` stay on the same exact version in `package.json` and every UI SDK item in `registry.json` (a test checks). Read the changelog on every bump: behaviour changes ship in patch releases.
- WebMCP (`webmcp` on `AgentProvider`) is untested against a real browser implementation: the test browser has no `document.modelContext`.
- The official ui-sdk skill is vendored in `.agents/skills/ui-sdk` (see its `SOURCE.md`). It applies to ui-sdk code only. Where it says to prefer ui-sdk parts everywhere, this file wins: stock shadcn first, and the UI SDK parts a product uses are the `sdk-*` items.
- `npm run test:agent` drives the `Agents` stories through the bridge in the built Storybook (any platform; CI runs it).

## Which library each component comes from

| Primitive library                 | Components                                                                                                                                                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base UI (`@base-ui/react`), stock | `button`, `input`, `separator`, `dialog`, `dropdown-menu`, `tabs`, `tooltip`, `popover`, `direction`, `select`, `checkbox`, `switch`, `radio-group`, `combobox`, `badge`, `progress`, `avatar`, `scroll-area`, `sheet`, `alert-dialog`, `accordion`, `collapsible`, `slider` |
| Base UI, composed (not stock)     | `sliding-tabs`, `segmented-control`, `filter-chip` (see Additions beyond stock)                                                                                                                                                                                              |
| Base UI, stock (render prop only) | `item` (see Ruled list)                                                                                                                                                                                                                                                      |
| None (stock shadcn, plain HTML)   | `label`, `field`, `kbd`, `textarea`, `input-group`, `alert`, `skeleton`, `spinner`, `empty`, `card`, `table`                                                                                                                                                                 |
| sonner, stock shadcn              | `sonner`                                                                                                                                                                                                                                                                     |
| UI SDK (`@ui-sdk/react`)          | `sdk-command`, `sdk-calendar`, `sdk-date-picker`, `sdk-otp-input`, `sdk-token-input`, `sdk-agent` (`src/components/ui-sdk`)                                                                                                                                                  |
| Lab only, never in the registry   | `src/lab/ui-sdk`: UI SDK trial ports of Tabs and Dialog                                                                                                                                                                                                                      |

## UI SDK components (beta)

- UI SDK is allowed in products as a pinned beta (owner decision, 2026-11-27). UI SDK's README refers to Vercel's public beta terms; check them before shipping it in a commercial product.
- `src/components/ui-sdk/` holds `command`, `calendar`, `date-picker`, `otp-input` and `token-input` (which also exports the Trigger Menu parts for its `@` and `#` suggestions), wrapping UI SDK's starter components (`@ui-sdk/react` and `@ui-sdk/core`, Apache-2.0), and `agent`. Their registry items are `sdk-command`, `sdk-calendar`, `sdk-date-picker`, `sdk-otp-input`, `sdk-token-input` and `sdk-agent`: the `sdk-` prefix keeps them from colliding with a stock shadcn item added later, and each file installs to `@components/ui-sdk/`, so it never overwrites a stock file in `components/ui`. A new UI SDK item follows the same scheme; `tests/registry.test.ts` checks it. Everything in `src/components/ui/` is stock shadcn on Base UI.
- The lint preset allows `@ui-sdk/*` imports only in `components/ui-sdk/`, so product code uses the shared wrappers. The repo's own `eslint.config.js` exempts the lab trials, the Agents stories and the agent tests, which use raw parts on purpose.
- UI SDK is a **beta dependency, pinned exactly** to `0.1.0-beta.17` in `package.json` and in each UI SDK item's `dependencies`; `tests/registry.test.ts` fails if they drift or if core and react differ. Its patch releases change behaviour, so upgrade on purpose: bump both packages and every registry pin together, read the changelog, and re-run `npm test`, `npm run test:agent` and `npm run test:stories`. The pin does not carry into a product on its own: the shadcn CLI installs dependencies with the product's save settings, npm writes `^0.1.0-beta.17` unless the product sets `save-exact=true`, and `@ui-sdk/react` declares `@ui-sdk/core` as a `^` peer. Products set `save-exact=true` and run `npx check-ui-sdk-pin` (`scripts/check-ui-sdk-pin.mjs`, shipped in the package) in CI; it fails unless both packages are declared and installed at this release's pin.
- Why these come from UI SDK: shadcn's command, calendar and input-otp sit on third-party libraries (cmdk, react-day-picker with date-fns, input-otp), shadcn has no date picker field or token input, and UI SDK parts are visible to its agent bridge. Stock shadcn first still holds for everything else. This is an exception to "never hand-write a primitive that shadcn ships" for command, calendar and input-otp. The export names differ from shadcn's (`OTPInput`/`OTPInputSlot`, not `InputOTP`/`InputOTPSlot`; `CommandGroupLabel`, not a `heading` on `CommandGroup`).
- Style them by copying the class patterns of the matching stock file (radius, border, ring, spacing, role tokens). UI SDK sets each part's `data-slot` itself and replaces one you pass, so do not pass it. Animate exits on `data-ending-style`, not `data-closed:animate-out`. shadcn's `tailwind.css` redefines `data-selected:` to match only `data-selected="true"`, and UI SDK writes it empty, so use `data-[selected]:`. Wrap `buttonVariants(...)` in `cn` when you use it on a UI SDK part, or `border-transparent` beats the variant's border. Wrapper `className` takes a string, not UI SDK's state function.
- UI SDK closes its popup on Escape but lets the key bubble, and the shared Base UI Dialog closes on any Escape that reaches it. So `DatePickerContent` and `CommandDialog`'s content stop the Escape they used, and one press closes only the popup; any new UI SDK popup wrapper whose content holds focus does the same, and the `Layering / Dialog * Escape` stories check it. **Known gap:** `TokenInput`'s trigger menu keeps focus in the editor and closes from a document listener that runs after Base UI's Dialog has closed, so one Escape closes both and no wrapper can stop it without also stopping UI SDK. Do not put `TokenInput` inside the shared Dialog; `Layering / Dialog Token Input Escape Known Gap` pins the behaviour.
- UI SDK popups use the browser top layer, need no z-index, and keep the browser's popover border, padding and background unless the class sets them (date picker and trigger menu content do). `src/index.css` declares `@layer ui-sdk;` before Tailwind; products must do the same in their global stylesheet.
- Known gaps, as measured in this repository: the bridge sees only UI SDK components; the `data-agent-*` marks do not reach portaled content unless placed on the portaled element; a refused confirm step can still switch tabs; `TokenInput` must not sit inside the shared Dialog; WebMCP is untested against a real browser implementation.

## Additions beyond stock

- `sliding-tabs.tsx` is not a shadcn component. It composes the stock `tabs.tsx` (which stays unchanged) with Base UI's `Tabs.Indicator`, and adds `SlidingNav` for link navigation, because shadcn ships no sliding selection. Its motion comes from the `--duration-indicator` and `--ease-indicator` tokens. As in Perkcord's original, labels stay medium weight in every state, the selected label is `--primary`, and the bar has 2px corners. The underline also marks the selection when colour alone is hard to see. Details: Storybook **Components / Sliding tabs**.
- `segmented-control.tsx` is not a shadcn component. It is Perkcord's weighted segmented control: a single choice drawn as one track, with a thumb (`--primary` at 15%, ringed at 30%) that slides behind the checked option on the sliding indicator's `--duration-indicator` and `--ease-indicator` tokens (Perkcord used 200ms ease-out), and option widths shared by weight. It composes the stock `radio-group.tsx` (unchanged): each segment is a `RadioGroupItem` stretched invisibly over its label, so radio semantics, arrow keys and form submission are the stock RadioGroup's, and the thumb's place comes from the option weights with no measuring. In forced colours the thumb is a CanvasText border, so the Highlight focus outline still shows on the checked option. shadcn ships no segmented control (ToggleGroup has no thumb and equal widths). Stories: **Components / Segmented control**.

- `filter-chip.tsx` is not a shadcn component. It is Perkcord's applied-filter row: `FilterChips` (a group named "Applied filters" with a polite status region), `FilterChip` and `FilterChipsClear` (the Clear all link button). Each chip is a stock secondary sm `Button` (unchanged) on the combobox chip's tokens (`--muted` fill, medium weight, the close icon), so it takes the brand's control size (36px in perkcord, Perkcord's `min-h-9`), the coarse-pointer 44px hit area and the solid focus outline with no new CSS. The whole chip is the remove button, named "Remove filter: <label>", as in Perkcord; Backspace and Delete remove it too. After a removal focus moves to the next chip, else the previous, else the caller's `emptyFocusRef`, else Clear all, and the status says "<label> filter removed". The stock combobox chip only works inside a Combobox root, and a Badge plus Button composition would leave every product to rewrite the focus and announcement. Perkcord's pill below 1024px and underlined text above it become one compact chip at every width, at the system's control radius. Stories: **Components / Filter chip**.

- `src/hooks/use-dirty-dismiss.tsx` (registry item `use-dirty-dismiss`) is Perkcord's refuse-to-dismiss nudge as a hook for the stock Dialog and Sheet, which stay unchanged. While `dirty`, it cancels Base UI's `escape-key` and `outside-press` reasons in `onOpenChange`, shakes the popup with the Web Animations API (Perkcord's 0, -6, 6, -4, 4, 0px, 320ms, ease-out as `--ease-indicator`), focuses the action row's first button and updates a polite status the caller renders inside the popup. Under reduced motion the action row shows the focus outline for 900ms instead (`theme/motion.css`). Every other close reason closes, and there is no discard confirmation, as in Perkcord. `nudge` also serves a native `<dialog>`'s `cancel` event. Stories: **Components / Unsaved changes**; real-keyboard focus check: `tests/agent/dirty-dismiss.agent.ts` (in the `agent` Playwright project, though it does not use the bridge). Details: Storybook **Components / Unsaved changes**.

## Product examples

- Before naming a product in a preview, inspect the current component and render the screen it belongs to. Keep a private reference with the revision, sample state, viewport and theme. A brand switch on a generic example demonstrates a theme only.
- Compare the reference and proposed change side by side on phone and desktop. Check real content shapes, missing data, controls, navigation and keyboard or touch behavior. Call out intentional redesigns. When a product screen is unavailable, label the study as a concept and leave product fidelity unverified.
- Treat the current screen as evidence. Decide what to keep and what to redesign for the task. Keep a familiar layout when it helps people compare, recognise or act on the content. Use the shared defaults where people expect the same behaviour, even if that means changing the product layout. Explain the benefit and the tradeoff in the comparison.
- For example, give a single destination the whole row. When a result has several actions, give each a separate named target and visible keyboard focus. Leave static text plain. Test long labels and 200% text on a narrow phone. Change the layout before shrinking a touch target or hiding essential information.
- Adopt changed behaviour deliberately in each product. Keep compatible package updates safe for existing consumers under the [versioning rules](docs/versioning.md). Use synthetic content in public stories and keep product captures out of the repository.

## Stories

- A story in the sidebar is for reading: it shows a state with no interaction on load. Popups (dialog, sheet, menu, select, popover, tooltip, combobox, date picker, command palette, toast) render closed, and the reader opens them. Two to five per component; the first export is the main story.
- A story that asserts behaviour (keyboard, hit tests, every `Layering` story, Escape, forced fallbacks, narrow overflow) carries `tags: ["!dev", "!autodocs"]` (Storybook's documented way to keep a story out of the sidebar and docs). It stays in `index.json`, so `npm run test:stories` still runs it in every brand and mode. Write tags as a literal array: the indexer reads them statically.
- `.storybook/preview.tsx` gives every component an autodocs page: main story, variants, props table. A component with an MDX page attaches it with `<Meta of={...} />` and keeps that order.
- Sidebar order: Start here, Foundations (Tokens, Surfaces, Motion, Layers), Components (alphabetical), Examples, Agents (UI SDK beta), Lab. Titles are sentence case (`Components/Date picker`).
- Foundations / Motion is the only page that animates on demand without opening a popup.

## Lab convention

- Options for the owner to compare go in `src/lab/<topic>/`, with titles starting `Lab/`. Storybook sorts them last.
- One story per option, plus one story showing them side by side.
- Lab files are never listed in `registry.json` (a test enforces this), never imported from outside `src/lab/`, and left out of the story render check.
- When the owner picks an option, move it into the real component and delete the lab folder in the same PR.

## Proposing a new shared component

1. Check that shadcn does not already ship it, and that it is needed in two repos or three places in one.
2. Open a PR that adds it with the shadcn CLI where possible, lists it in `registry.json`, and adds a stories file covering its real states.
3. The owner approves every addition and every visual change in Storybook before merge.

## Workflow

- This is a non-live repository. Work on a branch and open a PR. CI must pass before merge.
- Before committing, run `npm run lint`, `npm run typecheck`, `npm test`, `npm run registry:check` and `npm run build-storybook`; after a story or component change also `npm run test:stories` (any platform). It checks that every story renders without errors in every brand and mode; it compares no images, so visual changes are reviewed by looking at the Storybook.
- Commit messages and PR text follow the public-repo rule above.

## Working mode

Work is committed and pushed straight to `main`; CI runs on every push. There are no pull requests unless the owner asks for one. Because nothing else reviews a push, run the full check suite first and have a second agent review anything non-trivial.

The published Storybook is https://bitrate-labs.github.io/basic-design-system/.

## Code quality ratchet

[The quality check](.github/workflows/code-quality.yml) covers authored JavaScript and TypeScript,
including tests. Direct pushes to main compare against the previous main commit. PRs compare
against the merge base. Before a direct push, run the pinned CLI with `check --base origin/main`
after fetching the current branch. [Repository policy](quality-ratchet.json) sets the file
limit at 1,000 lines, both complexity limits at 15 and duplication at 8 lines and 50 tokens.

Follow the [refactor guide](https://github.com/BASIC-BIT/quality-ratchet/blob/394db0993b260c864603507c87fad991512d2d63/.agents/skills/quality-refactor/SKILL.md)
when a check flags a change. For a file at 1,000 lines or more, split by responsibility and
keep each resulting file below 800 lines. Preserve case names and assertions when sharing
fixtures. Use the [pinned CLI](https://github.com/BASIC-BIT/quality-ratchet/blob/394db0993b260c864603507c87fad991512d2d63/docs/local-use.md)
to run `report-refactors` on committed code or `check` on a local change.
