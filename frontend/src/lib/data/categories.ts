import { sdk } from "@lib/config"
import { HttpTypes } from "@/types/types-compat"
import { getCacheOptions } from "./cookies"

export const listCategories = async (query?: Record<string, any>) => {
  try {
    const next = {
      ...(await getCacheOptions("categories")),
      revalidate: 600,
    }

    const limit = query?.limit || 100

    const { product_categories } = await sdk.client
      .fetch<{ product_categories: HttpTypes.StoreProductCategory[] }>(
        "/store/product-categories",
        {
          query: {
            fields:
              "id,name,handle,description,metadata,parent_category_id,*category_children,*category_children.metadata",
            limit,
            ...query,
          },
          next,
        }
      )
    return product_categories
  } catch (e) {
    console.warn("listCategories: backend unreachable, returning []")
    return []
  }
}

export const getCategoryByHandle = async (categoryHandle: string[]) => {
  const handle = `${categoryHandle.join("/")}`

  const next = {
    ...(await getCacheOptions("categories")),
    revalidate: 600, // Cache for 10 minutes
  }

  return sdk.client
    .fetch<HttpTypes.StoreProductCategoryListResponse>(
      `/store/product-categories`,
      {
        query: {
          fields: "*category_children, *products",
          handle,
        },
        next,
        // Use default cache with revalidation
      }
    )
    .then(({ product_categories }) => product_categories[0])
}
