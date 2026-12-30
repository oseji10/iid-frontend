'use client'

// React Imports
import type { ReactNode } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import Typography from '@mui/material/Typography'

type Crumb = { label: string; href?: string }

type Props = {
  title: ReactNode
  subtitle?: ReactNode
  breadcrumbs?: Crumb[]
  actions?: ReactNode
}

const PageHeader = ({ title, subtitle, breadcrumbs = [], actions }: Props) => {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4 mbe-6'>
      <div className='min-is-0'>
        {breadcrumbs.length > 0 && (
          <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-1.5 mbe-1.5 text-xs text-textSecondary'>
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.label} className='flex items-center gap-1.5'>
                {index > 0 && <i className='ri-arrow-right-s-line text-sm' />}
                {crumb.href ? (
                  <Link href={crumb.href} className='hover:text-textPrimary hover:underline'>
                    {crumb.label}
                  </Link>
                ) : (
                  <span>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <Typography variant='h3' component='h1'>
          {title}
        </Typography>
        {subtitle && <Typography className='mbs-1'>{subtitle}</Typography>}
      </div>
      {actions && <div className='flex flex-wrap items-center gap-2'>{actions}</div>}
    </div>
  )
}

export default PageHeader
