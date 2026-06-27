"use client"

import React from "react"

export type SortOptions = "created_at" | "price_asc" | "price_desc"

export default function SortProducts({ sortBy, setQueryParams, 'data-testid': dataTestId }: { sortBy: SortOptions; setQueryParams: (name: string, value: string) => void; 'data-testid'?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500">Sort by:</span>
      <select className="border border-gray-300 rounded p-1 text-sm bg-transparent">
        <option value="created_at">Latest Arrivals</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
      </select>
    </div>
  )
}
