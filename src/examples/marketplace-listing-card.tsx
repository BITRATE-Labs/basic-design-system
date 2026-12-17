import { useState, type ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// ---- Invented content --------------------------------------------------------------------

type Shape = "lamp" | "shelf" | "pair" | "shade" | "clip" | "base" | "none";

type Listing = {
  id: string;
  title: string;
  price?: string;
  trade?: boolean;
  openToTrades?: boolean;
  wants?: string;
  parts?: string;
  condition: string;
  seller?: string;
  rating?: { figure: string; count: number };
  exchanges?: number;
  shape: Shape;
};

export const listings: Listing[] = [
  {
    id: "1",
    title: "Brass desk lamp with linen shade",
    price: "$45",
    condition: "Like new",
    shape: "lamp",
  },
  {
    id: "5",
    title: "Floor lamp with dimmer",
    price: "$85",
    condition: "Fair",
    shape: "none",
  },
  {
    id: "8",
    title: "Clip-on work lamp",
    price: "Free",
    condition: "Like new",
    shape: "clip",
  },
  {
    id: "4",
    title: "Pendant lamp shade, unused",
    price: "$25",
    condition: "Factory sealed",
    shape: "shade",
  },
  {
    id: "7",
    title: "Oak bookshelf with a built-in reading lamp",
    price: "$120",
    openToTrades: true,
    condition: "Good",
    shape: "shelf",
  },
  {
    id: "6",
    title: "Lamp base, needs rewiring",
    price: "$15",
    parts: "Wiring",
    condition: "For parts",
    shape: "base",
  },
  {
    id: "2",
    title: "Pair of ceramic table lamps, matching bases and spare bulbs",
    price: "$60",
    condition: "Good",
    seller: "Example Member",
    rating: { figure: "4.7", count: 5 },
    shape: "pair",
  },
  {
    id: "3",
    title: "Folding reading lamp",
    trade: true,
    wants: "Looking for a small wool rug or a side table",
    condition: "Good",
    seller: "Placeholder Trader",
    exchanges: 3,
    shape: "clip",
  },
];

// ---- Listing card (gap) ------------------------------------------------------------------

// Gap: photo placeholders. Flat shapes in the brand's own colours, no real images.
function PhotoPlaceholder({ shape }: { shape: Shape }) {
  if (shape === "none")
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-linear-to-br from-muted/60 to-card text-xs text-muted-foreground">
        <svg
          aria-hidden="true"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-45"
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="m3 17 5-5 4 4 4-6 5 7" />
        </svg>
        No photo
      </div>
    );
  const art: Record<Exclude<Shape, "none">, ReactNode> = {
    lamp: (
      <>
        <path d="M44 22h32l10 26H34Z" className="fill-primary/45" />
        <rect x="58" y="48" width="4" height="30" className="fill-foreground/40" />
        <rect x="42" y="78" width="36" height="6" rx="3" className="fill-foreground/40" />
      </>
    ),
    pair: (
      <>
        <ellipse cx="38" cy="58" rx="16" ry="20" className="fill-primary/35" />
        <ellipse cx="82" cy="58" rx="16" ry="20" className="fill-primary/35" />
        <path d="M26 22h24l6 16H20ZM70 22h24l6 16H64Z" className="fill-foreground/30" />
      </>
    ),
    clip: (
      <>
        <circle cx="74" cy="34" r="14" className="fill-primary/40" />
        <path d="M70 44 44 70" strokeWidth="5" className="stroke-foreground/40" />
        <rect x="30" y="68" width="28" height="12" rx="4" className="fill-foreground/35" />
      </>
    ),
    shade: (
      <>
        <path d="M60 14v14" strokeWidth="2" className="stroke-foreground/40" />
        <path d="M36 66a24 38 0 0 1 48 0Z" className="fill-primary/40" />
      </>
    ),
    base: (
      <>
        <rect x="52" y="28" width="16" height="44" rx="6" className="fill-foreground/35" />
        <rect x="38" y="72" width="44" height="10" rx="4" className="fill-primary/40" />
      </>
    ),
    shelf: (
      <>
        <rect
          x="30"
          y="16"
          width="60"
          height="70"
          rx="2"
          className="fill-none stroke-foreground/40"
          strokeWidth="4"
        />
        <path d="M30 40h60M30 63h60" strokeWidth="4" className="stroke-foreground/40" />
        <circle cx="76" cy="30" r="6" className="fill-primary/50" />
      </>
    ),
  };
  return (
    <div className="h-full bg-linear-to-br from-secondary to-muted">
      <svg aria-hidden="true" viewBox="0 0 120 90" className="size-full">
        {art[shape]}
      </svg>
    </div>
  );
}

function Price({ listing }: { listing: Listing }) {
  return (
    <>
      {listing.price && (
        <p className="mt-2 text-sm leading-5 font-semibold whitespace-nowrap text-primary tabular-nums">
          {listing.price}
        </p>
      )}
      {listing.openToTrades && (
        <p className="mt-2 text-xs font-semibold text-primary">Open to trades</p>
      )}
      {listing.wants && (
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">{listing.wants}</p>
      )}
      {listing.parts && (
        <p className="mt-2 text-sm font-semibold text-destructive-soft-foreground">
          Parts only: {listing.parts}
        </p>
      )}
    </>
  );
}

function SellerLine({ listing }: { listing: Listing }) {
  if (!listing.seller) return null;
  const initial = listing.seller.charAt(0);
  // A card narrower than 15rem puts the rating on its own line under the name, as Perkcord does;
  // reserve that space only within an existing seller footer.
  return (
    <div className="@container/seller relative z-10 mt-auto">
      <div className="flex min-w-0 items-center justify-between gap-2 border-t border-border px-3 py-2 text-xs text-muted-foreground @max-[15rem]/seller:flex-wrap">
        <span className="flex min-w-0 items-center gap-2">
          <Avatar>
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
          <a href="#" className="truncate text-foreground no-underline hover:underline">
            {listing.seller}
          </a>
        </span>
        <span className="shrink-0 whitespace-nowrap tabular-nums @max-[15rem]/seller:-mt-2 @max-[15rem]/seller:min-h-[18px] @max-[15rem]/seller:basis-full @max-[15rem]/seller:pl-10">
          {listing.rating ? (
            <>
              <span className="sr-only">
                {`${listing.rating.figure} out of 5 (${listing.rating.count} ratings)`}
              </span>
              <span aria-hidden="true">
                <span className="font-semibold text-foreground">{listing.rating.figure}</span>{" "}
                <span className="text-warning">★</span> ({listing.rating.count})
              </span>
            </>
          ) : listing.exchanges ? (
            `${listing.exchanges} exchanges`
          ) : null}
        </span>
      </div>
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  const [hint, setHint] = useState<"preview" | "pinned" | null>(null);
  return (
    <Card className="group/listing relative gap-0 py-0 transition-[translate] duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none">
      <div
        data-testid="listing-media"
        className="relative aspect-[4/3] overflow-hidden border-b border-border bg-muted"
      >
        <PhotoPlaceholder shape={listing.shape} />
        {listing.trade && (
          <Badge variant="outline" className="absolute end-2 top-2 bg-card">
            Trade
          </Badge>
        )}
      </div>
      <div className="min-w-0 flex-1 px-[11px] pt-[9px] pb-[10px]">
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold">
          {/* The title link covers the card; the condition and seller controls sit above it. */}
          <a
            href="#"
            className="no-underline after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none! focus-visible:after:-outline-offset-2 focus-visible:after:outline-2 focus-visible:after:outline-ring"
          >
            {listing.title}
          </a>
        </h3>
        <Price listing={listing} />
      </div>
      <SellerLine listing={listing} />
      <div className="absolute start-2 top-2 z-20">
        <Tooltip
          open={hint !== null}
          onOpenChange={(open, { reason }) => {
            if (hint === "pinned" && reason === "trigger-hover") return;
            setHint(open ? "preview" : null);
          }}
        >
          <TooltipTrigger
            closeOnClick={false}
            onClick={() => setHint(hint === "pinned" ? null : "pinned")}
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="group/condition size-[1.75rem] cursor-help rounded-full border-0 bg-transparent! text-foreground pointer-coarse:size-[44px]"
              />
            }
            aria-label={`Item condition: ${listing.condition}`}
          >
            <span className="inline-grid size-7 max-h-[32px] max-w-[32px] shrink-0 place-items-center rounded-full border border-border bg-card shadow-sm group-hover/condition:border-primary">
              <ConditionIcon condition={listing.condition} />
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">{listing.condition}</TooltipContent>
        </Tooltip>
      </div>
    </Card>
  );
}

const conditionPaths: Record<string, string> = {
  "Factory sealed": "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2",
  "Like new": "M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z",
  Good: "M4 19a10 10 0 1 1 16 0H4ZM11 14a1 1 0 1 0 2 0 1 1 0 1 0-2 0Zm1.8-.8 4.5-4.6M12 3.5V6M4.5 8l1.6 1.2",
  Fair: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12h8",
  "For parts":
    "M14.5 6.5 18 3a5 5 0 0 1-5.9 6.6l-7.6 8a2 2 0 0 0 3 2.7l7.7-8A5 5 0 0 0 21 6l-3.5 3.5-3-3Z",
};

function ConditionIcon({ condition }: { condition: string }) {
  return (
    <svg
      aria-hidden="true"
      className="size-4 max-h-[20px] max-w-[20px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={conditionPaths[condition]} />
    </svg>
  );
}

export function ListingCardLoading() {
  return (
    <Card aria-hidden="true" className="gap-0 py-0">
      <Skeleton className="aspect-[4/3] rounded-none border-b border-border" />
      <div className="px-[11px] pt-[9px] pb-[10px]">
        <div className="min-h-10 space-y-1 pt-1">
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
        <Skeleton className="mt-2 h-5 w-2/5" />
      </div>
      <div className="flex items-center gap-2 border-t border-border px-3 py-2">
        <Skeleton className="size-8 rounded-full" />
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </Card>
  );
}
