"use client"

import * as React from "react"
import { useId } from "react"
import { cn } from "@/components/ui/utils"

type FilterRadioGroupProps = {
  title: string
  items: {
    value: string
    label: string
  }[]
  value: any
  handleChange: (...args: any[]) => void
  "data-testid"?: string
}

const FilterRadioGroup = ({
  title,
  items,
  value,
  handleChange,
  "data-testid": dataTestId,
}: FilterRadioGroupProps) => {
  const groupId = useId()

  return (
    <div className="flex gap-x-3 flex-col gap-y-3">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {title}
      </span>
      <div data-testid={dataTestId} role="radiogroup" className="flex flex-col gap-2">
        {items?.map((i) => {
          const isSelected = i.value === value
          const inputId = `${groupId}-${i.value}`
          return (
            <label
              key={i.value}
              htmlFor={inputId}
              className={cn(
                "flex items-center gap-2 cursor-pointer text-sm transition-colors",
                isSelected
                  ? "text-gray-800 font-medium"
                  : "text-gray-500 hover:text-blue-600"
              )}
              data-testid="radio-label"
              data-active={isSelected}
            >
              <input
                type="radio"
                id={inputId}
                name={groupId}
                value={i.value}
                checked={isSelected}
                onChange={() => handleChange(i.value)}
                className="sr-only peer"
              />
              <span
                className={cn(
                  "w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
                  isSelected
                    ? "border-blue-600 bg-blue-600"
                    : "border-gray-300"
                )}
              >
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </span>
              {i.label}
            </label>
          )
        })}
      </div>
    </div>
  )
}

export default FilterRadioGroup
