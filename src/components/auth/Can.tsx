'use client'

import type { ReactNode } from 'react'

import { usePermissions } from '../../contexts/permissionsContext'

// Shows its children only to roles with the permission, or any one from a list
const Can = ({ permission, children }: { permission: string | string[]; children: ReactNode }) =>
  usePermissions().can(permission) ? <>{children}</> : null

export default Can
