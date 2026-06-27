import React from 'react'
import { HttpTypes } from '@/types/types-compat'

interface SummaryProps {
  cart?: HttpTypes.StoreCart
}

const Summary: React.FC<SummaryProps> = ({ cart }) => {
  const subtotal = cart?.subtotal ?? 0
  const shippingTotal = cart?.shipping_total ?? 0
  const taxTotal = cart?.tax_total ?? 0
  const total = cart?.total ?? 0

  return (
    <div className="space-y-3 border-t pt-4">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{(subtotal / 100).toFixed(2)} RON</span>
      </div>
      {shippingTotal > 0 && (
        <div className="flex justify-between">
          <span>Shipping</span>
          <span>{(shippingTotal / 100).toFixed(2)} RON</span>
        </div>
      )}
      {taxTotal > 0 && (
        <div className="flex justify-between">
          <span>Tax</span>
          <span>{(taxTotal / 100).toFixed(2)} RON</span>
        </div>
      )}
      <div className="flex justify-between font-bold text-lg border-t pt-3">
        <span>Total</span>
        <span>{(total / 100).toFixed(2)} RON</span>
      </div>
    </div>
  )
}

export default Summary
