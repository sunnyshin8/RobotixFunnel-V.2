import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "./utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary-100 text-primary-800",
        secondary: "border-transparent bg-gray-100 text-gray-800",
        destructive: "border-transparent bg-red-100 text-red-800",
        outline: "text-gray-700 border-gray-300",
        green: "border-transparent bg-green-100 text-green-800",
        orange: "border-transparent bg-orange-100 text-orange-800",
        red: "border-transparent bg-red-100 text-red-800",
        blue: "border-transparent bg-blue-100 text-blue-800",
        purple: "border-transparent bg-purple-100 text-purple-800",
      },
      size: {
        default: "px-2.5 py-0.5 text-xs",
        sm: "px-2 py-0.5 text-[10px]",
        lg: "px-3 py-1 text-sm",
        "2xsmall": "px-1.5 py-0.5 text-[10px]",
        xsmall: "px-2 py-0.5 text-[11px]",
        small: "px-2.5 py-0.5 text-xs",
        base: "px-3 py-1 text-sm",
        large: "px-4 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  color?: "green" | "orange" | "red" | "blue" | "purple" | "grey"
}

function Badge({ className, variant, size, color, ...props }: BadgeProps) {
  // Map color prop to variant if provided
  const resolvedVariant = color
    ? color === "grey"
      ? "secondary"
      : (color as any)
    : variant

  return (
    <div className={cn(badgeVariants({ variant: resolvedVariant, size }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
