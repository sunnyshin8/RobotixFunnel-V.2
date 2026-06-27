import { useState } from 'react'

/**
 * Hook to manage toggle state
 */
export default function useToggleState(initialState = false): [boolean, () => void, (state: boolean) => void] {
  const [state, setState] = useState(initialState)

  const toggle = () => setState(!state)
  const setToggle = (value: boolean) => setState(value)

  return [state, toggle, setToggle]
}
