import React from 'react'
import { HttpTypes } from '@/types/types-compat'

interface ItemsTemplateProps {
  items?: HttpTypes.StoreCartItem[]
}

const ItemsTemplate: React.FC<ItemsTemplateProps> = ({ items = [] }) => {
  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <p className="text-gray-500">No items in cart</p>
      ) : (
        items.map((item) => (
          <div key={item.id} className="flex gap-4 border-b pb-4">
            {item.thumbnail && (
              <img src={item.thumbnail} alt={item.title} className="w-20 h-20 object-cover rounded" />
            )}
            <div className="flex-1">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-gray-600">Qty: {item.quantity}</p>
              <p className="text-sm font-semibold">{(item.unit_price ?? 0) / 100} RON</p>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default ItemsTemplate
