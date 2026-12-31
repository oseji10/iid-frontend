'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import SearchField from '../../../components/ui/SearchField'
import RowAction from '../../../components/ui/RowAction'
import Can from '../../../components/auth/Can'
import CompanyLink from '../../../components/ui/CompanyLink'
import StatusChip from '../../../components/ui/StatusChip'
import CompanyFormDialog from '../../components/CompanyFormDialog'
import { companyUrl, getCompanies, openStatusReport } from '../../../../services/Companies'
import type { Company } from '../../../../services/Companies'

type Filter = 'all' | 'numbered' | 'unnumbered'

/**
 * Phone number that is masked by default with a toggle to reveal it.
 * e.g. "08012345678" -> "080••••••78"
 */
const RedactablePhone = ({ phone }: { phone?: string | null }) => {
  const [revealed, setRevealed] = useState(false)
  const raw = (phone ?? '').trim()

  if (!raw) return <>N/A</>

  // Keep the first 3 and last 2 digits visible; mask the rest
  const mask = (value: string) => {
    const visibleStart = 3
    const visibleEnd = 2

    if (value.length <= visibleStart + visibleEnd) {
      return value.replace(/\d/g, '•')
    }

    return `${value.slice(0, visibleStart)}${'•'.repeat(value.length - visibleStart - visibleEnd)}${value.slice(
      -visibleEnd
    )}`
  }

  return (
    <span className='inline-flex items-center gap-1'>
      <span className='tabular-nums'>{revealed ? raw : mask(raw)}</span>
      <Tooltip title={revealed ? 'Hide phone number' : 'Show phone number'}>
        <IconButton
          size='small'
          aria-label={revealed ? 'Hide phone number' : 'Show phone number'}
          onClick={() => setRevealed(v => !v)}
          className='!p-0.5 !text-textSecondary hover:!text-textPrimary'
        >
          <i className={revealed ? 'ri-eye-off-line text-base' : 'ri-eye-line text-base'} />
        </IconButton>
      </Tooltip>
    </span>
  )
}

const Companies = () => {
  const router = useRouter()
  const params = useSearchParams()

  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)

  const load = async () => {
    setError(null)
    try {
      setCompanies(await getCompanies())
    } catch {
      setError('Companies could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  // Other pages link here with ?new=1 or ?filter=unnumbered
  useEffect(() => {
    if (params.get('new')) setCreating(true)
    if (params.get('filter') === 'unnumbered') setFilter('unnumbered')
  }, [params])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return companies.filter(
      c =>
        (filter === 'all' || (filter === 'numbered') === !!c.file_number) &&
        `${c.companyName} ${c.file_number ?? ''} ${c.state ?? ''} ${c.companyId}`.toLowerCase().includes(q)
    )
  }, [companies, query, filter])

  const closeForm = () => {
    setCreating(false)
    setEditing(null)
    if (params.get('new')) router.replace('/dashboard/companies')
  }

  const newButton = (
    <Can permission='companies.manage'>
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => setCreating(true)}>
        New company
      </Button>
    </Can>
  )

  return (
    <>
      <PageHeader
        title='Companies'
        subtitle='Open a company to see its profile and work through its claims.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Companies' }]}
        actions={newButton}
      />
      <DataTable
        rows={filtered}
        getKey={c => c.companyId}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={
          <>
            <SearchField value={query} onChange={setQuery} placeholder='Search name, file number or state' />
            <TextField
              select
              value={filter}
              onChange={e => setFilter(e.target.value as Filter)}
              className='is-full sm:is-[210px]'
              inputProps={{ 'aria-label': 'Filter by file number' }}
            >
              <MenuItem value='all'>All companies</MenuItem>
              <MenuItem value='numbered'>With a file number</MenuItem>
              <MenuItem value='unnumbered'>Without a file number</MenuItem>
            </TextField>
          </>
        }
        empty={
          companies.length ? (
            <EmptyState
              icon='ri-search-line'
              title='No matching companies'
              description='Try a different search or filter.'
            />
          ) : (
            <EmptyState
              icon='ri-building-line'
              title='No companies yet'
              description='Register a company to start its claims.'
              action={newButton}
            />
          )
        }
        columns={[
          { label: 'Company', render: c => <CompanyLink id={c.companyId} name={c.companyName} /> },
          {
            label: 'File number',
            nowrap: true,
            render: c => c.file_number || <span className='text-textSecondary'>Not assigned</span>
          },
          { label: 'Location', render: c => [c.companyCity, c.state].filter(Boolean).join(', ') || 'N/A' },
          { label: 'Phone', nowrap: true, render: c => <RedactablePhone phone={c.companyPhone} /> },
          { label: 'Status', render: c => <StatusChip status={c.status} /> },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: c => (
              <>
                <RowAction label='Open' icon='ri-eye-line' onClick={() => router.push(companyUrl(c.companyId))} />
                <RowAction
                  label='Edit'
                  permission='companies.manage'
                  icon='ri-pencil-line'
                  onClick={() => setEditing(c)}
                />
                <RowAction
                  label='Schedule II report'
                  icon='ri-file-pdf-2-line'
                  onClick={() => openStatusReport(c.companyId)}
                />
              </>
            )
          }
        ]}
      />
      <CompanyFormDialog
        open={creating || !!editing}
        company={editing}
        onClose={closeForm}
        onSaved={id => {
          if (creating) router.push(companyUrl(id))
          else {
            closeForm()
            load()
          }
        }}
      />
    </>
  )
}

const CompaniesPage = () => (
  <Suspense fallback={null}>
    <Companies />
  </Suspense>
)

export default CompaniesPage