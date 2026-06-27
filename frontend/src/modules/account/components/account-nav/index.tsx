"use client"

import { clx } from "@/components/ui"
import { LogOut } from "lucide-react"
import { useParams, usePathname } from "next/navigation"

import ChevronDown from "@modules/common/icons/chevron-down"
import User from "@modules/common/icons/user"
import MapPin from "@modules/common/icons/map-pin"
import Package from "@modules/common/icons/package"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@/types/types-compat"
import { signout } from "@lib/data/customer"

const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }

  const handleLogout = async () => {
    await signout(countryCode)
  }

  return (
    <div>
      <div className="small:hidden" data-testid="mobile-account-nav">
        {route !== `/${countryCode}/account` ? (
          <LocalizedClientLink
            href="/account"
            className="flex items-center gap-x-2 text-gray-600 py-2"
            data-testid="account-main-link"
          >
            <>
              <ChevronDown className="transform rotate-90" />
              <span>Account</span>
            </>
          </LocalizedClientLink>
        ) : (
          <>
            <div className="text-xl font-bold text-white mb-4 px-4">
              Hello {customer?.first_name}
            </div>
            <div className="text-base-regular">
              <ul>
                <li>
                  <LocalizedClientLink
                    href="/account/profile"
                    className="flex items-center justify-between py-4 border-b border-gray-200 px-4 text-gray-600 hover:text-blue-600"
                    data-testid="profile-link"
                  >
                    <>
                      <div className="flex items-center gap-x-2">
                        <User size={20} />
                        <span>Profile</span>
                      </div>
                      <ChevronDown className="transform -rotate-90" />
                    </>
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/addresses"
                    className="flex items-center justify-between py-4 border-b border-gray-200 px-4 text-gray-600 hover:text-blue-600"
                    data-testid="addresses-link"
                  >
                    <>
                      <div className="flex items-center gap-x-2">
                        <MapPin size={20} />
                        <span>Addresses</span>
                      </div>
                      <ChevronDown className="transform -rotate-90" />
                    </>
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/orders"
                    className="flex items-center justify-between py-4 border-b border-gray-200 px-4 text-gray-600 hover:text-blue-600"
                    data-testid="orders-link"
                  >
                    <div className="flex items-center gap-x-2">
                      <Package size={20} />
                      <span>Orders</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/facturi"
                    className="flex items-center justify-between py-4 border-b border-gray-200 px-4 text-gray-600 hover:text-blue-600"
                    data-testid="invoices-link"
                  >
                    <div className="flex items-center gap-x-2">
                      <span className="text-lg">📄</span>
                      <span>Invoices</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/tracking"
                    className="flex items-center justify-between py-4 border-b border-gray-200 px-4 text-gray-600 hover:text-blue-600"
                    data-testid="tracking-link"
                  >
                    <div className="flex items-center gap-x-2">
                      <span className="text-lg">📍</span>
                      <span>Package Tracking</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </LocalizedClientLink>
                </li>
                <li>
                  <button
                    type="button"
                    className="flex items-center justify-between py-4 border-b border-gray-200 px-4 w-full text-red-400 hover:text-red-300"
                    onClick={handleLogout}
                    data-testid="logout-button"
                  >
                    <div className="flex items-center gap-x-2">
                      <LogOut />
                      <span>Log Out</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </button>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
      <div className="hidden small:block bg-white border border-gray-200 rounded-2xl p-6" data-testid="account-nav">
        <div>
          <div className="pb-4 mb-4 border-b border-gray-200">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              My Account
            </h3>
          </div>
          <div className="text-base-regular">
            <ul className="flex mb-0 justify-start items-start flex-col gap-y-2">
              <li>
                <AccountNavLink
                  href="/account"
                  route={route!}
                  data-testid="overview-link"
                >
                  Overview
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/profile"
                  route={route!}
                  data-testid="profile-link"
                >
                  Profile
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/addresses"
                  route={route!}
                  data-testid="addresses-link"
                >
                  Addresses
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/orders"
                  route={route!}
                  data-testid="orders-link"
                >
                  Orders
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/facturi"
                  route={route!}
                  data-testid="invoices-link"
                  icon="📄"
                >
                  Invoices
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/tracking"
                  route={route!}
                  data-testid="tracking-link"
                  icon="📍"
                >
                  Package Tracking
                </AccountNavLink>
              </li>
              <li className="mt-4 pt-4 border-t border-gray-200 w-full">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-red-400 hover:text-red-300 transition-colors flex items-center gap-2"
                  data-testid="logout-button"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

type AccountNavLinkProps = {
  href: string
  route: string
  children: React.ReactNode
  "data-testid"?: string
  icon?: string
}

const AccountNavLink = ({
  href,
  route,
  children,
  "data-testid": dataTestId,
  icon,
}: AccountNavLinkProps) => {
  const { countryCode }: { countryCode: string } = useParams()

  const active = route.split(countryCode)[1] === href
  return (
    <LocalizedClientLink
      href={href}
      className={clx("px-4 py-2 rounded-lg transition-all duration-200 block flex items-center gap-2", {
        "bg-blue-100 text-blue-600 font-semibold": active,
        "text-gray-600 hover:text-blue-600 hover:bg-gray-100": !active,
      })}
      data-testid={dataTestId}
    >
      {icon && <span>{icon}</span>}
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav
