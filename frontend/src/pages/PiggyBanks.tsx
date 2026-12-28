import { PiggyBankDrawer } from '../components/drawers/PiggyBankDrawer'
import { ClassicPiggyBanksPage } from '../designs/classic/pages/ClassicPiggyBanksPage'
import { useDesign } from '../designs/context'
import { usePiggyBanksPageController } from '../features/piggy-banks/usePiggyBanksPageController'

export default function PiggyBanks() {
  const model = usePiggyBanksPageController()
  const { renderers } = useDesign()
  const View = renderers?.PiggyBanksPage ?? ClassicPiggyBanksPage
  const { drawerPiggyId, setDrawerPiggyId } = model
  return (
    <>
      <View {...model} />
      {!model.isLoading && (
        <PiggyBankDrawer piggyId={drawerPiggyId} onClose={() => setDrawerPiggyId(null)} />
      )}
    </>
  )
}
