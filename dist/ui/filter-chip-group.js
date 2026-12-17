"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
const FilterChipsContext = React.createContext(null);
// The applied-filter row. It owns the polite announcement and where focus goes after a chip
// or the whole row is removed, so keep it mounted when the last chip goes: its live region
// has to be in the page before the message changes.
function FilterChipGroup({ ref: forwardedRef, children, emptyFocusRef, "aria-label": ariaLabel = "Applied filters", "aria-labelledby": labelledBy, ...props }) {
    const ref = React.useRef(null);
    React.useImperativeHandle(forwardedRef, () => ref.current, []);
    const [message, setMessage] = React.useState("");
    // A conditional Clear button renders false when the last chip goes.
    const hasControls = React.Children.toArray(children).length > 0;
    const context = React.useMemo(() => ({
        removed(chip, nextMessage) {
            const group = ref.current;
            if (!group)
                return;
            setMessage(nextMessage);
            if (!chip) {
                const target = emptyFocusRef?.current ?? group;
                target.focus();
                // Clearing filters can remove a heading above the target and shift it off screen.
                return () => {
                    if (target.isConnected &&
                        target.ownerDocument.activeElement === target) {
                        target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
                    }
                };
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
    return (_jsx(FilterChipsContext.Provider, { value: context, children: _jsxs("div", { ref: ref, role: hasControls ? "group" : undefined, "aria-label": hasControls ? ariaLabel : undefined, "aria-labelledby": hasControls ? labelledBy : undefined, tabIndex: -1, "data-slot": "filter-chips", ...props, children: [children, _jsx("span", { role: "status", className: "sr-only", children: message })] }) }));
}
function useFocusAfterRemoval() {
    // A button can unmount without its group rendering again. By the time this
    // cleanup runs, every chip removed in the same commit has left the DOM.
    const restoreRef = React.useRef(undefined);
    React.useEffect(() => () => {
        restoreRef.current?.();
    }, []);
    return restoreRef;
}
// Native buttons and the styled Button share the same keyboard and focus behavior.
function useFilterChip(label, onRemove) {
    const context = React.useContext(FilterChipsContext);
    const restoreRef = useFocusAfterRemoval();
    function remove(chip) {
        restoreRef.current = context?.removed(chip, `${label} filter removed`);
        onRemove();
    }
    return {
        "data-slot": "filter-chip",
        "aria-label": `Remove filter: ${label}`,
        onClick(event) {
            remove(event.currentTarget);
        },
        onBlur(event) {
            const button = event.currentTarget;
            // Detaching a focused button can fire blur before it leaves the DOM.
            // A blur while it stays mounted means the user has moved on.
            queueMicrotask(() => {
                if (button.isConnected)
                    restoreRef.current = undefined;
            });
        },
        onKeyDown(event) {
            if (!event.defaultPrevented &&
                (event.key === "Backspace" || event.key === "Delete")) {
                event.preventDefault();
                remove(event.currentTarget);
            }
        },
    };
}
function useClearFilters(onClear) {
    const context = React.useContext(FilterChipsContext);
    const restoreRef = useFocusAfterRemoval();
    return {
        "data-slot": "filter-chips-clear",
        onClick() {
            restoreRef.current = context?.removed(null, "All filters cleared");
            onClear();
        },
    };
}
export { FilterChipGroup, useFilterChip, useClearFilters };
