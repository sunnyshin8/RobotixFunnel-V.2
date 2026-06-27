import * as React from "react"
import { cn } from "./utils"

// IconBadge: A badge that wraps an icon
export interface IconBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: "green" | "orange" | "red" | "blue" | "purple" | "grey"
}

function IconBadge({ className, color = "grey", children, ...props }: IconBadgeProps) {
  const colorClasses: Record<string, string> = {
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    red: "bg-red-100 text-red-600",
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    grey: "bg-gray-100 text-gray-600",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-md p-1",
        colorClasses[color] || colorClasses.grey,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { IconBadge }
