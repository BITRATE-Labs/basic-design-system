import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "cn";
function ItemGroup({ className, ...props }) {
    return (_jsx("div", { role: "list", "data-slot": "item-group", className: cn("group/item-group flex w-full flex-col gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2", className), ...props }));
}
export { ItemGroup };
