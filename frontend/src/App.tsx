import { RouterProvider } from '@tanstack/react-router'
import { router } from './router'
import { DesignProvider } from './designs/provider'

export default function App() {
  return (
    <DesignProvider>
      <RouterProvider router={router} />
    </DesignProvider>
  )
}
