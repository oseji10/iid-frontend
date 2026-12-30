'use client'

// React Imports
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

// Util Imports
import api from '../app/utils/api'
import { getCurrentUser, saveAuthSession } from '../app/utils/auth'
import type { AuthUser } from '../app/utils/auth'
import { ruleFor } from '../configs/access'

type Me = AuthUser & { role_name?: string | null; permissions?: string[] }

type Access = {
  isAdmin: boolean
  roleName: string

  // True if the role holds the permission, or any one from a list
  can: (permission: string | string[]) => boolean
  canOpen: (href: string) => boolean
}

const PermissionsContext = createContext<Access>({
  isAdmin: false,
  roleName: '',
  can: () => false,
  canOpen: () => false
})

export const usePermissions = () => useContext(PermissionsContext)

const REFRESH_EVERY = 20 * 60 * 1000

// Reads what the signed-in person may do. This only decides what to show: the API makes its own checks.
export const PermissionsProvider = ({ children, loading }: { children: ReactNode; loading: ReactNode }) => {
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    api
      .get<Me>('/me')
      .then(({ data }) => setMe(data))

      // Without an answer, go by the role from login
      .catch(error => error.response?.status !== 401 && setMe(getCurrentUser()))
  }, [])

  // Every request needs a valid token, so renew it before its hour is up.
  // Otherwise saving a long form could end at the login page.
  useEffect(() => {
    const timer = setInterval(() => {
      api
        .post('/refresh')
        .then(({ data }) => saveAuthSession(data.token, data.user))
        .catch(() => {})
    }, REFRESH_EVERY)

    return () => clearInterval(timer)
  }, [])

  const isAdmin = me?.role === 'admin'
  const permissions = me?.permissions

  const can = useCallback(
    (permission: string | string[]) =>
      isAdmin ||
      [permission]
        .flat()
        .some(key => (permissions ? permissions.includes(key) : key !== 'admin' && key !== 'users.manage')),
    [isAdmin, permissions]
  )

  const access = useMemo(
    () => ({
      isAdmin,
      roleName: me?.role_name ?? (isAdmin ? 'Administrator' : 'Staff'),
      can,
      canOpen: (href: string) => {
        const rule = ruleFor(href)

        return !rule || can(rule)
      }
    }),
    [isAdmin, me, can]
  )

  return <PermissionsContext.Provider value={access}>{me ? children : loading}</PermissionsContext.Provider>
}
