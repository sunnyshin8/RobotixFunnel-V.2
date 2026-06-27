"use client"

import * as React from "react"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "./toast"

type ToastData = {
  id: string
  title?: string
  description?: string
  variant?: "default" | "destructive" | "success" | "warning" | "error" | "info"
  action?: React.ReactNode
}

let toastCount = 0
let listeners: Array<(toast: ToastData) => void> = []
let toasts: ToastData[] = []

function addToast(toastData: Omit<ToastData, "id">) {
  const id = String(toastCount++)
  const newToast = { ...toastData, id }
  toasts = [...toasts, newToast]
  listeners.forEach((listener) => listener(newToast))
  return id
}

// toast function
export function toast(variant: string, options: { title?: string; description?: string } = {}) {
  const variantMap: Record<string, ToastData["variant"]> = {
    success: "success",
    error: "error",
    warning: "warning",
    info: "info",
  }
  return addToast({
    variant: variantMap[variant] || "default",
    title: options.title,
    description: options.description,
  })
}

// Also support object-style: toast({ title, description, variant })
toast.success = (options: { title?: string; description?: string }) =>
  addToast({ ...options, variant: "success" })
toast.error = (options: { title?: string; description?: string }) =>
  addToast({ ...options, variant: "error" })
toast.warning = (options: { title?: string; description?: string }) =>
  addToast({ ...options, variant: "warning" })
toast.info = (options: { title?: string; description?: string }) =>
  addToast({ ...options, variant: "info" })

export function Toaster() {
  const [currentToasts, setCurrentToasts] = React.useState<ToastData[]>([])

  React.useEffect(() => {
    const listener = (toast: ToastData) => {
      setCurrentToasts((prev) => [...prev, toast])
      // Auto-dismiss after 5 seconds
      setTimeout(() => {
        setCurrentToasts((prev) => prev.filter((t) => t.id !== toast.id))
      }, 5000)
    }
    listeners.push(listener)
    return () => {
      listeners = listeners.filter((l) => l !== listener)
    }
  }, [])

  return (
    <ToastProvider>
      {currentToasts.map((t) => (
        <Toast key={t.id} variant={t.variant}>
          <div className="grid gap-1">
            {t.title && <ToastTitle>{t.title}</ToastTitle>}
            {t.description && <ToastDescription>{t.description}</ToastDescription>}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}
