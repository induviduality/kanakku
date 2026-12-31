import { useProfileMenuController } from '../../features/navigation/useProfileMenuController'
import * as Popover from '@radix-ui/react-popover'
import type { ProfileMenuModel } from '../../features/navigation/useProfileMenuController'
import { Button } from '../../ui/atoms/Button'

export default function ProfileMenu() {
  const model = useProfileMenuController()

  return <ProfileMenuContent {...model} />
}

function ProfileMenuContent({
  handleLogout,
  open,
  setOpen,
  logoutPending,
}: ProfileMenuModel) {

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button variant="unstyled"
          aria-label="Profile menu"
          className="profile-menu-profile-menu"
        >
          <svg className="icon-standard" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </Button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="profile-menu-panel"
        >
          <Button variant="unstyled"
            type="button"
            onClick={handleLogout}
            disabled={logoutPending}
            className="profile-menu-action"
          >
            <svg className="profile-menu-icon" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {logoutPending ? 'Signing out…' : 'Log out'}
          </Button>
          <Popover.Arrow className="profile-menu-icon-bordered" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
