'use client'

// React Imports
import type { ReactNode } from 'react'

// Next Imports
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// MUI Imports
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'

// Component Imports
import EmptyState from '../ui/EmptyState'

// Context Imports
import { usePermissions } from '../../contexts/permissionsContext'

// Shows a message in place of a page the person's role does not open
const PageAccess = ({ children }: { children: ReactNode }) => {
  const { canOpen, roleName } = usePermissions()

  if (canOpen(usePathname())) return <>{children}</>

  return (
    <Card>
      <EmptyState
        icon='ri-lock-line'
        title='Your role does not open this page'
        description={`You are signed in as ${roleName}. Ask an administrator if you need access.`}
        action={
          <Button component={Link} href='/dashboard' variant='contained'>
            Back to dashboard
          </Button>
        }
      />
    </Card>
  )
}

export default PageAccess
