"use client"

import { Container, clx } from "@/components/ui"
import Image from "next/image"
import React, { useState } from "react"

import PlaceholderImage from "@modules/common/icons/placeholder-image"

type ThumbnailProps = {
  thumbnail?: string | null
  images?: any[] | null
  size?: "small" | "medium" | "large" | "full" | "square"
  isFeatured?: boolean
  className?: string
  priority?: boolean
  "data-testid"?: string
}

const Thumbnail: React.FC<ThumbnailProps> = ({
  thumbnail,
  images,
  size = "small",
  isFeatured,
  className,
  priority = false,
  "data-testid": dataTestid,
}) => {
  const initialImage = thumbnail || images?.[0]?.url

  return (
    <Container
      className={clx(
        "relative w-full overflow-hidden bg-gray-50 border border-gray-200 shadow-sm rounded-xl group-hover:border-blue-300 group-hover:shadow-md transition-all ease-in-out duration-300",
        className,
        {
          "aspect-square": true,
        }
      )}
      data-testid={dataTestid}
    >
      <ImageOrPlaceholder image={initialImage} size={size} priority={priority} />
    </Container>
  )
}

const ImageOrPlaceholder = ({
  image,
  size,
  priority = false,
}: Pick<ThumbnailProps, "size" | "priority"> & { image?: string }) => {
  const [hasError, setHasError] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  if (!image || hasError) {
    return (
      <div className="w-full h-full absolute inset-0 flex items-center justify-center bg-gray-50">
        <PlaceholderImage size={size === "small" ? 16 : 24} />
      </div>
    )
  }

  return (
    <>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-gray-200 border-t-blue-500 animate-spin" />
        </div>
      )}
      <Image
        src={image}
        alt="Thumbnail"
        className={clx(
          "absolute inset-0 w-full h-full object-contain p-2 transition-all duration-500",
          isLoading ? "opacity-0 scale-95" : "opacity-100 scale-100"
        )}
        draggable={false}
        quality={75}
        sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px"
        fill
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        onLoad={() => setIsLoading(false)}
        onError={() => { setHasError(true); setIsLoading(false); }}
      />
    </>
  )
}

export default Thumbnail
