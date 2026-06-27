import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001"

export async function GET(req: NextRequest) {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "Accept": "application/json",
    }
    
    const response = await fetch(
      `${BACKEND_URL}/store/product-categories?include_descendants_tree=true&include_ancestors_tree=false&limit=200`,
      {
        method: "GET",
        headers,
        next: { revalidate: 300 },
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to fetch categories: ${response.status}`)
    }
    
    const data = await response.json()
    
    return NextResponse.json(data)
  } catch (error) {
    console.error("Categories API Error:", error)
    return NextResponse.json(
      { error: "Failed to fetch categories", product_categories: [] },
      { status: 500 }
    )
  }
}
