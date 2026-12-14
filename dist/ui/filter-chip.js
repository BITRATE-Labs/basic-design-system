"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "./button.js";
const FilterChipsContext = React.createContext(null);
// The applied-filter row. It owns the polite announcement and where focus goes after a chip
// or the whole row is removed, so keep it mounted when the last chip goes: its live region
// has to be in the page before the message changes.
function FilterChips({ className, children, emptyFocusRef, "aria-label": ariaLabel = "Applied filters", ...props }) {
    const ref = React.useRef(null);
    const [message, setMessage] = React.useState("");
    const context = React.useMemo(() => ({
        removed(chip, nextMessage) {
            const group = ref.current;
            if (!group)
                return;
            setMessage(nextMessage);
            if (!chip) {
                const target = emptyFocusRef?.current ?? group;
                target.focus();
                return;
            }
            const chips = [
                ...group.querySelectorAll('[data-slot="filter-chip"]'),
            ];
            const index = chips.indexOf(chip);
            // A category and its subcategory can disappear together, in either order.
            const neighbours = [
                ...chips.slice(index + 1),
                ...chips.slice(0, index).reverse(),
            ];
            return () => {
                const { activeElement, body } = group.ownerDocument;
                if (!group.isConnected || activeElement !== body)
                    return;
                const target = neighbours.find((node) => group.contains(node)) ??
                    emptyFocusRef?.current ??
                    group.querySelector('[data-slot="filter-chips-clear"]') ??
                    group;
                target.focus();
            };
        },
    }), [emptyFocusRef]);
    return (_jsx(FilterChipsContext.Provider, { value: context, children: _jsxs("div", { ref: ref, role: "group", "aria-label": ariaLabel, tabIndex: -1, "data-slot": "filter-chips", className: cn("flex min-w-0 flex-wrap items-center gap-1.5 outline-none", className), ...props, children: [children, _jsx("span", { role: "status", className: "sr-only", children: message })] }) }));
}
// One applied filter. The whole chip is the remove button, as in Perkcord: Enter, Space,
// Backspace or Delete removes it.
function FilterChip({ label, onRemove, className, onKeyDown, onBlur, ...props }) {
    const context = React.useContext(FilterChipsContext);
    // The chip can unmount without its group rendering again. By the time this
    // cleanup runs, every chip removed in the same commit has left the DOM.
    const restore = React.useRef(undefined);
    React.useEffect(() => () => {
        restore.current?.();
    }, []);
    function remove(chip) {
        restore.current = context?.removed(chip, `${label} filter removed`);
        onRemove();
    }
    return (_jsxs(Button, { "data-slot": "filter-chip", variant: "secondary", size: "sm", "aria-label": `Remove filter: ${label}`, className: cn("max-w-full min-w-0 shrink bg-muted text-foreground hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_8%)]", className), onClick: (event) => remove(event.currentTarget), onBlur: (event) => {
            const button = event.currentTarget;
            // Detaching a focused button can fire blur before it leaves the DOM.
            // A blur while it stays mounted means the user has moved on.
            queueMicrotask(() => {
                if (button.isConnected)
                    restore.current = undefined;
            });
            onBlur?.(event);
        }, onKeyDown: (event) => {
            onKeyDown?.(event);
            if (!event.defaultPrevented &&
                (event.key === "Backspace" || event.key === "Delete")) {
                event.preventDefault();
                remove(event.currentTarget);
            }
        }, ...props, children: [_jsx("span", { className: "min-w-0 truncate", children: label }), _jsx(XIcon, { "data-icon": "inline-end", "aria-hidden": "true", className: "opacity-60 group-hover/button:opacity-100" })] }));
}
// Removes every filter. Focus goes to emptyFocusRef, else the row itself.
function FilterChipsClear({ onClear, className, children = "Clear all", ...props }) {
    const context = React.useContext(FilterChipsContext);
    return (_jsx(Button, { "data-slot": "filter-chips-clear", variant: "link", size: "sm", className: cn("px-1", className), onClick: () => {
            context?.removed(null, "All filters cleared");
            onClear();
        }, ...props, children: children }));
}
export { FilterChips, FilterChip, FilterChipsClear };
