import { ClassicStarterQueryLibrary } from '../../designs/classic/features/reports/ClassicStarterQueryLibrary'
import { useDesign } from '../../designs/context'

export interface StarterQueryLibraryProps {
  onSelect: (sql: string) => void
}

export default function StarterQueryLibrary(props: StarterQueryLibraryProps) {
  const { renderers } = useDesign()
  const View = renderers?.StarterQueryLibrary ?? ClassicStarterQueryLibrary
  return <View {...props} />
}
