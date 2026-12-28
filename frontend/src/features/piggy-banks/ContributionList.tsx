import type { Contribution } from '../../api/piggy_banks'
import { ClassicContributionList } from '../../designs/classic/features/piggy-banks/ClassicContributionList'
import { useDesign } from '../../designs/context'

export type ContributionListProps = { contributions: Contribution[]; onRemove: (id: string) => void; variant?: 'page' | 'drawer' }

export function ContributionList(props: ContributionListProps) {
  const { renderers } = useDesign()
  const View = renderers?.ContributionList ?? ClassicContributionList
  return <View {...props} />
}
