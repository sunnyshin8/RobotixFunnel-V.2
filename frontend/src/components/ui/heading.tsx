import * as React from "react"
import { cn } from "./utils"

// Heading component
export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level = "h2", children, ...props }, ref) => {
    const Component = level
    return (
      <Component
        ref={ref}
        className={cn(
          "font-semibold text-gray-900",
          level === "h1" && "text-3xl",
          level === "h2" && "text-2xl",
          level === "h3" && "text-xl",
          level === "h4" && "text-lg",
          level === "h5" && "text-base",
          level === "h6" && "text-sm",
          className
        )}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
Heading.displayName = "Heading"

export { Heading }
