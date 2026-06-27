"use client"

import Link from "next/link"
import React from "react"

/**
 * Optimized LocalizedClientLink with smart prefetching
 * - Links generate clean URLs (no /ro prefix)
 * - The middleware handles region routing internally via rewrite
 */
const LocalizedClientLink = ({
  children,
  href,
  prefetch,
  ...props
}: {
  children?: React.ReactNode
  href: string
  className?: string
  onClick?: () => void
  passHref?: true
  prefetch?: boolean
  [x: string]: any
}) => {
  // Determine prefetch strategy based on link type
  const shouldPrefetch = prefetch !== undefined
    ? prefetch
    : href === "/" || href === "/store"

  return (
    <Link
      href={href}
      prefetch={shouldPrefetch}
      {...props}
    >
      {children}
    </Link>
  )
}

export default LocalizedClientLink

