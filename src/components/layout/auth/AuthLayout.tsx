'use client'

// React Imports
import type { ReactNode } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import Typography from '@mui/material/Typography'

// Component Imports
import ModeDropdown from '../shared/ModeDropdown'

type Props = {
  title: string
  subtitle: string
  children: ReactNode
}

// Optional engraved seal overlay — remove this component/line if the photo should stand alone
const Seal = ({ className }: { className: string }) => (
  <div aria-hidden className={`absolute aspect-square pointer-events-none ${className}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src='/images/iid2.png' alt='' className='block bs-full' />
  </div>
)

const AuthLayout = ({ title, subtitle, children }: Props) => {
  return (
    <div className='auth-brand grid grid-cols-1 grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] is-full min-bs-[100dvh] bg-backgroundPaper'>
      {/* The image side: a band across the top on phones, the right column on desktop */}
      <aside className='relative overflow-hidden bg-[#0A4F35] text-white bs-[190px] sm:bs-[260px] lg:bs-auto lg:order-2'>
        {/* Full-bleed photo that fills the panel perfectly */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src='/images/logo.png'
          alt='Industrial inspectors reviewing records at a plant'
          className='absolute inset-0 is-full bs-full object-cover object-center'
        />

        {/* Subtle dark-green tint so white text/overlays stay legible */}
        <div aria-hidden className='absolute inset-0 bg-[#0A4F35]/20' />

        {/* Optional engraved seal overlay — delete if not wanted */}
        <Seal className='is-[max(560px,100vw)] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:is-[max(860px,62vw)] lg:top-[42%] opacity-[0.08]' />

        {/* Optional caption at the bottom on desktop */}
        {/* <div className='hidden lg:block absolute bottom-0 left-0 right-0 p-12 pbs-32 bg-gradient-to-t from-[#0A4F35] from-55% to-transparent'>
          <p className='m-0 max-is-[18ch] text-[2.25rem] leading-[1.15] font-semibold tracking-[-0.025em] text-balance'>
            From file number to certificate
          </p>
          <p className='m-0 mbs-3 max-is-[46ch] text-base leading-relaxed text-white/80'>
            Company records, asset schedules, evaluations and final briefs, kept together for every claim year.
          </p>
        </div> */}
      </aside>

      {/* Form side — wider column */}
      <main className='flex flex-col p-6 sm:p-8 lg:pli-12 lg:plb-10'>
        <div className='flex items-center justify-end gap-4 mbe-8'>
          <ModeDropdown />
        </div>
        <div className='flex flex-col flex-auto lg:justify-center is-full max-is-[400px] mli-auto plb-4'>
          {/* Logo moved here, directly above the title */}
          <Link href='/' className='flex items-center gap-3.5 mbe-7'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src='/images/logo.png'
              alt='Coat of arms of Nigeria'
              width={150}
              height={140}
              className='shrink-0'
            />
            <span className='flex flex-col gap-0.5'>
              <span className='text-[0.9375rem] leading-tight font-semibold text-textPrimary'>
                Industrial Inspectorate Department
              </span>
              <span className='text-[0.8125rem] leading-snug text-textSecondary'>
                Federal Ministry of Industry, Trade and Investment
              </span>
            </span>
          </Link>

          <div className='mbe-7'>
            <Typography variant='h1' className='mbe-2 !text-[1.875rem] !leading-tight !font-semibold !tracking-[-0.025em]'>
              {title}
            </Typography>
            <Typography>{subtitle}</Typography>
          </div>
          {children}
        </div>
        <Typography variant='caption' className='mbs-10 text-center'>
          {`© ${new Date().getFullYear()} Industrial Inspectorate Department`}
        </Typography>
      </main>
    </div>
  )
}

export default AuthLayout