import { ClassicTagFields } from '../../designs/classic/features/tags/ClassicTagFields'
import { useDesign } from '../../designs/context'

export type TagFieldsProps = {
  name: string; setName: (v: string) => void
  color: string; setColor: (v: string) => void
}

export function TagFields(props: TagFieldsProps) {
  const { renderers } = useDesign()
  const View = renderers?.TagFields ?? ClassicTagFields
  return <View {...props} />
}
