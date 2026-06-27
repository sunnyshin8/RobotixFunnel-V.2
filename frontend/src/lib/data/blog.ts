"use server"

import { Pool } from "pg"

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "robotixfunnel",
  user: process.env.DB_USER || "robotix",
  password: process.env.DB_PASSWORD || "robotix",
  ssl: false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

/**
 * Actual blog_posts columns:
 *   id (integer), title, slug, content (text), excerpt (text),
 *   thumbnail (text), category_id (integer FK → blog_categories),
 *   author, is_published (boolean), published_at, metadata (jsonb),
 *   created_at, updated_at
 *
 * Actual blog_categories columns:
 *   id (integer), name, slug, description (text), created_at
 */

export type BlogPost = {
  id: number
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  thumbnail: string | null
  /** Alias added by queries that join blog_categories */
  featured_image?: string | null
  category?: string | null
  category_name?: string | null
  author: string | null
  is_published: boolean
  metadata: Record<string, any> | null
  created_at: Date
  updated_at: Date
  published_at: Date | null
}

export type BlogCategory = {
  id: number
  name: string
  slug: string
  description: string | null
}

// Get all published blog posts
export async function getBlogPosts(options?: {
  limit?: number
  offset?: number
  category?: string
}): Promise<{ posts: BlogPost[]; total: number }> {
  try {
    const limit = options?.limit || 10
    const offset = options?.offset || 0
    const category = options?.category

    let baseWhere = `WHERE bp.is_published = true`
    let fromClause = `FROM blog_posts bp LEFT JOIN blog_categories bc ON bp.category_id = bc.id`
    const params: any[] = []

    if (category) {
      baseWhere += ` AND bc.slug = $1`
      params.push(category)
    }

    const countQuery = `SELECT COUNT(*) ${fromClause} ${baseWhere}`
    const countResult = await pool.query(countQuery, params)

    const selectQuery = `
      SELECT bp.*, bp.thumbnail AS featured_image, bc.name AS category, bc.name AS category_name
      ${fromClause} ${baseWhere}
      ORDER BY bp.published_at DESC NULLS LAST, bp.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `
    const selectParams = [...params, limit, offset]
    const result = await pool.query(selectQuery, selectParams)

    return {
      posts: result.rows,
      total: parseInt(countResult.rows[0].count),
    }
  } catch (error) {
    console.error("getBlogPosts error:", error)
    return { posts: [], total: 0 }
  }
}

// Get single blog post by slug
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const result = await pool.query(
      `SELECT bp.*, bp.thumbnail AS featured_image, bc.name AS category
       FROM blog_posts bp
       LEFT JOIN blog_categories bc ON bp.category_id = bc.id
       WHERE bp.slug = $1 AND bp.is_published = true`,
      [slug]
    )

    if (result.rows.length === 0) {
      return null
    }

    return result.rows[0]
  } catch (error) {
    console.error("getBlogPostBySlug error:", error)
    return null
  }
}

// Get blog categories
export async function getBlogCategories(): Promise<BlogCategory[]> {
  try {
    const result = await pool.query(
      `SELECT * FROM blog_categories ORDER BY name`
    )
    return result.rows
  } catch (error) {
    console.error("getBlogCategories error:", error)
    return []
  }
}

// Get recent posts (for sidebar/footer)
export async function getRecentBlogPosts(limit: number = 5): Promise<BlogPost[]> {
  try {
    const result = await pool.query(
      `SELECT bp.id, bp.title, bp.slug, bp.excerpt,
              bp.thumbnail AS featured_image,
              bp.published_at,
              bc.name AS category
       FROM blog_posts bp
       LEFT JOIN blog_categories bc ON bp.category_id = bc.id
       WHERE bp.is_published = true
       ORDER BY bp.published_at DESC NULLS LAST, bp.created_at DESC
       LIMIT $1`,
      [limit]
    )
    return result.rows
  } catch (error) {
    console.error("getRecentBlogPosts error:", error)
    return []
  }
}

// Get related posts
export async function getRelatedBlogPosts(
  postId: number | string,
  categoryId: number | null,
  limit: number = 3
): Promise<BlogPost[]> {
  try {
    const params: any[] = [postId, limit]
    let categoryFilter = ""
    if (categoryId) {
      categoryFilter = "AND bp.category_id = $3"
      params.push(categoryId)
    }
    const result = await pool.query(
      `SELECT bp.id, bp.title, bp.slug, bp.excerpt,
              bp.thumbnail AS featured_image, bp.published_at
       FROM blog_posts bp
       WHERE bp.is_published = true
         AND bp.id != $1
         ${categoryFilter}
       ORDER BY bp.published_at DESC NULLS LAST
       LIMIT $2`,
      params
    )
    return result.rows
  } catch (error) {
    console.error("getRelatedBlogPosts error:", error)
    return []
  }
}

// Search blog posts
export async function searchBlogPosts(query: string, limit: number = 10): Promise<BlogPost[]> {
  try {
    const searchTerms = `%${query.toLowerCase()}%`
    const result = await pool.query(
      `SELECT bp.*, bp.thumbnail AS featured_image, bc.name AS category
       FROM blog_posts bp
       LEFT JOIN blog_categories bc ON bp.category_id = bc.id
       WHERE bp.is_published = true
         AND (LOWER(bp.title) LIKE $1 OR LOWER(bp.excerpt) LIKE $1 OR LOWER(bp.content) LIKE $1)
       ORDER BY bp.published_at DESC NULLS LAST
       LIMIT $2`,
      [searchTerms, limit]
    )
    return result.rows
  } catch (error) {
    console.error("searchBlogPosts error:", error)
    return []
  }
}
