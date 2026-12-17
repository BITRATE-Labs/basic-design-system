"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  FilterChipGroup,
  useFilterChip,
  useClearFilters,
} from "@/components/ui/filter-chip-group"

function FilterChips({
  className,
  ...props
}: React.ComponentProps<typeof FilterChipGroup>) {
  return (
    <FilterChipGroup
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-1.5 outline-none",
        className
      )}
      {...props}
    />
  )
}

// One applied filter. The whole chip is the remove button, as in Perkcord: Enter, Space,
// Backspace or Delete removes it.
function FilterChip({
  label,
  onRemove,
  className,
  onKeyDown,
  onBlur,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> & {
  label: string
  onRemove: () => void
}) {
  const chip = useFilterChip(label, onRemove)

  return (
    <Button
      {...chip}
      variant="secondary"
      size="sm"
      className={cn(
        "max-w-full min-w-0 shrink bg-muted text-foreground hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_8%)]",
        className
      )}
      onBlur={(event) => {
        chip.onBlur(event)
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        chip.onKeyDown(event)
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
  const clear = useClearFilters(onClear)
  return (
    <Button
      {...clear}
      variant="link"
      size="sm"
      className={cn("px-1", className)}
      {...props}
    >
      {children}
    </Button>
  )
}

export { FilterChips, FilterChip, FilterChipsClear }
