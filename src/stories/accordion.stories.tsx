import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { expect, waitFor } from "storybook/test";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const questions = [
  {
    value: "posting",
    title: "How do I post a sample item?",
    body: "Open Post item, add a title and a photo, and choose a price or a trade.",
  },
  {
    value: "offers",
    title: "Can buyers make offers?",
    body: "Yes. Turn on Open to offers and buyers can suggest a price in the conversation.",
  },
  {
    value: "removing",
    title: "How do I remove a listing?",
    body: "Mark it sold or withdrawn from the listing page. It stays in your history.",
  },
];

function Questions(props: ComponentProps<typeof Accordion>) {
  return (
    <Accordion className="max-w-md" {...props}>
      {questions.map((q) => (
        <AccordionItem key={q.value} value={q.value}>
          <AccordionTrigger>{q.title}</AccordionTrigger>
          <AccordionContent>
            <p>{q.body}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const meta = {
  title: "Components/Accordion",
  component: Accordion,
  render: (args) => <Questions {...args} />,
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: ["posting"] } };

// Every section can stay open at once, as in a filter rail.
export const Multiple: Story = { args: { multiple: true, defaultValue: ["posting", "offers"] } };

export const Disabled: Story = {
  render: () => (
    <Accordion className="max-w-md" defaultValue={["posting"]}>
      <AccordionItem value="posting">
        <AccordionTrigger>How do I post a sample item?</AccordionTrigger>
        <AccordionContent>
          <p>{questions[0].body}</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="archived" disabled>
        <AccordionTrigger>Archived questions</AccordionTrigger>
        <AccordionContent>
          <p>Nothing archived yet.</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const KeyboardToggle: Story = {
  tags: ["!dev", "!autodocs"],
  args: { defaultValue: [] },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Can buyers make offers?" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.tab();
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByText(/suggest a price/)).toBeVisible());
    // One open at a time by default: opening the next closes this one.
    await userEvent.tab();
    await userEvent.keyboard(" ");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    // The solid focus outline, not the stock translucent ring.
    const focused = canvas.getByRole("button", { name: "How do I remove a listing?" });
    await expect(focused).toHaveFocus();
    await expect(getComputedStyle(focused).outlineStyle).toBe("solid");
  },
};
