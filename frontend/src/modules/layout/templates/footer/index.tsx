import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { Text, clx } from "@/components/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function Footer() {
  let collections: any[] = []
  let productCategories: any[] = []

  try {
    const [collectionsResult, categoriesResult] = await Promise.all([
      listCollections({ fields: "*products" }).catch(() => ({ collections: [] })),
      listCategories().catch(() => []),
    ])
    collections = collectionsResult?.collections || []
    productCategories = categoriesResult || []
  } catch (e) {
    console.warn("Footer: Failed to fetch data from backend, using defaults")
  }

  return (
    <footer className="bg-gray-50 border-t border-gray-200 w-full">
      <div className="content-container flex flex-col w-full">
        <div className="grid grid-cols-1 small:grid-cols-2 large:grid-cols-4 gap-12 py-16">

          {/* Brand column */}
          <div className="space-y-6">
            <LocalizedClientLink href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" opacity="0.3" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900">RobotixFunnel</span>
                <span className="block text-xs text-gray-500">Robotised E-Commerce</span>
              </div>
            </LocalizedClientLink>

            <p className="text-gray-500 text-sm leading-relaxed">
              AI-powered robotised e-commerce platform. Every order is picked, packed
              and prepared by autonomous robots in our digital-twin warehouse.
            </p>

            {/* Contact info */}
            <div className="space-y-3">
              <a href="tel:+40774077860" className="flex items-center gap-3 text-gray-600 hover:text-blue-600 transition-colors">
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
                <span className="font-semibold">+91 93295 44611</span>
              </a>
              <a href="mailto:vasatmedia@gmail.com" className="flex items-center gap-3 text-gray-600 hover:text-blue-600 transition-colors">
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
                <span>vasatmedia@gmail.com</span>
              </a>
            </div>

            {/* Company legal details */}
            <div className="space-y-1.5 pt-2 border-t border-gray-200">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Company Details</p>
              <p className="text-gray-500 text-xs leading-relaxed">Query Curious</p>
              <p className="text-gray-400 text-xs">Phone: +91 93295 44611</p>
              <p className="text-gray-400 text-xs">Email: vasatmedia@gmail.com</p>
            </div>

            {/* Social links */}
            <div className="flex gap-4">
              <a href="#" aria-label="Twitter" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" /></svg>
              </a>
              <a href="https://www.facebook.com/people/Vasat-Consultancy/61587102359903/?rdid=zb4qdEyFirXrI81T&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1BfgASeE3x%2F" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" /></svg>
              </a>
              <a href="#" aria-label="YouTube" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" /></svg>
              </a>
              <a href="https://wa.me/+919329544611" aria-label="WhatsApp" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-gray-500 hover:bg-accent-500 hover:text-white transition-all duration-300">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" /></svg>
              </a>
            </div>
          </div>

          {/* Categories column */}
          {productCategories && productCategories?.length > 0 && (
            <div>
              <h4 className="text-gray-900 font-semibold text-lg mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-blue-600 rounded-full"></span>
                Categories
              </h4>
              <ul className="space-y-3" data-testid="footer-categories">
                {productCategories?.slice(0, 8).map((c) => {
                  if (c.parent_category) return null
                  return (
                    <li key={c.id}>
                      <LocalizedClientLink
                        className="text-gray-500 hover:text-blue-600 transition-colors duration-200 flex items-center gap-2 group"
                        href={`/categories/${c.handle}`}
                        data-testid="category-link"
                      >
                        <svg className="w-4 h-4 text-gray-300 group-hover:text-blue-600 transition-colors" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                        {c.name}
                      </LocalizedClientLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {/* Info column */}
          <div>
            <h4 className="text-gray-900 font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-accent-500 rounded-full"></span>
              Information
            </h4>
            <ul className="space-y-3">
              <li>
                <LocalizedClientLink href="/about" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  About Us
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/shipping" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  Shipping & Delivery
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/warranty" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  Warranty & Service
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/returns" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  Return Policy
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/payment" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  Payment Methods
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/contact" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  Contact
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink href="/brands" className="text-gray-500 hover:text-accent-400 transition-colors duration-200">
                  Brands
                </LocalizedClientLink>
              </li>
              <li>
                <a href="/warehouse/" target="_blank" className="text-accent-400 hover:text-accent-300 transition-colors duration-200 flex items-center gap-1">
                  🤖 Live Warehouse
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-gray-900 font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
              Newsletter
            </h4>
            <p className="text-gray-500 text-sm mb-4">
              Subscribe for exclusive offers and product updates.
            </p>
            <form className="space-y-3">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
              />
              <button
                type="submit"
                className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Subscribe
              </button>
            </form>

            {/* Payment icons */}
            <div className="mt-6">
              <p className="text-gray-400 text-xs mb-3">Accepted payment methods:</p>
              <div className="flex gap-2 flex-wrap">
                <div className="px-3 py-2 bg-[#a6c307]/20 border border-[#a6c307]/30 rounded text-xs text-[#a6c307] font-bold">PayU</div>
                <div className="px-3 py-2 bg-white rounded text-xs text-gray-500 font-medium">Visa</div>
                <div className="px-3 py-2 bg-white rounded text-xs text-gray-500 font-medium">Mastercard</div>
                <div className="px-3 py-2 bg-white rounded text-xs text-gray-500 font-medium">Bank Transfer</div>
              </div>
            </div>

            {/* Consumer protection */}
            <div className="mt-6 pt-4 border-t border-gray-200 space-y-4">
              <div>
                <h4 className="text-gray-900 text-xs font-semibold uppercase tracking-wider mb-1.5">Consumer Protection</h4>
                <div className="space-y-1">

                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-200 py-6">
          <div className="flex flex-col small:flex-row justify-between items-center gap-4">
            <div className="flex flex-col small:flex-row items-center gap-2 small:gap-4">
              <Text className="text-gray-400 text-sm">
                © {new Date().getFullYear()} RobotixFunnel · Query Curious. All rights reserved.
              </Text>
            </div>

            <div className="flex flex-wrap gap-4 small:gap-6 text-sm">
              <LocalizedClientLink href="/terms" className="text-gray-400 hover:text-gray-600 transition-colors">
                Terms & Conditions
              </LocalizedClientLink>
              <LocalizedClientLink href="/privacy" className="text-gray-400 hover:text-gray-600 transition-colors">
                Privacy Policy
              </LocalizedClientLink>
              <LocalizedClientLink href="/cookies" className="text-gray-400 hover:text-gray-600 transition-colors">
                Cookies
              </LocalizedClientLink>
            </div>
          </div>
        </div>
      </div>
    </footer >
  )
}
