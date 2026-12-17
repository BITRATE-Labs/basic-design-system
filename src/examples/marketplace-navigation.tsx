import {
  ChevronDownIcon,
  MailIcon,
  MenuIcon,
  MessageSquareIcon,
  PlusIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react";
import { cn } from "cn";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SlidingNav, SlidingNavLink } from "@/components/ui/sliding-tabs";

// ---- Header (gap: site header shell) -----------------------------------------------------

function BrandHomeLink() {
  return (
    <a
      href="#"
      className="flex min-h-11 min-w-0 items-center gap-2 no-underline @max-[19rem]:basis-full @min-[40rem]:gap-3"
    >
      <div
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card text-lg font-semibold text-primary"
      >
        S
      </div>
      <p className="min-w-0 truncate text-sm font-semibold text-foreground @max-[19rem]:whitespace-normal @max-[19rem]:wrap-anywhere @min-[40rem]:text-base">
        Sample community
      </p>
    </a>
  );
}

const siteTabs = ["Marketplace", "Wiki", "Forum", "Membership"];

export function CommunityHeader() {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border-b border-border pb-2 @max-[19rem]:flex @max-[19rem]:flex-wrap @max-[19rem]:justify-end @5xl:grid-cols-[minmax(3.25rem,auto)_minmax(min-content,1fr)_auto] @5xl:gap-x-3 @5xl:pb-3">
      <BrandHomeLink />
      <div className="contents @5xl:flex @5xl:min-w-0 @5xl:items-center @5xl:justify-around @5xl:gap-3">
        <div className="min-w-0 @5xl:w-full @5xl:max-w-64 @5xl:min-w-28">
          <Button
            variant="outline"
            size="icon"
            aria-label="Search the site"
            className="@5xl:hidden"
          >
            <SearchIcon />
          </Button>
          <Button
            variant="outline"
            className="hidden w-full justify-start text-muted-foreground @5xl:inline-flex"
          >
            <SearchIcon />
            Search
            <Kbd className="ms-auto">/</Kbd>
          </Button>
        </div>
        <Sheet>
          <SheetTrigger
            render={<Button variant="outline" size="icon" className="@5xl:hidden" />}
            aria-label="Open community menu"
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Sample community</SheetTitle>
            </SheetHeader>
            <nav aria-label="Community" className="grid gap-1 px-4">
              {siteTabs.map((tab) => (
                <a key={tab} href="#" className={buttonVariants({ variant: "ghost" })}>
                  {tab}
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        {/* The links run 12px into the header's bottom padding, so the indicator sits on the rule. */}
        <div className="hidden @5xl:flex @5xl:min-w-max @5xl:items-center">
          <SlidingNav aria-label="Community" className="-mb-3">
            {siteTabs.map((tab) => (
              <SlidingNavLink
                key={tab}
                href="#"
                active={tab === "Marketplace"}
                className="h-14 pb-3"
              >
                {tab}
              </SlidingNavLink>
            ))}
          </SlidingNav>
        </div>
      </div>
      <div className="hidden @5xl:flex @5xl:items-center @5xl:justify-end @5xl:gap-3">
        <nav aria-label="Marketplace" className="flex items-center gap-1.5">
          <a
            href="#"
            aria-label="Messages"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <MailIcon />
          </a>
          <a href="#" className={buttonVariants()}>
            <PlusIcon data-icon="inline-start" />
            Post item
          </a>
        </nav>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            <Avatar size="sm">
              <AvatarFallback>SM</AvatarFallback>
            </Avatar>
            Sample member
            <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuItem>Account</DropdownMenuItem>
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Saved listings</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

// ---- Phone bottom navigation (gap) -------------------------------------------------------

const dock = [
  { label: "Marketplace", icon: SearchIcon, current: true },
  { label: "Forum", icon: MessageSquareIcon },
  { label: "Post item", icon: PlusIcon, post: true },
  { label: "Messages", icon: MailIcon },
  { label: "Account", icon: UserIcon },
];

export function MobileDock() {
  return (
    <nav
      aria-label="Marketplace"
      className="sticky bottom-0 z-30 -mx-4 mt-8 grid min-h-[3.625rem] grid-cols-5 border-t border-border bg-background px-4 pb-0.5 text-[clamp(0.625rem,2.85vw,0.8125rem)]/tight font-medium @max-[19rem]:static @max-[19rem]:grid-cols-2 @max-[19rem]:gap-1 @min-[40rem]:-mx-6 @5xl:hidden"
    >
      {dock.map(({ label, icon: Icon, current, post }) => (
        <a
          key={label}
          href="#"
          aria-current={current ? "page" : undefined}
          className={cn(
            "flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 self-center rounded-md p-1 no-underline @max-[19rem]:first:col-span-2",
            post
              ? "bg-primary font-semibold text-primary-foreground"
              : "text-foreground hover:bg-secondary aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-primary",
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
          <span className="whitespace-nowrap">{label}</span>
        </a>
      ))}
    </nav>
  );
}
