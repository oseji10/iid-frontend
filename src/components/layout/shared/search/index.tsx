'use client'

// React Imports
import { useEffect, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'

// Hook Imports
import useVerticalNav from '../../../../@menu/hooks/useVerticalNav'

// Context Imports
import { usePermissions } from '../../../../contexts/permissionsContext'

// Service Imports
import { companyUrl, getCompanies } from '../../../../../services/Companies'
import type { Company } from '../../../../../services/Companies'

type Result = { label: string; hint: string; icon: string; href: string }

const pages: Result[] = [
  { label: 'Dashboard', hint: 'Page', icon: 'ri-dashboard-line', href: '/dashboard' },
  { label: 'Companies', hint: 'Page', icon: 'ri-building-line', href: '/dashboard/companies' },
  { label: 'New company', hint: 'Action', icon: 'ri-add-line', href: '/dashboard/companies?new=1' },
  { label: 'Schedule II', hint: 'Page', icon: 'ri-calendar-line', href: '/dashboard/schedule-2' },
  { label: 'Central Data Bank', hint: 'Page', icon: 'ri-database-2-line', href: '/dashboard/items' },
  { label: 'Inspection extracts', hint: 'Page', icon: 'ri-search-eye-line', href: '/dashboard/inspection-extraction' },
  {
    label: 'New inspection extract',
    hint: 'Action',
    icon: 'ri-add-line',
    href: '/dashboard/inspection-extraction/new-extract'
  },
  { label: 'Asset schedules', hint: 'Page', icon: 'ri-list-check-2', href: '/dashboard/asset-schedules' },
  { label: 'Evaluations', hint: 'Page', icon: 'ri-scales-3-line', href: '/dashboard/evaluations' },
  { label: 'Final briefs', hint: 'Page', icon: 'ri-file-text-line', href: '/dashboard/companies/final-briefs' },
  { label: 'Certificates', hint: 'Page', icon: 'ri-award-line', href: '/dashboard/companies/certificate' },
  { label: 'Industrial data', hint: 'Page', icon: 'ri-mac-line', href: '/dashboard/industrial-data' },
  { label: 'Reports', hint: 'Page', icon: 'ri-file-chart-line', href: '/dashboard/reports' },
  { label: 'Data analytics', hint: 'Page', icon: 'ri-line-chart-line', href: '/dashboard/analytics' },
  { label: 'Users', hint: 'Page', icon: 'ri-shield-user-line', href: '/dashboard/users' },
  { label: 'Add user', hint: 'Action', icon: 'ri-user-add-line', href: '/dashboard/users?new=1' },
  { label: 'Roles and permissions', hint: 'Page', icon: 'ri-key-2-line', href: '/dashboard/roles' }
]

const NavSearch = () => {
  // States
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [companies, setCompanies] = useState<Company[]>([])

  // Hooks
  const router = useRouter()
  const { canOpen } = usePermissions()
  const { isBreakpointReached } = useVerticalNav()

  // Ctrl+K or ⌘K from anywhere
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)

    // Pages stay searchable even if companies cannot be loaded
    getCompanies()
      .then(setCompanies)
      .catch(() => {})
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const allowed = pages.filter(p => canOpen(p.href))

    if (!q) return allowed

    const matches = companies
      .filter(c => `${c.companyName} ${c.file_number ?? ''}`.toLowerCase().includes(q))
      .slice(0, 8)
      .map(c => ({
        label: c.companyName,
        hint: c.file_number || 'No file number',
        icon: 'ri-building-line',
        href: companyUrl(c.companyId)
      }))

    return [...allowed.filter(p => p.label.toLowerCase().includes(q)), ...matches]
  }, [query, companies, canOpen])

  const go = (result?: Result) => {
    if (!result) return
    setOpen(false)
    router.push(result.href)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1

      setActive(i => (results.length ? (i + step + results.length) % results.length : 0))
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      go(results[active])
    }
  }

  return (
    <>
      {isBreakpointReached ? (
        <IconButton aria-label='Search' className='text-textSecondary' onClick={() => setOpen(true)}>
          <i className='ri-search-line' />
        </IconButton>
      ) : (
        <button
          type='button'
          onClick={() => setOpen(true)}
          style={{ font: 'inherit' }}
          className='flex items-center justify-between cursor-pointer gap-2 is-[320px] bs-9 pli-3 mis-4 rounded-lg bg-track text-textSecondary'
        >
          <span className='flex items-center gap-2 text-sm'>
            <i className='ri-search-line text-base' />
            Search companies and pages
          </span>
          <kbd className='text-xs'>⌘K</kbd>
        </button>
      )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth='sm'
        aria-label='Search'
        sx={{ '& .MuiDialog-container': { alignItems: 'flex-start', paddingBlockStart: '10vh' } }}
      >
        <div className='flex items-center gap-3 pli-4 border-be'>
          <i className='ri-search-line text-lg text-textSecondary' />
          <input
            autoFocus
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder='Search by company, file number or page'
            aria-label='Search by company, file number or page'
            style={{ font: 'inherit', outline: 'none' }}
            className='flex-auto bs-12 bg-transparent text-textPrimary'
          />
        </div>
        <div className='overflow-y-auto max-bs-[50vh] p-2'>
          {results.length === 0 && (
            <p className='p-6 text-center text-sm text-textSecondary'>Nothing matches “{query}”.</p>
          )}
          {results.map((result, index) => (
            <div
              key={result.href + result.label}
              role='button'
              ref={el => {
                if (index === active) el?.scrollIntoView({ block: 'nearest' })
              }}
              onMouseMove={() => setActive(index)}
              onClick={() => go(result)}
              className={`flex items-center gap-3 pli-3 plb-2 rounded-md cursor-pointer text-sm text-textPrimary ${
                index === active ? 'bg-actionHover' : ''
              }`}
            >
              <i className={`${result.icon} text-base text-textSecondary`} />
              <span className='flex-auto truncate'>{result.label}</span>
              <span className='text-xs text-textSecondary'>{result.hint}</span>
            </div>
          ))}
        </div>
      </Dialog>
    </>
  )
}

export default NavSearch
