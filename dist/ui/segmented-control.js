"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import { RadioGroup, RadioGroupItem } from "./radio-group.js";
const segmentedControlLabelVariants = cva("flex items-center justify-center gap-1 rounded-lg px-1 text-center font-semibold text-muted-foreground peer-data-checked:text-foreground peer-focus-visible:outline-(length:--focus-ring-width) peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-(--focus-ring-color,var(--ring)) peer-[:hover:not([data-disabled])]:bg-primary/10 peer-data-disabled:opacity-50", {
    variants: {
        size: {
            default: "min-h-11 text-sm sm:px-2",
            sm: "min-h-7 text-xs whitespace-nowrap",
        },
    },
    defaultVariants: {
        size: "default",
    },
});
function SegmentedControl({ legend, options, size = "default", value, defaultValue, onValueChange, disabled, className, ...props }) {
    const id = React.useId();
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const current = value !== undefined ? value : uncontrolled;
    const weights = options.map(({ weight = 1 }) => weight);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const index = options.findIndex((option) => option.value === current);
    const start = weights.slice(0, Math.max(0, index)).reduce((sum, weight) => sum + weight, 0);
    return (_jsxs("div", { "data-slot": "segmented-control", "data-size": size, "data-disabled": disabled ? "" : undefined, className: cn("min-w-0 data-disabled:opacity-75", className), children: [_jsx("span", { id: `${id}-legend`, "data-slot": "segmented-control-legend", className: size === "sm" ? "sr-only" : "mb-2 block text-sm font-medium text-muted-foreground", children: legend }), _jsx("div", { "data-slot": "segmented-control-track", className: "rounded-lg border border-border bg-muted/50 p-0.5", children: _jsxs(RadioGroup, { ...props, "aria-labelledby": `${id}-legend`, disabled: disabled, value: current ?? null, onValueChange: (next, details) => {
                        setUncontrolled(next);
                        onValueChange?.(next, details);
                    }, className: "relative isolate grid gap-0", style: {
                        gridTemplateColumns: weights.map((weight) => `minmax(0,${weight}fr)`).join(" "),
                    }, children: [_jsx("span", { "aria-hidden": "true", "data-slot": "segmented-control-thumb", hidden: index < 0, className: "pointer-events-none absolute inset-y-0 -z-10 rounded-lg bg-primary/15 ring-1 ring-primary/30 motion-safe:transition-[inset-inline-start,width] motion-safe:duration-(--duration-indicator) motion-safe:ease-indicator contrast-more:ring-primary forced-colors:border-2 forced-colors:border-[CanvasText] forced-colors:bg-transparent forced-colors:forced-color-adjust-none", style: {
                                insetInlineStart: `${(100 * start) / total}%`,
                                width: `${(100 * (weights[index] ?? 0)) / total}%`,
                            } }), options.map((option, i) => (_jsxs("div", { "data-slot": "segmented-control-segment", className: "relative min-w-0", children: [_jsx(RadioGroupItem, { value: option.value, disabled: option.disabled, "aria-labelledby": `${id}-${i}`, className: "absolute inset-0 z-10 m-0 size-full cursor-pointer rounded-lg border-0 opacity-0 after:inset-0 data-disabled:cursor-not-allowed" }), _jsx("span", { id: `${id}-${i}`, "data-slot": "segmented-control-label", className: segmentedControlLabelVariants({ size }), children: option.label })] }, option.value)))] }) })] }));
}
export { SegmentedControl, segmentedControlLabelVariants };
