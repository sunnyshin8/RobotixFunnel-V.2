"use client"

import { deleteLineItem } from "@lib/data/cart"
import { Loader2, Trash2 } from "lucide-react"
import { clx } from "@/components/ui"
import { useState } from "react"

const DeleteButton = ({
  id,
  children,
  className,
}: {
  id: string
  children?: React.ReactNode
  className?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (id: string) => {
    setIsDeleting(true)
    try {
      await deleteLineItem(id)
    } catch (err) {
      console.error("Error deleting item:", err)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div
      className={clx(
        "flex items-center justify-between text-small-regular",
        className
      )}
    >
      <button
        type="button"
        className="flex gap-x-1 text-red-400 hover:text-red-300 cursor-pointer p-2 rounded-lg hover:bg-red-500/10 transition-all"
        onClick={() => handleDelete(id)}
        disabled={isDeleting}
      >
        {isDeleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
        <span>{children}</span>
      </button>
    </div>
  )
}

export default DeleteButton
