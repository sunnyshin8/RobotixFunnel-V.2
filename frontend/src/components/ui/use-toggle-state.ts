"use client"

import { useCallback, useState } from "react"

/**
 * useToggleState hook
 */
export function useToggleState(initialState = false) {
  const [state, setState] = useState(initialState)

  const open = useCallback(() => setState(true), [])
  const close = useCallback(() => setState(false), [])
  const toggle = useCallback(() => setState((prev) => !prev), [])

  return { state, open, close, toggle }
}
