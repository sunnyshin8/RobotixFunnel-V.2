"use client"

import { clx } from "@/components/ui"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export function Pagination({
  page,
  totalPages,
  'data-testid': dataTestid
}: {
  page: number
  totalPages: number
  'data-testid'?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const arrayRange = (start: number, stop: number) =>
    Array.from({ length: stop - start + 1 }, (_, index) => start + index)

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return
    const params = new URLSearchParams(searchParams)
    params.set("page", newPage.toString())
    router.push(`${pathname}?${params.toString()}`)
  }

  const renderPageButton = (
    p: number,
    label: string | number,
    isCurrent: boolean
  ) => (
    <button
      key={p}
      className={clx(
        "min-w-[40px] h-10 rounded-lg font-medium transition-all duration-200",
        isCurrent
          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
          : "bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-800 border border-gray-200"
      )}
      disabled={isCurrent}
      onClick={() => handlePageChange(p)}
    >
      {label}
    </button>
  )

  const renderEllipsis = (key: string) => (
    <span
      key={key}
      className="min-w-[40px] h-10 flex items-center justify-center text-gray-400"
    >
      ...
    </span>
  )

  const renderPageButtons = () => {
    const buttons = []

    if (totalPages <= 7) {
      buttons.push(
        ...arrayRange(1, totalPages).map((p) =>
          renderPageButton(p, p, p === page)
        )
      )
    } else {
      if (page <= 4) {
        buttons.push(
          ...arrayRange(1, 5).map((p) => renderPageButton(p, p, p === page))
        )
        buttons.push(renderEllipsis("ellipsis1"))
        buttons.push(
          renderPageButton(totalPages, totalPages, totalPages === page)
        )
      } else if (page >= totalPages - 3) {
        buttons.push(renderPageButton(1, 1, 1 === page))
        buttons.push(renderEllipsis("ellipsis2"))
        buttons.push(
          ...arrayRange(totalPages - 4, totalPages).map((p) =>
            renderPageButton(p, p, p === page)
          )
        )
      } else {
        buttons.push(renderPageButton(1, 1, 1 === page))
        buttons.push(renderEllipsis("ellipsis3"))
        buttons.push(
          ...arrayRange(page - 1, page + 1).map((p) =>
            renderPageButton(p, p, p === page)
          )
        )
        buttons.push(renderEllipsis("ellipsis4"))
        buttons.push(
          renderPageButton(totalPages, totalPages, totalPages === page)
        )
      }
    }

    return buttons
  }

  return (
    <div className="flex justify-center w-full mt-12">
      <div className="flex gap-2 items-center bg-gray-50 p-2 rounded-xl border border-gray-200" data-testid={dataTestid}>
        <button
          onClick={() => handlePageChange(page - 1)}
          disabled={page <= 1}
          className={clx(
            "w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200",
            page <= 1
              ? "bg-gray-100 text-gray-300 cursor-not-allowed"
              : "bg-white text-gray-600 hover:bg-blue-600 hover:text-white border border-gray-200"
          )}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {renderPageButtons()}

        <button
          onClick={() => handlePageChange(page + 1)}
          disabled={page >= totalPages}
          className={clx(
            "w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200",
            page >= totalPages
              ? "bg-gray-100 text-gray-300 cursor-not-allowed"
              : "bg-white text-gray-600 hover:bg-blue-600 hover:text-white border border-gray-200"
          )}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
