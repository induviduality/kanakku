import { useRenderer } from '../designs/useRenderer'
import { usePiggyBanksPageController } from '../features/piggy-banks/usePiggyBanksPageController'
import { ClassicPiggyBanksPage } from '../designs/classic/pages/ClassicPiggyBanksPage'

export default function PiggyBanks() {
  const model = usePiggyBanksPageController()
  const View = useRenderer('PiggyBanksPage', ClassicPiggyBanksPage)
  return <View {...model} />
}
