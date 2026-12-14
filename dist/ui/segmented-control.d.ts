import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { type VariantProps } from "class-variance-authority";
type SegmentedControlOption = {
    value: string;
    label: React.ReactNode;
    /** Share of the track, as a grid fr (default 1), for a long label beside a short one. */
    weight?: number;
    disabled?: boolean;
};
declare const segmentedControlLabelVariants: (props?: ({
    size?: "default" | "sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function SegmentedControl({ legend, options, size, value, defaultValue, onValueChange, disabled, className, ...props }: Omit<RadioGroupPrimitive.Props<string>, "children" | "className" | "aria-label" | "aria-labelledby"> & VariantProps<typeof segmentedControlLabelVariants> & {
    /** The visible group label; the small size keeps it for screen readers only. */
    legend: React.ReactNode;
    options: readonly SegmentedControlOption[];
    className?: string;
}): React.JSX.Element;
export { SegmentedControl, segmentedControlLabelVariants, type SegmentedControlOption };
