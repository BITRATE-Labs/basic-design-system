import { Slider as SliderPrimitive } from "@base-ui/react/slider";
declare function Slider({ className, defaultValue, value, min, max, getAriaLabel, ...props }: SliderPrimitive.Root.Props & Pick<SliderPrimitive.Thumb.Props, "getAriaLabel">): import("react").JSX.Element;
export { Slider };
