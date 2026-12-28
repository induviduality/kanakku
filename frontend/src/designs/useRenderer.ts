import { useDesign } from './context'
import type { RendererMap } from './renderers'

export function useRenderer<K extends keyof RendererMap>(name: K, fallback: RendererMap[K]): RendererMap[K] {
  return useDesign().renderers?.[name] ?? fallback
}
