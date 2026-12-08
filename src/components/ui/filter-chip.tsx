"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

type FilterChipsContextValue = {
  removed: (chip: HTMLElement | null, message: string) => void
}

const FilterChipsContext = React.createContext<FilterChipsContextValue | null>(
  null
)

// The applied-filter row. It owns the polite announcement and where focus goes after a chip
// or the whole row is removed, so keep it mounted when the last chip goes: its live region
// has to be in the page before the message changes.
function FilterChips({
  className,
  children,
  emptyFocusRef,
  "aria-label": ariaLabel = "Applied filters",
  ...props
}: React.ComponentProps<"div"> & {
  /** Focused after the last chip or Clear all is used, such as the results heading (give it tabIndex={-1}). */
  emptyFocusRef?: React.RefObject<HTMLElement | null>
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [message, setMessage] = React.useState("")

  const context = React.useMemo<FilterChipsContextValue>(
    () => ({
      removed(chip, nextMessage) {
        const group = ref.current
        if (!group) return
        const chips = [
          ...group.querySelectorAll<HTMLElement>('[data-slot="filter-chip"]'),
        ]
        const index = chip ? chips.indexOf(chip) : -1
        const neighbour =
          index === -1 ? undefined : (chips[index + 1] ?? chips[index - 1])
        const target =
          neighbour ??
          emptyFocusRef?.current ??
          (chip &&
            group.querySelector<HTMLElement>(
              '[data-slot="filter-chips-clear"]'
            )) ??
          group
        target.focus()
        setMessage(nextMessage)
      },
    }),
    [emptyFocusRef]
  )

  return (
    <FilterChipsContext.Provider value={context}>
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        tabIndex={-1}
        data-slot="filter-chips"
        className={cn(
          "flex min-w-0 flex-wrap items-center gap-1.5 outline-none",
          className
        )}
        {...props}
      >
        {children}
        <span role="status" className="sr-only">
          {message}
        </span>
      </div>
    </FilterChipsContext.Provider>
  )
}

// One applied filter. The whole chip is the remove button, as in Perkcord: Enter, Space,
// Backspace or Delete removes it.
function FilterChip({
  label,
  onRemove,
  className,
  onKeyDown,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> & {
  label: string
  onRemove: () => void
}) {
  const context = React.useContext(FilterChipsContext)

  function remove(chip: HTMLElement) {
    context?.removed(chip, `${label} filter removed`)
    onRemove()
  }

  return (
    <Button
      data-slot="filter-chip"
      variant="secondary"
      size="sm"
      aria-label={`Remove filter: ${label}`}
      className={cn(
        "max-w-full min-w-0 shrink bg-muted text-foreground hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_8%)]",
        className
      )}
      onClick={(event) => remove(event.currentTarget)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (
          !event.defaultPrevented &&
          (event.key === "Backspace" || event.key === "Delete")
        ) {
          event.preventDefault()
          remove(event.currentTarget)
        }
      }}
      {...props}
    >
      <span className="min-w-0 truncate">{label}</span>
      <XIcon
        data-icon="inline-end"
        aria-hidden="true"
        className="opacity-60 group-hover/button:opacity-100"
      />
    </Button>
  )
}

// Removes every filter. Focus goes to emptyFocusRef, else the row itself.
function FilterChipsClear({
  onClear,
  className,
  children = "Clear all",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  onClear: () => void
}) {
  const context = React.useContext(FilterChipsContext)
  return (
    <Button
      data-slot="filter-chips-clear"
      variant="link"
      size="sm"
      className={cn("px-1", className)}
      onClick={() => {
        context?.removed(null, "All filters cleared")
        onClear()
      }}
      {...props}
    >
      {children}
    </Button>
  )
}

export { FilterChips, FilterChip, FilterChipsClear }
