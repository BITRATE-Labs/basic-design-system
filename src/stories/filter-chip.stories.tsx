import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useRef, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChips, FilterChipsClear } from "@/components/ui/filter-chip";

const condition = ["Like new", "Good", "Lighting"];
const many = [
  "Like new",
  "Good",
  "Fair",
  "Lighting",
  "Audio",
  "Cameras",
  "Under $250",
  "Open to trades",
  "Ships today",
  "Local pickup",
];
const long = [
  "Category: Studio lighting and light modifiers, stands and mounting hardware",
  "Like new",
];

function AppliedFilters({ filters, className }: { filters: string[]; className?: string }) {
  const [applied, setApplied] = useState(filters);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <div className="grid gap-2">
      <h2 ref={heading} tabIndex={-1} className="text-sm font-semibold outline-none">
        {applied.length} {applied.length === 1 ? "filter" : "filters"} applied
      </h2>
      <FilterChips data-bl-touch="size" emptyFocusRef={heading} className={className}>
        {applied.map((filter) => (
          <FilterChip
            key={filter}
            label={filter}
            onRemove={() =>
              setApplied((current) =>
                current.filter(
                  (f) => f !== filter && !(filter === "Lighting" && f === "Desk lamps"),
                ),
              )
            }
          />
        ))}
        {applied.length > 0 && <FilterChipsClear onClear={() => setApplied([])} />}
      </FilterChips>
      {applied.length === 0 && (
        <Button variant="outline" size="sm" className="w-fit" onClick={() => setApplied(filters)}>
          Reset sample
        </Button>
      )}
    </div>
  );
}

const meta = {
  title: "Components/Filter chip",
  component: AppliedFilters,
  parameters: { layout: "padded" },
  args: { filters: condition },
} satisfies Meta<typeof AppliedFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ManyChips: Story = {
  name: "Many chips wrapping",
  args: { filters: many, className: "max-w-md" },
};

export const LongLabel: Story = {
  name: "Long label truncation",
  args: { filters: long, className: "max-w-xs" },
};

const chipNames = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll("[data-slot=filter-chip]")].map((chip) =>
    chip.getAttribute("aria-label"),
  );

export const AccessibleNames: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("group", { name: "Applied filters" })).toBeVisible();
    await expect(chipNames(canvasElement)).toEqual([
      "Remove filter: Like new",
      "Remove filter: Good",
      "Remove filter: Lighting",
    ]);
    await expect(canvas.getByRole("button", { name: "Clear all" })).toBeVisible();
    await expect(canvas.getByRole("status")).toBeEmptyDOMElement();
  },
};

export const KeyboardRemoval: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status");
    // Backspace removes the focused chip and focus moves to the next one.
    canvas.getByRole("button", { name: "Remove filter: Like new" }).focus();
    await userEvent.keyboard("{Backspace}");
    await waitFor(() => expect(status).toHaveTextContent("Like new filter removed"));
    await expect(canvas.getByRole("button", { name: "Remove filter: Good" })).toHaveFocus();
    // Delete and Enter remove too; the last chip hands focus to the previous one.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Remove filter: Lighting" })).toHaveFocus();
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(status).toHaveTextContent("Lighting filter removed"));
    await expect(canvas.getByRole("button", { name: "Remove filter: Good" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(chipNames(canvasElement)).toEqual([]));
    // No chip left: focus goes to the heading.
    await expect(canvas.getByRole("heading", { name: "0 filters applied" })).toHaveFocus();
    await expect(status).toHaveTextContent("Good filter removed");
    await expect(canvas.getByRole("status")).toBe(status);
    await expect(canvas.queryByRole("group")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Reset sample" }));
    await expect(canvas.getByRole("group", { name: "Applied filters" })).toBeVisible();
    await expect(canvas.getByRole("status")).toBe(status);
  },
};

export const FocusMovement: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    // A pointer removal moves focus the same way: next, else previous.
    await userEvent.click(canvas.getByRole("button", { name: "Remove filter: Good" }));
    await expect(canvas.getByRole("button", { name: "Remove filter: Lighting" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Remove filter: Lighting" }));
    await expect(canvas.getByRole("button", { name: "Remove filter: Like new" })).toHaveFocus();
    // Clear all removes the rest, announces it and focuses the heading.
    await userEvent.click(canvas.getByRole("button", { name: "Clear all" }));
    await waitFor(() => expect(chipNames(canvasElement)).toEqual([]));
    await expect(canvas.getByRole("heading", { name: "0 filters applied" })).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent("All filters cleared");
    canvas.getByRole("heading").blur();
  },
};

export const RelatedFilters: Story = {
  tags: ["!dev", "!autodocs"],
  args: { filters: ["Lighting", "Desk lamps", "Like new"] },
  play: async ({ canvas, userEvent }) => {
    const category = () => canvas.getByRole("button", { name: "Remove filter: Lighting" });
    const condition = () => canvas.getByRole("button", { name: "Remove filter: Like new" });
    // Removing a category also removes the next chip, its subcategory.
    category().focus();
    await userEvent.keyboard("{Delete}");
    await expect(canvas.getByRole("heading", { name: "1 filter applied" })).toBeVisible();
    await expect(condition()).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "Reset sample" }));
    await userEvent.click(condition());
    await userEvent.click(category());
    await expect(canvas.getByRole("heading", { name: "0 filters applied" })).toHaveFocus();
  },
};

// A product can own the list below FilterChips and apply a navigation later.
// Separate the request and commit so the check needs no network or timer.
function DeferredList() {
  const [pending, setPending] = useState(false);
  const [removed, setRemoved] = useState(false);
  return (
    <>
      {!removed && (
        <>
          <FilterChip label="Desk lamps" onRemove={() => setRemoved(true)} />
          <FilterChip label="Lighting" onRemove={() => setPending(true)} />
        </>
      )}
      <FilterChip label="Good" onRemove={() => {}} />
      <FilterChip label="Local pickup" onRemove={() => {}} />
      {pending && (
        <Button
          onClick={() => {
            setRemoved(true);
            setPending(false);
          }}
        >
          Apply update
        </Button>
      )}
      {removed && <Button onClick={() => setRemoved(false)}>Reset sample</Button>}
    </>
  );
}

const deferredGroup = createRef<HTMLDivElement>();

export const DeferredRemoval: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <>
      <p>Results</p>
      <FilterChips ref={deferredGroup}>
        <DeferredList />
      </FilterChips>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(deferredGroup.current).toBe(
      canvas.getByRole("group", { name: "Applied filters" }),
    );
    const start = async () => {
      const category = canvas.getByRole("button", { name: "Remove filter: Lighting" });
      category.focus();
      await userEvent.keyboard("{Delete}");
      await expect(category).toHaveFocus();
    };
    // A programmatic click commits the update without moving focus.
    const finish = async () => {
      canvas.getByRole("button", { name: "Apply update" }).click();
      await canvas.findByRole("button", { name: "Reset sample" });
    };
    await start();
    await finish();
    const next = canvas.getByRole("button", { name: "Remove filter: Good" });
    await waitFor(() => expect(next).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "Reset sample" }));
    await start();
    await userEvent.click(canvas.getByText("Results"));
    await finish();
    await expect(next.ownerDocument.body).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Reset sample" }));
    await start();
    const last = canvas.getByRole("button", { name: "Remove filter: Local pickup" });
    last.focus();
    await finish();
    await expect(last).toHaveFocus();
  },
};
