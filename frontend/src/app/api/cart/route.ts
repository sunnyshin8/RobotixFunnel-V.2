import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const cartId = cookieStore.get('_rf_cart_id')?.value
    const token = cookieStore.get('_rf_jwt')?.value

    if (!cartId) {
      return NextResponse.json({ cart: null })
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const fields = '*items, *region, *items.product, *items.variant, *items.thumbnail, *items.metadata, +items.total, *promotions, +shipping_methods.name, *payment_collection'
    
    const res = await fetch(
      `${BACKEND_URL}/store/carts/${cartId}?fields=${encodeURIComponent(fields)}`,
      { headers, cache: 'no-store' }
    )

    if (!res.ok) {
      return NextResponse.json({ cart: null })
    }

    const data = await res.json()
    return NextResponse.json({ cart: data.cart || null })
  } catch {
    return NextResponse.json({ cart: null })
  }
}
