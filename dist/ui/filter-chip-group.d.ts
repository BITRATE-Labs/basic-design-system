import * as React from "react";
declare function FilterChipGroup({ ref: forwardedRef, children, emptyFocusRef, "aria-label": ariaLabel, "aria-labelledby": labelledBy, ...props }: React.ComponentProps<"div"> & {
    /** Focused after the last chip or Clear all is used, such as the results heading (give it tabIndex={-1}). */
    emptyFocusRef?: React.RefObject<HTMLElement | null>;
}): React.JSX.Element;
declare function useFilterChip(label: string, onRemove: () => void): {
    "data-slot": string;
    "aria-label": string;
    onClick(event: React.MouseEvent<HTMLElement>): void;
    onBlur(event: React.FocusEvent<HTMLElement>): void;
    onKeyDown(event: React.KeyboardEvent<HTMLElement>): void;
};
declare function useClearFilters(onClear: () => void): {
    "data-slot": string;
    onClick(): void;
};
export { FilterChipGroup, useFilterChip, useClearFilters };
