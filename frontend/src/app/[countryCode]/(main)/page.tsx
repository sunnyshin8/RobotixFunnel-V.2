import { Metadata } from "next"
// ISR - Revalidate every 300 seconds
export const revalidate = 300

import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import BrandsBar from "@modules/home/components/brands-bar"
import LatestProducts from "@modules/home/components/latest-products"
import PromotionProducts from "@modules/home/components/promotion-products"
import BlogSection from "@modules/home/components/blog-section"
import CategoriesSection from "@modules/home/components/categories-section"
import SuperOfertaSection from "@modules/home/components/super-oferta-section"
import BlogGallery from "@modules/home/components/blog-gallery"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { listProducts } from "@lib/data/products"

// Helper: get stock quantity for a product
function getProductStock(product: any): number {
  const metadata = product.metadata as Record<string, any> | null
  const metadataStock = metadata?.stock_total as number | undefined
  const variant = product.variants?.[0]
  return metadataStock !== undefined ? metadataStock : (variant?.inventory_quantity || 0)
}

// Helper: filter to only products that are in stock
function filterInStock(products: any[]): any[] {
  return products.filter(p => getProductStock(p) > 0)
}

export const metadata: Metadata = {
  title: "RobotixFunnel | CB Radio & Premium Accessories",
  description:
    "Online store specialising in CB radios, antennas, amplifiers and accessories. Top brands: Avanti, PNI, Midland, President. Fast delivery.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  let region: any = null
  let collections: any[] = []
  let latestInStock: any[] = []
  let promotionProducts: any[] = []
  let superOfertaProducts: any[] = []

  try {
    region = await getRegion(countryCode)

    const [collectionsResult, latestResponse, allProductsResponse] = await Promise.all([
      listCollections({ fields: "id, handle, title" }).catch(() => ({ collections: [] })),
      listProducts({ pageParam: 1, queryParams: { limit: 30, order: "-created_at" }, countryCode }).catch(() => ({ response: { products: [] } })),
      listProducts({ pageParam: 1, queryParams: { limit: 50 }, countryCode }).catch(() => ({ response: { products: [] } })),
    ])

    collections = collectionsResult?.collections || []

    // Only show in-stock products on home page, max 15 for bento grid
    latestInStock = filterInStock((latestResponse as any).response?.products || []).slice(0, 15)

    const allProducts = (allProductsResponse as any).response?.products || []

    // Filter for products with sale prices AND in stock
    promotionProducts = filterInStock(allProducts.filter((product: any) => {
      const variant = product.variants?.[0]
      if (!variant?.calculated_price) return false
      const calcPrice = variant.calculated_price as any
      return calcPrice.original_amount && calcPrice.calculated_amount &&
        calcPrice.original_amount > calcPrice.calculated_amount
    })).slice(0, 4)

    // Fetch super oferta products (products with big discounts or marked special) - only in stock
    superOfertaProducts = filterInStock(allProducts.filter((product: any) => {
      const variant = product.variants?.[0]
      if (!variant?.calculated_price) return false
      const calcPrice = variant.calculated_price as any
      if (calcPrice.original_amount && calcPrice.calculated_amount) {
        const discount = ((calcPrice.original_amount - calcPrice.calculated_amount) / calcPrice.original_amount) * 100
        return discount >= 10
      }
      return false
    })).slice(0, 4)
  } catch (e) {
    console.warn("Home: Failed to fetch data from backend, using defaults")
  }

  if (!region) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-gray-500">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Store Loading...</h2>
          <p>The backend service is not available. Please start the backend server.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50">
      <Hero />
      <CategoriesSection />
      <BrandsBar />
      {latestInStock.length > 0 && (
        <LatestProducts products={latestInStock} region={region} />
      )}
      {promotionProducts.length > 0 && (
        <PromotionProducts products={promotionProducts} region={region} />
      )}
      {superOfertaProducts.length > 0 && (
        <SuperOfertaSection products={superOfertaProducts} region={region} />
      )}
      <BlogGallery />
      <div className="py-12">
        <ul className="flex flex-col gap-x-6">
          <FeaturedProducts collections={collections} region={region} />
        </ul>
      </div>
    </div>
  )
}
