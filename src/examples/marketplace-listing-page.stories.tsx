/*
 * Examples / Marketplace listing page
 *
 * A synthetic browse example based on Perkcord's community header
 * (brand, site search, the sliding navigation, member actions) over the marketplace browse
 * results page (heading, search and sort toolbar, applied filters, filter rail, listing card
 * grid, end of results) on the perkcord glass brand and its backdrop. All content is invented.
 *
 * Controls use the default sizes, which the perkcord brand's control size makes 44px (Perkcord's
 * min-h-11). Filter rows keep the product's 32px with h-auto min-h-8.
 *
 * The page lays out from its own width with container queries (@5xl is the product's lg,
 * 1024px; @3xl its md; @7xl its xl; 96rem its 2xl), so the Narrow story is a phone layout at any viewport.
 *
 * Gaps: built locally in this example because the system has no shared part for them.
 * - Site header shell: brand mark and name, three-column header grid, the bar the sliding
 *   navigation's indicator sits on.
 * - Phone bottom navigation bar (five destinations, the centred Post item).
 * - Listing card: photo area, two-line title, price line, seller line with rating.
 * - Price display (amount, "Open to trades", parts-only line) and the star rating figure.
 * - Single-choice category list with a selected row.
 * - Inline separator dot and plain text links in the results heading.
 * - Photo placeholders (inline SVG shapes).
 * Where a shared component looked wrong next to the original:
 * - SlidingNavLink has fixed padding; the product sets each link's track width.
 * - Spinner stands in for the product's three bouncing dots over loading results.
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { PlusIcon, SearchIcon } from "lucide-react";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { cn } from "cn";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FilterChip, FilterChips, FilterChipsClear } from "@/components/ui/filter-chip";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { CommunityHeader, MobileDock } from "./marketplace-navigation";
import { listings, ListingCard, ListingCardLoading } from "./marketplace-listing-card";

const appliedFilters = ["Lighting"];

// ---- Results heading and toolbar ---------------------------------------------------------

const textLink =
  "inline-flex items-center text-sm font-medium text-primary underline-offset-4 hover:underline";

function Dot() {
  return (
    <span
      aria-hidden="true"
      className="w-4 shrink-0 text-center text-sm text-muted-foreground @max-[19rem]:hidden"
    >
      ·
    </span>
  );
}

function ResultsHeading({
  count,
  headingRef,
}: {
  count?: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 @5xl:gap-3 @5xl:pb-3">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1 @max-[19rem]:gap-x-3">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="min-w-0 text-lg font-semibold break-words @max-[19rem]:basis-full @5xl:text-2xl"
        >
          Results for “lamp”
        </h1>
        {count !== undefined && (
          <>
            <Dot />
            <p role="status" className="text-sm text-muted-foreground">
              {count}
            </p>
          </>
        )}
        <Dot />
        <a href="#" className={textLink}>
          Get alerts
        </a>
      </div>
    </div>
  );
}

const sorts = [
  { value: "relevance", label: "Best match" },
  { value: "recommended", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "price_low", label: "Price: low to high" },
  { value: "price_high", label: "Price: high to low" },
];

function Toolbar() {
  return (
    <div className="grid min-w-0 items-center gap-2 @5xl:mb-3 @5xl:flex @5xl:items-end">
      <form
        role="search"
        className="flex w-full max-w-[520px] min-w-0 gap-2 @max-[19rem]:flex-col @5xl:flex-1"
        onSubmit={(event) => event.preventDefault()}
      >
        <InputGroup className="flex-1 @max-[19rem]:flex-none">
          <InputGroupInput
            type="search"
            aria-label="Search gear"
            placeholder="Search gear"
            defaultValue="lamp"
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
        <Button type="submit" aria-label="Search">
          <SearchIcon className="@5xl:hidden" />
          <span className="hidden px-3 @5xl:inline">Search</span>
        </Button>
      </form>
      <div className="flex min-w-0 items-center justify-end gap-2 @max-[19rem]:flex-wrap @max-[19rem]:*:grow @5xl:w-52">
        <Select items={sorts} defaultValue="relevance">
          <SelectTrigger
            aria-label="Sort"
            className="w-full max-w-44 @max-[19rem]:max-w-none @5xl:max-w-none"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {sorts.map((sort) => (
                <SelectItem key={sort.value} value={sort.value}>
                  {sort.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button variant="outline" className="@5xl:hidden">
          Filters
        </Button>
      </div>
      <a
        href="#"
        data-tone="primary"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "hidden @5xl:ml-auto @5xl:inline-flex",
        )}
      >
        <PlusIcon data-icon="inline-start" />
        Post item
      </a>
    </div>
  );
}

function AppliedFilters({ headingRef }: { headingRef: RefObject<HTMLHeadingElement | null> }) {
  const [applied, setApplied] = useState(appliedFilters);
  return (
    <FilterChips emptyFocusRef={headingRef} className="@5xl:gap-x-4">
      {applied.map((filter) => (
        <FilterChip
          key={filter}
          label={filter}
          onRemove={() => setApplied((current) => current.filter((f) => f !== filter))}
        />
      ))}
      {applied.length > 0 && (
        <FilterChipsClear className="ms-auto @5xl:ms-0" onClear={() => setApplied([])} />
      )}
    </FilterChips>
  );
}

// ---- Filter rail ---------------------------------------------------------------------------

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AccordionItem value={title} className="min-w-0 border-border/60">
      <AccordionTrigger className="min-h-8 items-center py-1 text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:no-underline">
        {title}
      </AccordionTrigger>
      <AccordionContent className="min-w-0 pt-1 pb-3">{children}</AccordionContent>
    </AccordionItem>
  );
}

function CheckRows({ name, options }: { name: string; options: [string, boolean][] }) {
  return (
    <div role="group" aria-label={name}>
      {options.map(([label, checked]) => (
        <Label key={label} className="flex min-h-8 cursor-pointer gap-3 py-1 font-normal">
          <Checkbox defaultChecked={checked} />
          {label}
        </Label>
      ))}
    </div>
  );
}

const categories = ["All categories", "Lighting", "Furniture", "Kitchen", "Outdoor"];

// The two-thumb range with Perkcord's minimum and maximum fields under it. The fields hold what
// was typed and the thumbs follow; an empty maximum is the top of the range. Each thumb has its
// own name, and the value labels under the thumbs are the Slider docs' composition: a line
// placed from the values (6px is half the stock 12px thumb, which edge alignment insets).
const PRICE_TOP = 200;
const toPrice = (text: string, empty: number) =>
  text.trim() === "" ? empty : Math.min(PRICE_TOP, Math.max(0, Number(text) || 0));
const thumbNames = ["Minimum price", "Maximum price"];

function PriceFilter() {
  const [ends, setEnds] = useState(["", ""]);
  const high = toPrice(ends[1], PRICE_TOP);
  const low = Math.min(toPrice(ends[0], 0), high);
  const close = (high - low) / PRICE_TOP < 0.25;
  return (
    <div className="grid min-w-0 gap-3">
      <Slider
        aria-label="Price"
        getAriaLabel={(index) => thumbNames[index]}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        min={0}
        max={PRICE_TOP}
        value={[low, high]}
        onValueChange={(value) =>
          setEnds((value as number[]).map((v, i) => (v === (i ? PRICE_TOP : 0) ? "" : String(v))))
        }
        className="pt-2"
      />
      <div
        aria-hidden="true"
        className={cn("relative -mt-1 text-xs font-semibold tabular-nums", close ? "h-8" : "h-4")}
      >
        {[low, high].map((value, index) => (
          <span
            key={index}
            className="absolute whitespace-nowrap"
            style={{
              left: `calc(6px + ${value / PRICE_TOP} * (100% - 12px))`,
              translate: `${(-value / PRICE_TOP) * 100}% 0`,
              top: close && index ? "1rem" : 0,
            }}
          >
            ${value}
            {index && !ends[1] ? "+" : ""}
          </span>
        ))}
      </div>
      {["Minimum", "Maximum"].map((end, index) => (
        <div key={end} className="grid gap-1.5">
          <Label htmlFor={`price-${end}`}>{end} price (USD)</Label>
          <Input
            id={`price-${end}`}
            inputMode="numeric"
            placeholder={index ? "No maximum" : "0"}
            value={ends[index]}
            onChange={(event) =>
              setEnds(index ? [ends[0], event.target.value] : [event.target.value, ends[1]])
            }
          />
        </div>
      ))}
    </div>
  );
}

function FilterRail() {
  return (
    <aside aria-label="Listing filters" className="sticky top-4 hidden self-start @5xl:block">
      <Card className="max-h-[calc(100dvh-2rem)] gap-0 py-0">
        <Accordion
          multiple
          defaultValue={["Listing type", "Options", "Category", "Price", "Condition"]}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-2"
        >
          <FilterSection title="Listing type">
            <CheckRows
              name="Listing type"
              options={[
                ["For sale", true],
                ["Trade", true],
                ["Free", true],
              ]}
            />
          </FilterSection>
          <FilterSection title="Options">
            <CheckRows
              name="Options"
              options={[
                ["Open to offers", false],
                ["Price dropped", false],
              ]}
            />
          </FilterSection>
          <FilterSection title="Category">
            {/* Gap: single-choice list with a selected row. */}
            <div className="-mx-2 grid">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant="ghost"
                  aria-pressed={category === "Lighting"}
                  className="h-auto min-h-8 justify-start px-2 font-normal aria-pressed:bg-primary/10 aria-pressed:font-semibold aria-pressed:text-primary"
                >
                  {category}
                </Button>
              ))}
            </div>
          </FilterSection>
          <FilterSection title="Price">
            <PriceFilter />
          </FilterSection>
          <FilterSection title="Condition">
            <CheckRows
              name="Condition"
              options={[
                ["Factory sealed", false],
                ["New / unused", false],
                ["Like new", false],
                ["Good", false],
                ["Fair", false],
                ["For parts", false],
              ]}
            />
          </FilterSection>
        </Accordion>
        <div className="flex shrink-0 border-t border-border p-4">
          <Button variant="outline">Clear filters</Button>
        </div>
      </Card>
    </aside>
  );
}

// ---- Results ---------------------------------------------------------------------------------

function ResultsEnd() {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 text-sm text-muted-foreground">
      <p>End of results</p>
      <a href="#" className={cn(textLink, "min-h-11")}>
        Clear filters
      </a>
      <a href="#" className={cn(textLink, "min-h-11")}>
        Get alerts
      </a>
    </div>
  );
}

function EmptyResults() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchIcon />
        </EmptyMedia>
        <EmptyTitle>Nothing matches this search yet.</EmptyTitle>
        <EmptyDescription>Filters on: {appliedFilters.join(", ")}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Clear filters</Button>
        <div className="flex flex-wrap justify-center gap-x-4">
          <a href="#" className={cn(textLink, "min-h-11")}>
            Get an alert when one is listed
          </a>
          <a href="#" className={cn(textLink, "min-h-11")}>
            Post a wanted request
          </a>
        </div>
      </EmptyContent>
    </Empty>
  );
}

const resultsGrid =
  "grid grid-cols-1 items-start gap-[18px] @min-[19rem]:grid-cols-2 @3xl:grid-cols-[repeat(auto-fill,minmax(224px,1fr))] @3xl:gap-5 @7xl:grid-cols-5 @min-[96rem]:grid-cols-6";

type View = "results" | "empty" | "loading";

function Results({ view }: { view: View }) {
  const loading = view === "loading";
  return (
    <div className="relative min-w-0">
      {loading && (
        <div className="pointer-events-none absolute inset-x-0 top-[min(50%,28vh)] z-10 flex -translate-y-1/2 justify-center">
          <Spinner aria-label="Loading marketplace listings" className="size-6 text-primary" />
        </div>
      )}
      <div aria-busy={loading} className={cn("space-y-4", loading && "opacity-40")}>
        <div className={resultsGrid}>
          {view === "results" &&
            listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          {loading && Array.from({ length: 8 }, (_, index) => <ListingCardLoading key={index} />)}
        </div>
        {view === "results" && <ResultsEnd />}
        {view === "empty" && <EmptyResults />}
      </div>
    </div>
  );
}

// ---- Page ------------------------------------------------------------------------------------

function MarketplaceListingPage({ view = "results" }: { view?: View }) {
  const count = { results: "8 listings", empty: "0 listings", loading: undefined }[view];
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <div className="@container">
      <div className="mx-auto flex min-h-svh w-full max-w-[90rem] flex-col px-4 pt-4 @min-[40rem]:px-6 @5xl:px-8 @5xl:pb-8">
        <CommunityHeader />
        <main className="mt-6 w-full flex-1">
          <section className="space-y-2">
            <ResultsHeading count={count} headingRef={heading} />
            <div className="min-w-0 space-y-2">
              <Toolbar />
              <AppliedFilters headingRef={heading} />
              <div className="grid min-w-0 items-start gap-4 @5xl:grid-cols-[240px_minmax(0,1fr)]">
                <FilterRail />
                <Results view={view} />
              </div>
            </div>
          </section>
        </main>
        <footer className="mt-8 flex w-full flex-wrap justify-between gap-x-4 border-t border-border/70 py-2 text-sm text-muted-foreground">
          <a href="#" className="min-h-11 content-center no-underline hover:text-foreground">
            Contact
          </a>
          <a href="#" className="min-h-11 content-center no-underline hover:text-foreground">
            Membership
          </a>
          <a href="#" className="min-h-11 content-center no-underline hover:text-foreground">
            Community
          </a>
        </footer>
        <MobileDock />
      </div>
    </div>
  );
}

const meta = {
  title: "Examples/Marketplace listing page",
  component: MarketplaceListingPage,
  parameters: { layout: "fullscreen" },
  // The product's own brand and glass; the theme toolbar switches light and dark.
  globals: { brand: "perkcord" },
} satisfies Meta<typeof MarketplaceListingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// A phone-width frame: the page lays out from its own width, so this is the 390px layout.
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-[390px]">
        <Story />
      </div>
    ),
  ],
};

export const EmptyResultsView: Story = { name: "Empty results", args: { view: "empty" } };

export const Loading: Story = { args: { view: "loading" } };

export const ListingChecks: Story = {
  tags: ["!dev", "!autodocs"],
  decorators: [
    (Story) => (
      <div className="overflow-hidden">
        <div data-testid="page-frame">
          <Story />
        </div>
      </div>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const frame = canvas.getByTestId("page-frame");
    const cards = Array.from(frame.querySelectorAll<HTMLElement>('[data-slot="card"]:has(h3 a)'));
    await expect(cards).toHaveLength(listings.length);
    for (const [width, columns] of [
      [1536, 6],
      [1280, 5],
      [288, 1],
      [390, 2],
    ]) {
      frame.style.width = width + "px";
      // Hover raises a card visually without moving it to another grid row.
      const top = cards[0].offsetTop;
      await expect(cards.filter((card) => card.offsetTop === top)).toHaveLength(columns);
      await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth + 1);
      // A longer price note or the next seller's footer must not stretch a short listing.
      await expect(cards[0].offsetHeight).toBeLessThan(cards[5].offsetHeight);
    }
    const listingLink = within(cards[0]).getByRole("link", { name: listings[0].title });
    const doc = frame.ownerDocument;
    cards[0].scrollIntoView({ block: "center" });
    const media = cards[0].getBoundingClientRect();
    await expect(
      doc.elementFromPoint(media.left + media.width / 2, media.top + media.width / 3)?.closest("a"),
    ).toBe(listingLink);
    await expect(within(cards[0]).getAllByRole("link")).toHaveLength(1);
    await expect(within(cards[0]).getAllByRole("button")).toHaveLength(1);
    const photo = within(cards[0]).getByTestId("listing-media");
    const placeholder = within(cards[1]).getByTestId("listing-media");
    await expect(within(placeholder).getByText("No photo")).toBeVisible();
    await expect(photo.offsetHeight).toBe(Math.round((photo.offsetWidth * 3) / 4));
    await expect(placeholder.offsetHeight).toBe(photo.offsetHeight);
    const seller = within(cards[6]).getByRole("link", { name: "Example Member" });
    seller.scrollIntoView({ block: "center" });
    const box = seller.getBoundingClientRect();
    await expect(
      doc.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest("a"),
    ).toBe(seller);
    const condition = within(cards[0]).getByRole("button", { name: "Item condition: Like new" });
    condition.scrollIntoView({ block: "center" });
    const control = condition.getBoundingClientRect();
    await expect(
      doc
        .elementFromPoint(control.x + control.width / 2, control.y + control.height / 2)
        ?.closest("button"),
    ).toBe(condition);
    await userEvent.click(condition);
    await userEvent.unhover(condition);
    const popup = () => doc.querySelector('[data-slot="tooltip-content"]');
    await waitFor(() => expect(popup()).toHaveTextContent("Like new"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(popup()).toBeNull());
  },
};
