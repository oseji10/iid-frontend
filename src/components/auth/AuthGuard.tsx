'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

// Next Imports
import { usePathname, useRouter } from 'next/navigation'

// Util Imports
import { getAuthToken } from '../../app/utils/auth'

// Context Imports
import { PermissionsProvider } from '../../contexts/permissionsContext'

// MUI Imports
import CircularProgress from '@mui/material/CircularProgress'

// Sends visitors without a session to the login page. The API still enforces its own permissions.
const AuthGuard = ({ children }: { children: ReactNode }) => {
  const [allowed, setAllowed] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (getAuthToken()) setAllowed(true)
    else router.replace('/login')
  }, [pathname, router])

  const loading = (
    <div className='flex items-center justify-center is-full min-bs-[100dvh]'>
      <CircularProgress aria-label='Loading' />
    </div>
  )

  return allowed ? <PermissionsProvider loading={loading}>{children}</PermissionsProvider> : null
}

export default AuthGuard
