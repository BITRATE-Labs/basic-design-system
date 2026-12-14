import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { TabsList, TabsTrigger } from "./tabs.js";
declare function SlidingTabsList({ className, children, ...props }: Omit<React.ComponentProps<typeof TabsList>, "variant">): React.JSX.Element;
declare function SlidingTabsTrigger({ className, children, ...props }: React.ComponentProps<typeof TabsTrigger>): React.JSX.Element;
declare function SlidingNav({ className, children, ...props }: React.ComponentProps<"nav">): React.JSX.Element;
declare function SlidingNavLink({ active, className, children, render, ...props }: useRender.ComponentProps<"a"> & {
    active?: boolean;
}): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
export { SlidingTabsList, SlidingTabsTrigger, SlidingNav, SlidingNavLink };
