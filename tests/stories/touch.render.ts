import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

async function open(page: Page, story: string, large = false) {
  if (large) await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(
    `/iframe.html?id=components-${story}&viewMode=story&globals=brand:vrdex;theme:dark`,
  );
  await expect(page.locator("[data-bl-touch]").first()).toBeVisible();
  await page.evaluate(async (large) => {
    if (large) document.documentElement.style.fontSize = "200%";
    document.body.getBoundingClientRect();
    await document.fonts.ready;
  }, large);
}

// A tap may snap to a nearby control. Check the painted edge as well as the click.
async function tapEdge(control: Locator, edge: "right" | "bottom") {
  await control.tap({ trial: true });
  const point = await control.evaluate((node, edge) => {
    const box = node.getBoundingClientRect();
    const x = Math.floor(edge === "right" ? box.right - 1 : box.x + box.width / 2);
    const y = Math.floor(edge === "bottom" ? box.bottom - 1 : box.y + box.height / 2);
    return { x, y, inside: node.contains(document.elementFromPoint(x, y)) };
  }, edge);
  expect(point.inside).toBe(true);
  await control.page().touchscreen.tap(point.x, point.y);
}

test("native links and buttons share a row without the Tailwind theme", async ({ page }) => {
  await page.setContent(`
    <style>
      .actions { display: flex; flex-wrap: wrap; gap: var(--bl-control-gap, 0.5rem) }
      button { width: 24px; height: 24px }
    </style>
    <div class="actions" data-bl-touch="size">
      <a href="#drafts">Back</a><button>Go</button>
    </div>
    <button>Unchanged</button>
  `);
  await page.addStyleTag({ path: "tokens/css/touch.css" });
  const link = page.getByRole("link");
  const go = page.getByRole("button", { name: "Go" });
  for (const control of [link, go]) {
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await tapEdge(link, "bottom");
  await expect(page).toHaveURL(/#drafts$/);
  await page.keyboard.press("Tab");
  await expect(go).toBeFocused();
  await expect(page.getByRole("button", { name: "Unchanged" })).toHaveCSS("height", "24px");
});

test("the smallest icon does not steal the last pixel of Large", async ({ page }) => {
  await open(page, "button--sizes");
  const large = page.getByRole("button", { name: "Large", exact: true });
  const icon = page.getByRole("button", { name: "Add item" }).first();
  await large.evaluate((node) =>
    node.addEventListener("click", () => node.setAttribute("data-tapped", "yes")),
  );
  await tapEdge(large, "right");
  await expect(large).toHaveAttribute("data-tapped", "yes");
  // The icons keep their authored sizes, with space to extend outside each icon.
  const hit = await icon.evaluate((node) => {
    const b = node.getBoundingClientRect();
    return {
      width: b.width,
      sides: [-21, 21].map((d) =>
        node.contains(document.elementFromPoint(b.x + b.width / 2 + d, b.y + b.height / 2)),
      ),
    };
  });
  expect(hit.width).toBeLessThan(44);
  expect(hit.sides).toEqual([true, true]);
});

test("copy and subscribe leave room for their fields at double text", async ({ page }) => {
  await open(page, "input-group--with-buttons", true);
  const link = page.getByRole("textbox", { name: "Link" });
  const copy = page.getByRole("button", { name: "Copy link" });
  await copy.evaluate((node) =>
    node.addEventListener("click", () => node.setAttribute("data-copied", "yes")),
  );
  await tapEdge(link, "right");
  await expect(link).toBeFocused();
  await expect(copy).not.toHaveAttribute("data-copied", "yes");
  await copy.tap();
  await expect(copy).toHaveAttribute("data-copied", "yes");
  const email = page.getByRole("textbox", { name: "Email" });
  const subscribe = page.getByRole("button", { name: "Subscribe" });
  const fieldBox = await email.boundingBox();
  const buttonBox = await subscribe.boundingBox();
  expect(fieldBox!.width).toBeGreaterThanOrEqual(200);
  expect(buttonBox!.y).toBeGreaterThanOrEqual(fieldBox!.y + fieldBox!.height);
  await expect(subscribe).toBeInViewport({ ratio: 1 });
});

test("the close button leaves the enlarged dialog title readable", async ({ page }) => {
  await open(page, "dialog--open", true);
  const dialog = page.getByRole("dialog");
  const close = dialog.getByRole("button", { name: "Close", exact: true });
  const title = dialog.getByRole("heading");
  await expect(close).toBeInViewport({ ratio: 1 });
  const right = await title.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getBoundingClientRect().right;
  });
  const bounds = await close.boundingBox();
  expect(bounds!.x).toBeGreaterThan(right);
  await close.tap();
  await expect(dialog).toHaveCount(0);
});

test("a short screen can reach both dialog actions and return to the trigger", async ({ page }) => {
  await open(page, "dialog--with-form", true);
  await page.setViewportSize({ width: 320, height: 480 });
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeInViewport({ ratio: 0.99 });
  const save = dialog.getByRole("button", { name: "Save changes" });
  await save.scrollIntoViewIfNeeded();
  await expect(save).toBeInViewport({ ratio: 1 });
  expect(await dialog.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(
    1,
  );
  await dialog.getByRole("button", { name: "Cancel" }).tap();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Edit details" })).toBeFocused();
});

test("Clear all keeps focus visible when the results heading moves", async ({ page }) => {
  await open(page, "filter-chip--default", true);
  // The filtered view has extra content above the row. The results below still scroll.
  await page.addStyleTag({
    content: `
      html { overflow-anchor: none }
      #storybook-root { min-height: 250vh }
      #storybook-root:has([data-slot="filter-chip"]) { padding-top: 100vh }
    `,
  });
  const heading = page.getByRole("heading", { name: /filters applied/ });
  await heading.evaluate((node) => node.scrollIntoView({ block: "start" }));
  const clear = page.getByRole("button", { name: "Clear all" });
  await expect(clear).toBeInViewport();
  await clear.press("Enter");
  await expect(heading).toHaveText("0 filters applied");
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
});

for (const large of [false, true]) {
  const viewport = large ? "320px at double text" : "390px";
  test(`wrapped filters keep their own bottom edge at ${viewport}`, async ({ page }) => {
    await open(page, "filter-chip--many-chips", large);
    const chips = page.locator('[data-slot="filter-chip"]');
    await expect(chips).toHaveCount(10);
    const heights = await chips.evaluateAll((all) =>
      all.map((chip) => chip.getBoundingClientRect().height),
    );
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    const first = page.getByRole("button", { name: "Remove filter: Like new" });
    await tapEdge(first, "bottom");
    await expect(first).toHaveCount(0);
    await expect(chips).toHaveCount(9);
  });

  test(`the field beside Clear keeps its value until Clear is tapped at ${viewport}`, async ({
    page,
  }) => {
    await open(page, "combobox--with-clear", large);
    const field = page.getByRole("combobox", { name: "Item" });
    const clear = page.getByRole("button", { name: "Clear selection" });
    await expect(clear).toBeInViewport({ ratio: 1 });
    await tapEdge(field, "right");
    await expect(field).toBeFocused();
    await expect(field).toHaveValue("Sample lamp");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    // Base UI hides the sibling addon from assistive technology while the
    // popup is modal. The visible button must still accept the next tap.
    await tapEdge(page.locator('[data-slot="combobox-clear"]'), "right");
    await expect(field).toHaveValue("");
  });
}
