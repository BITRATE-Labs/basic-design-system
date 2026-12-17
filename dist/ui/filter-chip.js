"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "./button.js";
import { FilterChipGroup, useFilterChip, useClearFilters, } from "./filter-chip-group.js";
function FilterChips({ className, ...props }) {
    return (_jsx(FilterChipGroup, { className: cn("flex min-w-0 flex-wrap items-center gap-1.5 outline-none", className), ...props }));
}
// One applied filter. The whole chip is the remove button, as in Perkcord: Enter, Space,
// Backspace or Delete removes it.
function FilterChip({ label, onRemove, className, onKeyDown, onBlur, ...props }) {
    const chip = useFilterChip(label, onRemove);
    return (_jsxs(Button, { ...chip, variant: "secondary", size: "sm", className: cn("max-w-full min-w-0 shrink bg-muted text-foreground hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_8%)]", className), onBlur: (event) => {
            chip.onBlur(event);
            onBlur?.(event);
        }, onKeyDown: (event) => {
            onKeyDown?.(event);
            chip.onKeyDown(event);
        }, ...props, children: [_jsx("span", { className: "min-w-0 truncate", children: label }), _jsx(XIcon, { "data-icon": "inline-end", "aria-hidden": "true", className: "opacity-60 group-hover/button:opacity-100" })] }));
}
// Removes every filter. Focus goes to emptyFocusRef, else the row itself.
function FilterChipsClear({ onClear, className, children = "Clear all", ...props }) {
    const clear = useClearFilters(onClear);
    return (_jsx(Button, { ...clear, variant: "link", size: "sm", className: cn("px-1", className), ...props, children: children }));
}
export { FilterChips, FilterChip, FilterChipsClear };
