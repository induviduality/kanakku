import { useState } from 'react';
import { useLogout } from '../../api/auth';

export function useProfileMenuController() {
  const [open, setOpen] = useState(false)
  const logout = useLogout()
  function handleLogout() {
    setOpen(false); logout.mutate()
  }

  return {
    handleLogout,
    open,
    setOpen,
    logoutPending: logout.isPending,
  }
}

export type ProfileMenuModel = ReturnType<typeof useProfileMenuController>
