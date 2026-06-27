import { Metadata } from "next"
// ISR - Revalidate every 120 seconds
export const revalidate = 120

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Store | RobotixFunnel",
  description: "Explore all our products: CB radios, antennas, walkie talkies and accessories.",
}

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
    q?: string
    brand?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage(props: Params) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { sortBy, page, q, brand } = searchParams

  try {
    return (
      <StoreTemplate
        sortBy={sortBy}
        page={page}
        countryCode={params.countryCode}
        searchQuery={q}
        brand={brand}
      />
    )
  } catch (e) {
    console.error("StorePage render error:", e)
    return (
      <div className="py-12 content-container text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Store</h1>
        <p className="text-gray-500">Loading products... Please refresh the page.</p>
      </div>
    )
  }
}
