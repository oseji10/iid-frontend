'use client'

// React Imports
import type { ReactNode } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import Typography from '@mui/material/Typography'

// Component Imports
import Logo from '../shared/Logo'
import ModeDropdown from '../shared/ModeDropdown'

type Props = {
  title: string
  subtitle: string
  children: ReactNode
}

// Edit these lines to change what the right-hand panel says
const points = [
  'Company records and file numbers in one register',
  'Asset schedules and evaluations for every claim year',
  'Final briefs, certificates and issuance letters',
  'A central data bank for inspected items and values'
]

const AuthLayout = ({ title, subtitle, children }: Props) => {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 is-full min-bs-[100dvh] bg-backgroundPaper'>
      {/* Form column */}
      <main className='flex flex-col p-6 sm:p-8 lg:pli-12 lg:plb-10'>
        <div className='flex items-center justify-between gap-4 mbe-10'>
          <Link href='/'>
            <Logo />
          </Link>
          <ModeDropdown />
        </div>
        <div className='flex flex-col flex-auto justify-center is-full max-is-[384px] mli-auto plb-4'>
          <div className='mbe-7'>
            <Typography variant='h2' component='h1' className='mbe-1.5'>
              {title}
            </Typography>
            <Typography>{subtitle}</Typography>
          </div>
          {children}
        </div>
        <Typography variant='caption' className='mbs-10 text-center'>
          {`© ${new Date().getFullYear()} Industrial Inspection Department`}
        </Typography>
      </main>

      {/* Side panel, desktop only */}
      <aside className='hidden lg:flex flex-col justify-center p-12 bg-track border-is'>
        <div className='is-full max-is-[448px] mli-auto'>
          <p className='text-xl font-medium text-textPrimary mbe-6'>
            Industrial inspection, from file number to certificate.
          </p>
          <ul className='list-none p-0 m-0'>
            {points.map(point => (
              <li key={point} className='flex items-start gap-2.5 plb-2 text-sm text-textSecondary'>
                <i className='ri-check-line text-base text-primary' />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}

export default AuthLayout
