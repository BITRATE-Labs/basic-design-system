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

// Value labels under the thumbs. The stock Slider renders its own parts and drops children, so
// Base UI's Slider.Value cannot go inside it; the labels are a line under it, placed from the
// same values. With thumbAlignment "edge" a thumb's centre sits 6px (half the 12px thumb) in
// from each end. Each label is shifted by that same fraction of its own width, so it is
// centred under a middle thumb and flush at either end. Close thumbs put the second label on
// a second line. The line is aria-hidden: each thumb announces its own name and value.
// ponytail: "close" is a fixed 25% of the range; measure the labels if they ever get long.
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function ValueLabels({ values, min, max }: { values: number[]; min: number; max: number }) {
  const close = values.length > 1 && (values[1] - values[0]) / (max - min) < 0.25;
  return (
    <div
      aria-hidden="true"
      className={`relative text-xs font-semibold tabular-nums ${close ? "h-8" : "h-4"}`}
    >
      {values.map((value, index) => {
        const fraction = (value - min) / (max - min);
        return (
          <span
            key={index}
            className="absolute whitespace-nowrap"
            style={{
              left: `calc(6px + ${fraction} * (100% - 12px))`,
              translate: `${-fraction * 100}% 0`,
              top: close && index ? "1rem" : 0,
            }}
          >
            {usd.format(value)}
            {value === max ? "+" : ""}
          </span>
        );
      })}
    </div>
  );
}

const thumbNames = ["Minimum price", "Maximum price"];

function LabelledRange() {
  const [values, setValues] = useState([25, 150]);
  return (
    <div className="grid gap-2">
      <Label id="labelled-range-label">Price</Label>
      <Slider
        aria-labelledby="labelled-range-label"
        getAriaLabel={(index) => thumbNames[index]}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        min={0}
        max={PRICE_MAX}
        value={values}
        onValueChange={(value) => setValues(value as number[])}
      />
      <ValueLabels values={values} min={0} max={PRICE_MAX} />
    </div>
  );
}

export const WithValueLabels: Story = {
  name: "With value labels",
  render: () => <LabelledRange />,
};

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

// Each thumb has its own name (getAriaLabel on the shared Slider maps to Base UI's
// Slider.Thumb getAriaLabel), and its value reads as a price (Base UI adds "start range").
export const ThumbNamesCheck: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <LabelledRange />,
  play: async ({ canvas }) => {
    const low = canvas.getByRole("slider", { name: "Minimum price" });
    const high = canvas.getByRole("slider", { name: "Maximum price" });
    await expect(low).toHaveAttribute("aria-valuetext", "$25 start range");
    await expect(high).toHaveAttribute("aria-valuetext", "$150 end range");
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
