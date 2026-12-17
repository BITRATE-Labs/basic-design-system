import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { openModal } from "./popup-test-utils";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// Keep the outer gutter fixed when text grows. The title reserves the close
// control's width, and a short viewport can scroll all the way to the footer.
const dialogFrame =
  "max-h-[calc(100dvh-32px)] max-w-[calc(100%-32px)] auto-rows-max overflow-y-auto";
const titleWithClose = "pr-[max(1.5rem,var(--bl-target-touch,44px))]";

function BasicDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
      <DialogContent data-bl-touch="size" className={dialogFrame}>
        <DialogHeader>
          <DialogTitle className={titleWithClose}>Archive this item?</DialogTitle>
          <DialogDescription>
            Archived items stay searchable. You can restore them at any time.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter data-bl-touch="size">
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button>Archive</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const Default: Story = { render: () => <BasicDialog /> };

// Interaction checks below are tagged !dev and !autodocs: hidden from the sidebar and the
// docs page, still run by the story render check.

export const Open: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <BasicDialog />,
  play: async ({ canvas }) => {
    await openModal(canvas, "Open dialog");
  },
};

export const WithForm: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Edit details</DialogTrigger>
      <DialogContent data-bl-touch="size" className={dialogFrame}>
        <form className="grid min-w-0 grid-cols-1 gap-4" onSubmit={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className={titleWithClose}>Edit details</DialogTitle>
            <DialogDescription>Changes apply to the sample item only.</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-bl-touch="size">
              <FieldLabel htmlFor="dialog-title">Title</FieldLabel>
              <Input id="dialog-title" defaultValue="Sample item" />
            </Field>
            <Field data-bl-touch="size">
              <FieldLabel htmlFor="dialog-tag">Tag</FieldLabel>
              <Input id="dialog-tag" placeholder="example-tag" />
              <FieldDescription>Lowercase letters and dashes.</FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter data-bl-touch="size">
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" className="h-auto min-h-8 py-1 whitespace-normal">
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas }) => {
    await openModal(canvas, "Edit details");
  },
};

const paragraphs = Array.from(
  { length: 12 },
  (_, i) =>
    `Section ${i + 1}. Placeholder terms for a sample service. This text exists only to make the dialog body taller than the screen, so the scrolling behaviour can be checked.`,
);

export const LongContent: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
      <DialogContent data-bl-touch="size" className={dialogFrame}>
        <DialogHeader>
          <DialogTitle className={titleWithClose}>Sample terms</DialogTitle>
          <DialogDescription>Scroll to read every section.</DialogDescription>
        </DialogHeader>
        <div className="-mx-4 max-h-80 overflow-y-auto px-4">
          {paragraphs.map((p) => (
            <p key={p} className="mb-3 leading-normal">
              {p}
            </p>
          ))}
        </div>
        <DialogFooter data-bl-touch="size">
          <DialogClose render={<Button />}>Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas }) => {
    await openModal(canvas, "Open dialog");
  },
};

export const KeyboardOpenAndEscape: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <BasicDialog />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Open dialog" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

// A closed version of the check above, for reading.
export const WithFormClosed: Story = { ...WithForm, name: "With form", tags: [], play: undefined };
