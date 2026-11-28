import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDownIcon } from "lucide-react";
import { expect, waitFor } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

// Stock Collapsible is unstyled: the trigger renders whatever it is given (a Button here) and
// the panel is plain content, shown or hidden.
function Shipping(props: { defaultOpen?: boolean }) {
  return (
    <Collapsible className="grid max-w-sm gap-2" {...props}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium">Shipping options</p>
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="[&[data-panel-open]>svg]:rotate-180 [&>svg]:transition-transform motion-reduce:[&>svg]:transition-none"
            />
          }
          aria-label="Show shipping options"
        >
          <ChevronDownIcon />
        </CollapsibleTrigger>
      </div>
      <p className="rounded-lg border px-3 py-2 text-sm">Local pickup</p>
      <CollapsibleContent className="grid gap-2">
        <p className="rounded-lg border px-3 py-2 text-sm">Tracked post, 2 to 4 days</p>
        <p className="rounded-lg border px-3 py-2 text-sm">Courier, next day</p>
      </CollapsibleContent>
    </Collapsible>
  );
}

const meta = {
  title: "Components/Collapsible",
  component: Collapsible,
  render: (args) => <Shipping defaultOpen={args.defaultOpen} />,
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

export const ToggleCheck: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Show shipping options" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText("Courier, next day")).toBeNull();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByText("Courier, next day")).toBeVisible());
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};
