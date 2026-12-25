import { createContext, useContext } from 'react'
import { classicDesign } from './classic'

export const DesignContext = createContext(classicDesign)

export function useDesign() {
  return useContext(DesignContext)
}
