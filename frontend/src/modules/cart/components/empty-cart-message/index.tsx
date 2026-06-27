import { Heading, Text } from "@/components/ui"

import InteractiveLink from "@modules/common/components/interactive-link"

const EmptyCartMessage = () => {
  return (
    <div className="py-24 px-8 flex flex-col justify-center items-center text-center bg-white border border-gray-200 rounded-2xl" data-testid="empty-cart-message">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <Heading
        level="h1"
        className="text-2xl font-bold text-gray-900 mb-4"
      >
        Your cart is empty
      </Heading>
      <Text className="text-gray-500 mt-2 mb-8 max-w-md">
        You have nothing in your cart. Let's change that — use the button
        below to explore our products.
      </Text>
      <div>
        <InteractiveLink href="/store">
          <span className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-lg rounded-xl hover:shadow-lg hover:shadow-blue-200 transition-all duration-300 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Explore Products
          </span>
        </InteractiveLink>
      </div>
    </div>
  )
}

export default EmptyCartMessage
