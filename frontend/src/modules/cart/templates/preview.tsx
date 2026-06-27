"use client"

import repeat from "@lib/util/repeat"
import { HttpTypes } from "@/types/types-compat"
import { clx } from "@/components/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart: HttpTypes.StoreCart
}

const ItemsPreviewTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart.items
  const hasOverflow = items && items.length > 4

  return (
    <div
      className={clx("mt-4", {
        "overflow-y-auto overflow-x-hidden max-h-[420px] pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent":
          hasOverflow,
      })}
    >
      <div className="flex flex-col" data-testid="items-table">
        {items
          ? items
            .sort((a, b) => {
              return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
            })
            .map((item) => {
              return (
                <Item
                  key={item.id}
                  item={item}
                  type="preview"
                  currencyCode={cart.currency_code || "ron"}
                />
              )
            })
          : repeat(5).map((i) => {
            return <SkeletonLineItem key={i} />
          })}
      </div>
    </div>
  )
}

export default ItemsPreviewTemplate
