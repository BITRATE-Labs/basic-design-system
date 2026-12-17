import * as React from "react";
import { Button } from "./button.js";
import { FilterChipGroup } from "./filter-chip-group.js";
declare function FilterChips({ className, ...props }: React.ComponentProps<typeof FilterChipGroup>): React.JSX.Element;
declare function FilterChip({ label, onRemove, className, onKeyDown, onBlur, ...props }: Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> & {
    label: string;
    onRemove: () => void;
}): React.JSX.Element;
declare function FilterChipsClear({ onClear, className, children, ...props }: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
    onClear: () => void;
}): React.JSX.Element;
export { FilterChips, FilterChip, FilterChipsClear };
