import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { useId, useRef, useState } from "react";
import { Anchor, Bookmark, BookmarkCheck, Orbit, Trees, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { FilterChip, FilterChips, FilterChipsClear } from "@/components/ui/filter-chip";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Label } from "@/components/ui/label";

const filters = ["Standalone", "Quiet"];
const worlds = [
  {
    name: "Lantern Harbor",
    slug: "harbor",
    detail: "Up to 24 people. The last ferry stops at the lighthouse.",
    icon: Anchor,
    description: "Watch the ferries from a floating café.",
    features: ["Quiet"],
  },
  {
    name: "Pocket Planetarium",
    slug: "planetarium",
    detail: "Up to 12 people. Use the projector to change the sky.",
    icon: Orbit,
    description: "Build a constellation with friends.",
    features: ["Standalone"],
  },
  {
    name: "Rainwood Loop and the Hanging Gardens",
    slug: "rainwood",
    detail: "Up to 32 people. The garden path starts behind the waterfall.",
    icon: Trees,
    description: "Follow a boardwalk through the mist.",
    features: ["Standalone", "Quiet"],
  },
  {
    name: "Summit Relay",
    slug: "summit",
    detail: "Up to 16 people. Teams start at the cable car station.",
    icon: Mountain,
    description: "Race a clock on the alpine trail.",
    features: [],
  },
];

function Directory({ initialQuery = "" }) {
  const id = useId();
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [active, setActive] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const matches = worlds.filter(
    ({ name, features }) =>
      name.toLowerCase().includes(query.trim().toLowerCase()) &&
      active.every((f) => features.includes(f)),
  );
  function remove(filter: string) {
    setActive((current) => current.filter((f) => f !== filter));
  }
  return (
    <div data-surface-backdrop="" className="@container bg-background text-foreground">
      <main className="mx-auto grid max-w-3xl grid-cols-1 gap-5 px-4 py-8 @max-[19rem]:px-2 @2xl:px-5 @2xl:py-14">
        <h1 className="text-3xl font-semibold tracking-tight">World directory</h1>
        <div className="grid gap-2">
          <Label htmlFor={id}>Search worlds</Label>
          <Input
            id={id}
            ref={search}
            type="search"
            className="placeholder:text-foreground/75 pointer-coarse:min-h-11"
            placeholder="World name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div role="group" aria-label="World features" className="flex flex-wrap gap-x-6">
            {filters.map((filter) => (
              <Label key={filter} className="min-h-11">
                <Checkbox
                  checked={active.includes(filter)}
                  onCheckedChange={(checked) =>
                    checked ? setActive((current) => [...current, filter]) : remove(filter)
                  }
                />
                {filter}
              </Label>
            ))}
          </div>
          <FilterChips emptyFocusRef={search} className="gap-x-3 gap-y-4">
            {active.map((filter) => (
              <FilterChip key={filter} label={filter} onRemove={() => remove(filter)} />
            ))}
            {active.length > 0 && (
              <FilterChipsClear className="text-foreground underline" onClear={() => setActive([])}>
                Clear filters
              </FilterChipsClear>
            )}
          </FilterChips>
        </div>
        <div className="grid grid-cols-1 gap-3">
          <p role="status" className="text-sm font-medium">
            {matches.length} {matches.length === 1 ? "world" : "worlds"}
          </p>
          {matches.length ? (
            <ItemGroup data-variant="ruled" aria-label="Worlds">
              {matches.map(({ name, slug, icon: Icon, description, features, detail }) => {
                const target = `${id}-${slug}`;
                const pinned = saved.includes(slug);
                const Mark = pinned ? BookmarkCheck : Bookmark;
                return (
                  <Item role="listitem" key={slug}>
                    <a
                      id={`${target}-link`}
                      href={`#${target}`}
                      aria-labelledby={`${target}-title`}
                      aria-describedby={`${target}-description ${target}-features`}
                      className="group flex min-h-11 min-w-0 flex-1 gap-3 rounded-sm"
                    >
                      <ItemMedia className="size-9 rounded-lg bg-primary text-primary-foreground @max-[19rem]:hidden">
                        <Icon aria-hidden="true" className="size-5" />
                      </ItemMedia>
                      <ItemContent className="min-w-0 wrap-anywhere">
                        <ItemTitle
                          id={`${target}-title`}
                          className="line-clamp-none max-w-full font-semibold underline decoration-current/50 group-hover:decoration-current"
                        >
                          {name}
                        </ItemTitle>
                        <ItemDescription
                          id={`${target}-description`}
                          className="line-clamp-none text-foreground/80"
                        >
                          {description}
                        </ItemDescription>
                        <p id={`${target}-features`} className="text-xs font-medium">
                          {["PC", ...features].join(" · ")}
                        </p>
                      </ItemContent>
                    </a>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Save ${name}`}
                      aria-pressed={pinned}
                      onClick={() =>
                        setSaved((current) =>
                          current.includes(slug)
                            ? current.filter((s) => s !== slug)
                            : [...current, slug],
                        )
                      }
                    >
                      <Mark aria-hidden="true" className="size-5" />
                    </Button>
                    <section
                      id={target}
                      aria-label={`${name} details`}
                      tabIndex={-1}
                      className="hidden basis-full scroll-mt-6 gap-2 rounded-sm target:grid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      <p>{detail}</p>
                      <a
                        className="inline-flex min-h-11 w-fit items-center underline"
                        href={`#${target}-link`}
                      >
                        Back to results
                      </a>
                    </section>
                  </Item>
                );
              })}
            </ItemGroup>
          ) : (
            <Empty className="border @max-[19rem]:p-3">
              <EmptyHeader>
                <EmptyTitle>No worlds found</EmptyTitle>
                <EmptyDescription className="text-foreground/80">
                  Try a shorter name or remove a filter.
                </EmptyDescription>
              </EmptyHeader>
              <Button
                variant="outline"
                data-tone="primary"
                className="h-auto min-h-11 max-w-full py-1 whitespace-normal"
                onClick={() => {
                  setQuery("");
                  setActive([]);
                  search.current?.focus();
                }}
              >
                Reset search and filters
              </Button>
            </Empty>
          )}
        </div>
      </main>
    </div>
  );
}

const meta = {
  title: "Examples/Directory discovery",
  component: Directory,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Directory>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Browse: Story = {};
export const NoMatches: Story = { args: { initialQuery: "Orchard" } };

export const RecoveryCheck: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole("searchbox", { name: "Search worlds" });
    await userEvent.type(search, "harbor");
    await expect(canvas.getByText("1 world")).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Standalone" }));
    await expect(canvas.getByText("No worlds found")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove filter: Standalone" }));
    await expect(search).toHaveFocus();
    await expect(search).toHaveValue("harbor");
    await expect(canvas.getByText("1 world")).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Quiet" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Standalone" }));
    await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
    await expect(search).toHaveFocus();
    await expect(search).toHaveValue("harbor");
    await expect(canvas.getByText("All filters cleared")).toBeInTheDocument();
    await expect(canvas.getByText("1 world")).toBeVisible();
    await userEvent.type(search, "x");
    await userEvent.click(canvas.getByRole("button", { name: "Reset search and filters" }));
    await expect(search).toHaveFocus();
    await expect(search).toHaveValue("");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
  },
};

export const RowActionsCheck: Story = {
  tags: ["!dev", "!autodocs"],
  // The docs canvas takes another 82px out of a 320px phone viewport.
  decorators: [
    (Story) => (
      <div className="max-w-60">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const title = canvas.getByText("Pocket Planetarium");
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    const link = canvas.getByRole("link", { name: "Lantern Harbor" });
    const save = canvas.getByRole("button", { name: "Save Lantern Harbor" });
    await userEvent.click(save);
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.queryByRole("region", { name: "Lantern Harbor details" })).toBeNull();
    await userEvent.tab({ shift: true });
    await expect(link).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(canvas.getByRole("region", { name: "Lantern Harbor details" })).toHaveFocus(),
    );
    await userEvent.click(canvas.getByRole("link", { name: "Back to results" }));
    await waitFor(() => expect(link).toHaveFocus());
    await userEvent.tab();
    await expect(save).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(save).toHaveAttribute("aria-pressed", "false");
  },
};
