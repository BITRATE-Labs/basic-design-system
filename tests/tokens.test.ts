import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import Color from "colorjs.io";
import { describe, expect, it } from "vitest";

import { scales } from "../dist/tokens";

const requireFromPackage = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const roles = JSON.parse(readFileSync(path.join(root, "tokens/roles.tokens.json"), "utf8"));
const colorRoles = Object.keys(roles.color).filter((k) => !k.startsWith("$"));
const sharedVars = ["--font-sans", "--font-display", "--font-mono", "--radius"];
const brandNames = readdirSync(path.join(root, "brands"))
  .filter((f) => f.endsWith(".tokens.json"))
  .map((f) => f.replace(".tokens.json", ""));

// Map of selector -> { "--var": "value" } for a generated CSS file.
function parseBlocks(css: string): Map<string, Record<string, string>> {
  const blocks = new Map<string, Record<string, string>>();
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const vars = Object.fromEntries(
      [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()]),
    );
    blocks.set(
      selector
        .replace(/\/\*.*?\*\//gs, "")
        .replace(/\s+/g, " ")
        .trim(),
      vars,
    );
  }
  return blocks;
}

describe.each(brandNames)("brand %s", (brand) => {
  it("defines every role in light and dark mode", () => {
    const blocks = parseBlocks(readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8"));
    const light = blocks.get(`[data-brand="${brand}"]`);
    const dark = blocks.get(`[data-brand="${brand}"].dark, .dark [data-brand="${brand}"]`);
    expect(light, "light block").toBeDefined();
    expect(dark, "dark block").toBeDefined();
    for (const role of colorRoles) {
      expect(light?.[`--${role}`], `light --${role}`).toBeTruthy();
      expect(dark?.[`--${role}`], `dark --${role}`).toBeTruthy();
    }
    for (const v of sharedVars) expect(light?.[v], v).toBeTruthy();
  });
});

// WCAG AA contrast (4.5:1) for every role/-foreground pair, plus the role-as-text
// pairs listed in contrastPairs.

function contrastPairs(vars: Record<string, string>): [string, string][] {
  const pairs = Object.keys(vars)
    .filter((k) => k.endsWith("-foreground"))
    .map((fg): [string, string] => [
      fg === "--foreground" ? "--background" : fg.replace(/-foreground$/, ""),
      fg,
    ]);
  // Roles the stock components also render as text: muted text on cards, error
  // text (FieldError, destructive Button) and the link Button on the page.
  return [
    ...pairs,
    ["--background", "--muted-foreground"],
    ["--card", "--muted-foreground"],
    ["--background", "--destructive"],
    ["--card", "--destructive"],
    ["--background", "--primary"],
    ["--card", "--primary"],
  ];
}

// Browsers clip out-of-gamut colours (the basic brand's OKLCH red) to sRGB before painting.
const painted = (value: string) => new Color(value).to("srgb").toGamut({ method: "clip" });

describe.each(brandNames)("brand %s contrast", (brand) => {
  it.each(["light", "dark"])("%s mode meets WCAG AA", (mode) => {
    const blocks = parseBlocks(readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8"));
    const selector =
      mode === "light"
        ? `[data-brand="${brand}"]`
        : `[data-brand="${brand}"].dark, .dark [data-brand="${brand}"]`;
    const vars = blocks.get(selector) ?? {};
    const checks = contrastPairs(vars).map(([bg, fg]) => ({
      key: `${brand}:${mode}:${bg.slice(2)}/${fg.slice(2)}`,
      bg: painted(vars[bg]),
      fg: painted(vars[fg]),
    }));
    const failures: string[] = [];
    for (const { key, bg, fg } of checks) {
      const ratio = bg.contrast(fg, "WCAG21");
      if (ratio < 4.5) failures.push(`${key} ${ratio.toFixed(2)}:1`);
    }
    expect(failures).toEqual([]);
  });
});

// Non-text contrast (WCAG 1.4.11, 3:1) for the colours theme CSS draws as indicators:
// the focus outline on every surface it can sit on (a menu item's highlight is --accent,
// a tabs list is --muted), input and status lines on the page and cards, and the slider track.
// Composite translucent values over the surface below.
describe.each(brandNames)("brand %s indicators", (brand) => {
  it.each(["light", "dark"])("%s mode reaches 3:1", (mode) => {
    const blocks = parseBlocks(readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8"));
    const selector =
      mode === "light"
        ? `[data-brand="${brand}"]`
        : `[data-brand="${brand}"].dark, .dark [data-brand="${brand}"]`;
    const vars = blocks.get(selector) ?? {};
    const over = (fg: Color, bg: Color) => {
      const opaque = fg.clone();
      opaque.alpha = 1;
      return bg.mix(opaque, fg.alpha, { space: "srgb" });
    };
    const failures: string[] = [];
    const check = (key: string, fg: Color, bg: Color) => {
      const ratio = over(fg, bg).contrast(bg, "WCAG21");
      if (ratio < 3) failures.push(`${brand}:${mode}:${key} ${ratio.toFixed(2)}:1`);
    };
    for (const surface of ["background", "card", "popover", "muted", "accent"])
      check(`${surface}/ring`, painted(vars["--ring"]), painted(vars[`--${surface}`]));
    for (const surface of ["background", "card"])
      check(`${surface}/input`, painted(vars["--input"]), painted(vars[`--${surface}`]));
    // The slider track (tokens/css) on the surfaces a slider sits on.
    for (const surface of ["background", "card", "muted"])
      check(
        `${surface}/slider-track`,
        painted(vars["--muted-foreground"]),
        painted(vars[`--${surface}`]),
      );
    for (const status of ["success", "warning", "info", "destructive"])
      for (const surface of ["background", "card"])
        check(
          `${surface}/${status}-line`,
          painted(vars[`--${status}-line`]),
          painted(vars[`--${surface}`]),
        );
    // prefers-contrast: more raises the hover wash to 12% of primary (tokens/css); its text
    // must still reach 4.5:1 and the ring 3:1 on it.
    const strong = painted(vars["--popover"]).mix(painted(vars["--primary"]), 0.12, {
      space: "srgb",
    });
    const text = strong.contrast(painted(vars["--accent-foreground"]), "WCAG21");
    if (text < 4.5)
      failures.push(`${brand}:${mode}:accent-more/accent-foreground ${text.toFixed(2)}:1`);
    check("accent-more/ring", painted(vars["--ring"]), strong);
    expect(failures).toEqual([]);
  });
});

// ---- Ruled list --------------------------------------------------------------------------
// The ruled list (tokens/css/ruled-list.css) washes hovered, selected and checked rows, and
// mixes the muted description toward --foreground there. That text must reach 4.5:1 on each
// wash over each surface the list sits on (--card standalone, --background in a glass panel
// or a uniform-fill card), in every brand. The percentages are read from the CSS, so the test
// follows any change to them.
describe("ruled list", () => {
  const css = readFileSync(path.join(root, "tokens/css/ruled-list.css"), "utf8");
  const focusCss = readFileSync(path.join(root, "tokens/css/colour-focus-touch.css"), "utf8");
  const pct = (source: string, re: RegExp) => {
    const match = source.match(re);
    expect(match, String(re)).not.toBeNull();
    return Number(match![1]) / 100;
  };
  const selected = pct(
    css,
    /--ruled-wash-selected: color-mix\(in srgb, var\(--foreground\) (\d+)%/,
  );
  const checkedLight = pct(css, /variant="ruled"\] \{[^}]*--ruled-checked-share: (\d+)%/);
  const checkedDark = pct(css, /\.dark [^{]*\{[^}]*--ruled-checked-share: (\d+)%/);
  const mixLight = pct(css, /variant="ruled"\] \{[^}]*--ruled-muted-mix: (\d+)%/);
  const mixDark = pct(css, /\.dark [^{]*\{[^}]*--ruled-muted-mix: (\d+)%/);
  const hover = pct(focusCss, /--wash-hover: (\d+)%/);

  it.each(brandNames.flatMap((b) => ["light", "dark"].map((m) => [b, m])))(
    "%s %s keeps the washed-row description at 4.5:1 and selected a step above hover",
    (brand, mode) => {
      const blocks = parseBlocks(readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8"));
      const vars =
        blocks.get(
          mode === "light"
            ? `[data-brand="${brand}"]`
            : `[data-brand="${brand}"].dark, .dark [data-brand="${brand}"]`,
        ) ?? {};
      const fg = painted(vars["--foreground"]);
      const primary = painted(vars["--primary"]);
      const text = painted(vars["--muted-foreground"]).mix(
        fg,
        mode === "light" ? mixLight : mixDark,
        {
          space: "oklab",
        },
      );
      const failures: string[] = [];
      for (const surface of ["card", "background"]) {
        const under = painted(vars[`--${surface}`]);
        const washes = {
          hover: under.mix(primary, hover, { space: "srgb" }),
          selected: under.mix(fg, selected, { space: "srgb" }),
          checked: under.mix(primary, mode === "light" ? checkedLight : checkedDark, {
            space: "srgb",
          }),
        };
        for (const [name, wash] of Object.entries(washes)) {
          const ratio = wash.contrast(text, "WCAG21");
          if (ratio < 4.5) failures.push(`${surface}/${name} ${ratio.toFixed(2)}:1`);
        }
        // The selected row sits a step above a hovered one, not only by its rail.
        const step = (wash: typeof under) => wash.contrast(under, "WCAG21");
        if (step(washes.selected) <= step(washes.hover)) {
          failures.push(`${surface} selected is not a step above hover`);
        }
      }
      expect(failures).toEqual([]);
    },
  );
});

// ---- Primary tone ------------------------------------------------------------------------
// <Button variant="outline" data-tone="primary"> (tokens/css/colour-focus-touch.css): text in
// --primary-text on its resting fill (--background light, 30% --input over the surface dark)
// and on the hover fill (--wash-tone of primary over it: 10%, 12% under more contrast), border
// in --primary, on the page and on cards. Check both hover intensities.
describe("primary tone", () => {
  const focusCss = readFileSync(path.join(root, "tokens/css/colour-focus-touch.css"), "utf8");
  const hoverShare =
    Number(focusCss.match(/var\(--primary\) (\d+)%, var\(--foreground\)/)![1]) / 100;
  const shares = [...focusCss.matchAll(/--wash-tone: (\d+)%/g)].map((m) => Number(m[1]) / 100);
  expect(shares.length).toBe(2);
  const fill = Number(focusCss.match(/var\(--input\) (\d+)%, transparent/)![1]) / 100;

  it.each(brandNames.flatMap((b) => ["light", "dark"].map((m) => [b, m])))(
    "%s %s reaches 4.5:1 text and 3:1 border",
    (brand, mode) => {
      const blocks = parseBlocks(readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8"));
      const vars =
        blocks.get(
          mode === "light"
            ? `[data-brand="${brand}"]`
            : `[data-brand="${brand}"].dark, .dark [data-brand="${brand}"]`,
        ) ?? {};
      const primary = painted(vars["--primary"]);
      const hover = painted(vars["--foreground"]).mix(primary, hoverShare, { space: "srgb" });
      const label = painted(vars["--primary-foreground"]);
      expect(hover.contrast(label, "WCAG21"), "Filled action hover").toBeGreaterThanOrEqual(4.5);
      const text = painted(vars["--primary-text"]);
      const failures: string[] = [];
      for (const surface of ["background", "card"]) {
        const under = painted(vars[`--${surface}`]);
        let rest = painted(vars["--background"]);
        if (mode === "dark") {
          const input = painted(vars["--input"]);
          const opaque = input.clone();
          opaque.alpha = 1;
          rest = under.mix(opaque, input.alpha * fill, { space: "srgb" });
        }
        const field = mode === "dark" ? rest : under;
        const placeholder = field.contrast(painted(vars["--muted-foreground"]), "WCAG21");
        if (placeholder < 4.5) failures.push(`${surface} placeholder ${placeholder.toFixed(2)}:1`);
        const fills: [string, Color][] = [
          ["rest", rest],
          ...shares.map((s): [string, Color] => [
            `hover-${s * 100}`,
            rest.mix(primary, s, { space: "srgb" }),
          ]),
        ];
        for (const [name, bg] of fills) {
          const ratio = bg.contrast(text, "WCAG21");
          if (ratio < 4.5) failures.push(`${surface}/${name} text ${ratio.toFixed(2)}:1`);
        }
        const border = under.contrast(primary, "WCAG21");
        if (border < 3) failures.push(`${surface} border ${border.toFixed(2)}:1`);
      }
      expect(failures).toEqual([]);
    },
  );
});

// A consumer with a local theme must be able to import either sheet in isolation.
function exportedCss(name: string) {
  return readFileSync(requireFromPackage.resolve("@bitrate-labs/design-system/" + name), "utf8");
}

it("matches the JS scales without installing a reset or an unprefixed theme", () => {
  const css = exportedCss("foundations.css");
  const blocks = parseBlocks(css.split("@media")[0]);
  const expected = Object.fromEntries(
    Object.entries(scales).map(([key, value]) => ["--bl-" + key.slice(2), String(value)]),
  );
  expect([...blocks.keys()]).toEqual([":root"]);
  expect(blocks.get(":root")).toEqual(expected);
  const controls = JSON.parse(
    readFileSync(path.join(root, "tokens/controls.tokens.json"), "utf8"),
  ) as Record<string, Record<string, { $value: number | string }>>;
  for (const [group, steps] of Object.entries(controls)) {
    if (group.startsWith("$")) continue;
    for (const [name, step] of Object.entries(steps)) {
      if (name.startsWith("$")) continue;
      expect(scales).toHaveProperty(`--${group}-${name}`, step.$value);
    }
  }
  // Tailwind utilities multiply this step across every layout.
  expect(scales["--spacing"]).toBe("0.25rem");
  expect(scales["--control-radius"]).toBe("0.5rem");
  expect(scales["--panel-radius"]).toBe("0.75rem");
  expect(scales["--target-touch"]).toBe("44px");
  expect(scales["--focus-width"]).toBe("2px");
  expect(scales["--focus-offset"]).toBe("2px");
  const sizes = [
    "--control-xs",
    "--control-sm",
    "--control-md",
    "--control-lg",
    "--control-xl",
  ] as const;
  expect(sizes.map((key) => scales[key])).toEqual(["2rem", "2.25rem", "2.5rem", "2.75rem", "3rem"]);
});

it.each(brandNames)(
  "%s exposes the same colour roles to products that own their mode switch",
  (brand) => {
    const palette = parseBlocks(exportedCss("palettes/" + brand + ".css"));
    const source = parseBlocks(exportedCss("brands/" + brand + ".css"));
    const expected: Record<string, string> = {};
    for (const mode of ["light", "dark"]) {
      const selector = '[data-brand="' + brand + '"]';
      const colors = source.get(
        mode === "light" ? selector : selector + ".dark, .dark " + selector,
      );
      for (const role of colorRoles) {
        expected["--bl-" + mode + "-" + role] = colors!["--" + role];
      }
    }
    expect([...palette.keys()]).toEqual([":root"]);
    expect(palette.get(":root")).toEqual(expected);
  },
);

// ---- Motion ------------------------------------------------------------------------------
// Reduced motion collapses every motion token, under the media query and data-motion="reduce".
it.each([
  ["tokens.css", "--"],
  ["foundations.css", "--bl-"],
])("%s collapses every motion token under reduced motion", (sheet, prefix) => {
  const css = exportedCss(sheet);
  const source = JSON.parse(readFileSync(path.join(root, "tokens/scales.tokens.json"), "utf8"));
  const names = ["duration", "motion"].flatMap((group) =>
    Object.keys(source[group])
      .filter((key) => !key.startsWith("$"))
      .map((key) => `${prefix}${group}-${key}`),
  );
  const media = css.match(/@media \(prefers-reduced-motion: reduce\) \{\s*:root \{([^}]*)\}/)?.[1];
  const forced = css.match(/\[data-motion="reduce"\] \{([^}]*)\}/)?.[1];
  for (const body of [media, forced]) {
    expect(body).toBeDefined();
    for (const name of names) expect(body, name).toMatch(new RegExp(`${name}: (1ms|0ms|0px);`));
  }
});

// ---- Surfaces ----------------------------------------------------------------------------
// Surface styles (Foundations / Surfaces): glass brands get every --surface-* value in light and dark
// and the glass rules in theme.css; flat brands get neither.
const brandFile = (name: string) =>
  JSON.parse(readFileSync(path.join(root, `brands/${name}.tokens.json`), "utf8")) as {
    surface?: { style?: { $value?: string } };
  };
const brands = brandNames;
const glass = brands.filter((b) => brandFile(b).surface?.style?.$value === "glass");

describe("surfaces", () => {
  it("makes perkcord a glass brand and leaves the rest flat", () => {
    expect(glass).toEqual(["perkcord"]);
  });

  it.each(brands)("writes --surface-* values only for glass brands (%s)", (brand) => {
    const css = readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8");
    const count = (css.match(/--surface-backdrop:/g) ?? []).length;
    expect(count).toBe(glass.includes(brand) ? 2 : 0);
  });

  it("scopes the glass rules in theme.css to the glass brands", () => {
    const theme = readFileSync(path.join(root, "dist/theme.css"), "utf8");
    expect(theme).toContain("@layer surfaces");
    expect(theme).not.toContain('[data-surface="glass"]');
    expect(theme).toContain(':where([data-brand="perkcord"]) [data-slot="card"]');
    for (const flat of brands.filter((b) => !glass.includes(b)))
      expect(theme).not.toContain(`[data-brand="${flat}"]`);
  });

  // Control size (AGENTS.md): only perkcord has a control block; every other brand keeps stock.
  it("writes --control-* values only for perkcord and scopes the control rules to it", () => {
    for (const brand of brands) {
      const css = readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8");
      expect(css.includes("--control-height: 2.75rem;"), brand).toBe(brand === "perkcord");
    }
    const theme = readFileSync(path.join(root, "dist/theme.css"), "utf8");
    expect(theme).toContain("@layer controls");
    expect(theme).not.toContain('[data-control-size="custom"]');
    expect(theme).toContain(':where([data-brand="perkcord"]) .group\\/button.h-8');
  });

  it("keeps the opaque fallbacks", () => {
    const theme = readFileSync(path.join(root, "dist/theme.css"), "utf8");
    expect(theme).toContain("(not (prefers-reduced-transparency: reduce))");
    expect(theme).toContain("(not (prefers-contrast: more))");
    expect(theme).toContain("(not (forced-colors: active))");
    expect(theme).toContain('[data-transparency="reduce"]');
    const rules = readFileSync(path.join(root, "scripts/surfaces.css"), "utf8");
    expect(rules.replace(/\/\*[\s\S]*?\*\//g, "")).not.toContain("!important");
  });
});

// Page text over the perkcord backdrop. axe cannot measure text on a gradient (it reports it
// "incomplete"), so the backdrop's extreme points are composited here from its known stops
// and checked against the roles used as page text. Each point names the literal it is built
// from, and the first test fails if the backdrop stops using it.
type BackdropPoint = {
  name: string;
  literal: string;
  under: string;
  scrim: number;
  tint?: [string, number];
};
const backdropPoints: Record<string, BackdropPoint[]> = {
  // Light: the sky's top stop under the 20% scrim, and the tree line (#0f2a1c at the product's
  // 0.16) over the sky's #e2f2ec stop under the scrim at that height (about 30%).
  light: [
    { name: "sky-top", literal: "#c4dfed", under: "#c4dfed", scrim: 0.2 },
    {
      name: "tree-line",
      literal: "#e2f2ec",
      under: "#e2f2ec",
      scrim: 0.3,
      tint: ["#0f2a1c", 0.16],
    },
  ],
  // Dark: the night glow's brightest stop under the 50% scrim (light text's worst case).
  dark: [{ name: "night-glow", literal: "#204230", under: "#204230", scrim: 0.5 }],
};

describe.each(glass)("brand %s page text over the backdrop", (brand) => {
  const css = readFileSync(path.join(root, `dist/brands/${brand}.css`), "utf8");
  const blocks = parseBlocks(css);
  it.each(["light", "dark"] as const)("%s mode", (mode) => {
    const vars =
      blocks.get(
        mode === "light"
          ? `[data-brand="${brand}"]`
          : `[data-brand="${brand}"].dark, .dark [data-brand="${brand}"]`,
      ) ?? {};
    const light = blocks.get(`[data-brand="${brand}"]`) ?? {};
    const backdrop = vars["--surface-backdrop"] ?? light["--surface-backdrop"] ?? "";
    const bg = painted(vars["--background"]);
    const failures: string[] = [];
    for (const point of backdropPoints[mode]) {
      expect(backdrop, `${mode} backdrop uses ${point.literal}`).toContain(point.literal);
      if (point.tint) expect(backdrop).toContain(encodeURIComponent(point.tint[0]));
      let under = painted(point.under);
      if (point.tint) under = under.mix(painted(point.tint[0]), point.tint[1], { space: "srgb" });
      const shown = under.mix(bg, point.scrim, { space: "srgb" });
      for (const role of ["foreground", "muted-foreground", "destructive", "primary"]) {
        const key = `${brand}:${mode}:${point.name}/${role}`;
        const ratio = shown.contrast(painted(vars[`--${role}`]), "WCAG21");
        if (ratio < 4.5) failures.push(`${key} ${ratio.toFixed(2)}:1`);
      }
    }
    expect(failures).toEqual([]);
  });
});
