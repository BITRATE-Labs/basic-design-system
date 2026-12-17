"use client"

import * as React from "react"

type FilterChipsContextValue = {
  removed: (
    chip: HTMLElement | null,
    message: string
  ) => (() => void) | undefined
}

const FilterChipsContext = React.createContext<FilterChipsContextValue | null>(
  null
)

// The applied-filter row. It owns the polite announcement and where focus goes after a chip
// or the whole row is removed, so keep it mounted when the last chip goes: its live region
// has to be in the page before the message changes.
function FilterChipGroup({
  ref: forwardedRef,
  children,
  emptyFocusRef,
  "aria-label": ariaLabel = "Applied filters",
  "aria-labelledby": labelledBy,
  ...props
}: React.ComponentProps<"div"> & {
  /** Focused after the last chip or Clear all is used, such as the results heading (give it tabIndex={-1}). */
  emptyFocusRef?: React.RefObject<HTMLElement | null>
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(forwardedRef, () => ref.current!, [])
  const [message, setMessage] = React.useState("")
  // A conditional Clear button renders false when the last chip goes.
  const hasControls = React.Children.toArray(children).length > 0
  const context = React.useMemo<FilterChipsContextValue>(
    () => ({
      removed(chip, nextMessage) {
        const group = ref.current
        if (!group) return
        setMessage(nextMessage)
        if (!chip) {
          const target = emptyFocusRef?.current ?? group
          target.focus()
          // Clearing filters can remove a heading above the target and shift it off screen.
          return () => {
            if (
              target.isConnected &&
              target.ownerDocument.activeElement === target
            ) {
              target.scrollIntoView?.({ block: "nearest", inline: "nearest" })
            }
          }
        }
        const chips = [
          ...group.querySelectorAll<HTMLElement>('[data-slot="filter-chip"]'),
        ]
        const index = chips.indexOf(chip)
        // A category and its subcategory can disappear together, in either order.
        const neighbours = [
          ...chips.slice(index + 1),
          ...chips.slice(0, index).reverse(),
        ]
        return () => {
          const { activeElement, body } = group.ownerDocument
          if (!group.isConnected || activeElement !== body) return
          const target =
            neighbours.find((node) => group.contains(node)) ??
            emptyFocusRef?.current ??
            group.querySelector<HTMLElement>(
              '[data-slot="filter-chips-clear"]'
            ) ??
            group
          target.focus()
        }
      },
    }),
    [emptyFocusRef]
  )

  return (
    <FilterChipsContext.Provider value={context}>
      <div
        ref={ref}
        role={hasControls ? "group" : undefined}
        aria-label={hasControls ? ariaLabel : undefined}
        aria-labelledby={hasControls ? labelledBy : undefined}
        tabIndex={-1}
        data-slot="filter-chips"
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

function useFocusAfterRemoval() {
  // A button can unmount without its group rendering again. By the time this
  // cleanup runs, every chip removed in the same commit has left the DOM.
  const restoreRef = React.useRef<(() => void) | undefined>(undefined)
  React.useEffect(
    () => () => {
      restoreRef.current?.()
    },
    []
  )
  return restoreRef
}

// Native buttons and the styled Button share the same keyboard and focus behavior.
function useFilterChip(label: string, onRemove: () => void) {
  const context = React.useContext(FilterChipsContext)

  const restoreRef = useFocusAfterRemoval()

  function remove(chip: HTMLElement) {
    restoreRef.current = context?.removed(chip, `${label} filter removed`)
    onRemove()
  }

  return {
    "data-slot": "filter-chip",
    "aria-label": `Remove filter: ${label}`,
    onClick(event: React.MouseEvent<HTMLElement>) {
      remove(event.currentTarget)
    },
    onBlur(event: React.FocusEvent<HTMLElement>) {
      const button = event.currentTarget
      // Detaching a focused button can fire blur before it leaves the DOM.
      // A blur while it stays mounted means the user has moved on.
      queueMicrotask(() => {
        if (button.isConnected) restoreRef.current = undefined
      })
    },
    onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
      if (
        !event.defaultPrevented &&
        (event.key === "Backspace" || event.key === "Delete")
      ) {
        event.preventDefault()
        remove(event.currentTarget)
      }
    },
  }
}

function useClearFilters(onClear: () => void) {
  const context = React.useContext(FilterChipsContext)
  const restoreRef = useFocusAfterRemoval()
  return {
    "data-slot": "filter-chips-clear",
    onClick() {
      restoreRef.current = context?.removed(null, "All filters cleared")
      onClear()
    },
  }
}

export { FilterChipGroup, useFilterChip, useClearFilters }
