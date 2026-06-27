import * as React from "react"
import { cn } from "./utils"

// Text component
export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: "p" | "span" | "div" | "label"
  size?: "xsmall" | "small" | "base" | "large" | "xlarge"
  weight?: "normal" | "plus"
  leading?: "normal" | "compact"
}

const Text = React.forwardRef<HTMLElement, TextProps>(
  (
    {
      className,
      as: Component = "p",
      size = "base",
      weight = "normal",
      leading = "normal",
      children,
      ...props
    },
    ref
  ) => {
    return (
      <Component
        ref={ref as any}
        className={cn(
          "text-gray-700",
          size === "xsmall" && "text-xs",
          size === "small" && "text-sm",
          size === "base" && "text-base",
          size === "large" && "text-lg",
          size === "xlarge" && "text-xl",
          weight === "plus" && "font-medium",
          leading === "compact" && "leading-tight",
          className
        )}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
Text.displayName = "Text"

export { Text }
