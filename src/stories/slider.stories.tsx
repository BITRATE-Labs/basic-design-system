import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

const meta = {
  title: "Components/Slider",
  component: Slider,
  args: { "aria-label": "Volume", defaultValue: [40] },
  decorators: [
    (Story) => (
      <div className="max-w-sm py-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Two thumbs: an array of two values. The thumbs cannot cross.
export const Range: Story = { args: { "aria-label": "Price range", defaultValue: [20, 80] } };

// The range with a field for each end, as a price filter shows it. The fields hold what was
// typed; the thumbs follow them, an empty maximum is the top of the range, and a minimum above
// the maximum meets it.
const PRICE_MAX = 200;
const toPrice = (text: string, empty: number) =>
  text.trim() === "" ? empty : Math.min(PRICE_MAX, Math.max(0, Number(text) || 0));

function PriceRange() {
  const [ends, setEnds] = useState(["25", "150"]);
  const high = toPrice(ends[1], PRICE_MAX);
  const low = Math.min(toPrice(ends[0], 0), high);
  return (
    <div className="grid gap-4">
      <Label id="price-range-label">Price (USD)</Label>
      <Slider
        aria-labelledby="price-range-label"
        min={0}
        max={PRICE_MAX}
        value={[low, high]}
        onValueChange={(value) => setEnds((value as number[]).map(String))}
      />
      <div className="grid grid-cols-2 gap-2">
        {["Minimum", "Maximum"].map((end, index) => (
          <Input
            key={end}
            aria-label={`${end} price (USD)`}
            inputMode="numeric"
            placeholder={index ? "No maximum" : "0"}
            value={ends[index]}
            onChange={(event) =>
              setEnds(index ? [ends[0], event.target.value] : [event.target.value, ends[1]])
            }
          />
        ))}
      </div>
    </div>
  );
}

export const RangeWithFields: Story = { render: () => <PriceRange /> };

export const Disabled: Story = { args: { disabled: true, defaultValue: [20, 80] } };

export const KeyboardRange: Story = {
  tags: ["!dev", "!autodocs"],
  args: { "aria-label": "Price range", defaultValue: [20, 80] },
  play: async ({ canvas, userEvent }) => {
    const [low, high] = canvas.getAllByRole("slider");
    await expect(low).toHaveAttribute("aria-valuenow", "20");
    await expect(high).toHaveAttribute("aria-valuenow", "80");
    await userEvent.tab();
    await expect(low).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(low).toHaveAttribute("aria-valuenow", "22");
    // The solid focus outline goes on the round thumb around the focused input.
    const thumb = low.closest<HTMLElement>('[data-slot="slider-thumb"]')!;
    await expect(getComputedStyle(thumb).outlineStyle).toBe("solid");
    await userEvent.tab();
    await expect(high).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(high).toHaveAttribute("aria-valuenow", "100");
  },
};

export const RangeFieldsCheck: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <PriceRange />,
  play: async ({ canvas, userEvent }) => {
    const max = canvas.getByRole("textbox", { name: "Maximum price (USD)" });
    await userEvent.clear(max);
    await userEvent.type(max, "90");
    const [, high] = canvas.getAllByRole("slider");
    await expect(high).toHaveAttribute("aria-valuenow", "90");
  },
};
