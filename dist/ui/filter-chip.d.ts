import * as React from "react";
import { Button } from "./button.js";
declare function FilterChips({ className, children, emptyFocusRef, "aria-label": ariaLabel, ...props }: React.ComponentProps<"div"> & {
    /** Focused after the last chip or Clear all is used, such as the results heading (give it tabIndex={-1}). */
    emptyFocusRef?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element;
declare function FilterChip({ label, onRemove, className, onKeyDown, onBlur, ...props }: Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> & {
    label: string;
    onRemove: () => void;
}): React.JSX.Element;
declare function FilterChipsClear({ onClear, className, children, ...props }: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
    onClear: () => void;
}): React.JSX.Element;
export { FilterChips, FilterChip, FilterChipsClear };
