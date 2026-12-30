'use client'

import { useEffect, useMemo, useState } from 'react'

import Button from '@mui/material/Button'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import SearchField from '../../../components/ui/SearchField'
import RowAction from '../../../components/ui/RowAction'
import Can from '../../../components/auth/Can'
import CompanyLink from '../../../components/ui/CompanyLink'
import CompanyPickerDialog from '../../../components/ui/CompanyPickerDialog'
import StatusChip from '../../../components/ui/StatusChip'
import AssetScheduleModal from '../../components/AssetScheduleModal'
import { formatMoney } from '../../../utils/format'
import { confirmDelete, showError } from '../../../utils/dialogs'
import { deleteAssetSchedule, downloadAssetSchedulePdf, getAssetSchedules } from '../../../../services/AssetSchedules'
import type { AssetSchedule } from '../../../types/AssetSchedule'

type Editing = { companyId: number; companyName?: string; mode: 'create' | 'edit' | 'view'; id?: number }

const AssetSchedulesPage = () => {
  const [rows, setRows] = useState<AssetSchedule[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = async () => {
    setError(null)
    try {
      setRows(await getAssetSchedules())
    } catch {
      setError('Asset schedules could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return rows.filter(r => `${r.companyName} ${r.yearOfClaim} ${r.niceNo ?? ''}`.toLowerCase().includes(q))
  }, [rows, query])

  const edit = (row: AssetSchedule, mode: 'edit' | 'view') =>
    setEditing({ companyId: row.companyId, companyName: row.companyName, mode, id: row.id })

  const download = async (row: AssetSchedule) => {
    setBusyId(row.id)
    try {
      await downloadAssetSchedulePdf(row.id, row)
    } catch {
      showError('The PDF could not be downloaded. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (row: AssetSchedule) => {
    if (!(await confirmDelete(`the ${row.yearOfClaim} asset schedule`))) return
    try {
      await deleteAssetSchedule(row.id)
      load()
    } catch {
      showError('The asset schedule could not be deleted.')
    }
  }

  const newButton = (
    <Can permission='asset-schedules.manage'>
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => setPicking(true)}>
        New asset schedule
      </Button>
    </Can>
  )

  return (
    <>
      <PageHeader
        title='Asset schedules'
        subtitle='Claimed and approved asset figures, by company and claim year.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Asset schedules' }]}
        actions={newButton}
      />
      <DataTable
        rows={filtered}
        getKey={r => r.id}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={<SearchField value={query} onChange={setQuery} placeholder='Search company, year or NICE no.' />}
        empty={
          rows.length ? (
            <EmptyState
              icon='ri-search-line'
              title='No matching asset schedules'
              description='Try a different search.'
            />
          ) : (
            <EmptyState
              icon='ri-list-check-2'
              title='No asset schedules yet'
              description='An asset schedule is the first record in a claim, once the company has a file number.'
              action={newButton}
            />
          )
        }
        columns={[
          {
            label: 'Company',
            render: r => <CompanyLink id={r.companyId} name={r.companyName} tab='asset-schedules' />
          },
          { label: 'Claim year', render: r => r.yearOfClaim },
          { label: 'NICE no.', render: r => r.niceNo || 'N/A' },
          { label: 'Claimed', align: 'right', nowrap: true, render: r => formatMoney(r.totalClaimed) },
          { label: 'Approved', align: 'right', nowrap: true, render: r => formatMoney(r.totalApproved) },
          { label: 'Final brief', render: r => <StatusChip status={r.finalBriefExists ? 'Created' : 'Not yet'} /> },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: r => (
              <>
                <RowAction label='View' icon='ri-eye-line' onClick={() => edit(r, 'view')} />
                <RowAction
                  label='Edit'
                  permission='asset-schedules.manage'
                  icon='ri-pencil-line'
                  onClick={() => edit(r, 'edit')}
                />
                <RowAction
                  label='Download PDF'
                  icon='ri-file-pdf-2-line'
                  busy={busyId === r.id}
                  onClick={() => download(r)}
                />
                <RowAction
                  label='Delete'
                  permission='asset-schedules.delete'
                  icon='ri-delete-bin-line'
                  danger
                  onClick={() => remove(r)}
                />
              </>
            )
          }
        ]}
      />
      <CompanyPickerDialog
        open={picking}
        title='New asset schedule'
        onClose={() => setPicking(false)}
        onPick={c => {
          setPicking(false)
          setEditing({ companyId: c.companyId, companyName: c.companyName, mode: 'create' })
        }}
      />
      <AssetScheduleModal
        open={!!editing}
        company={editing}
        initialMode={editing?.mode}
        recordId={editing?.id}
        onClose={() => {
          setEditing(null)
          load()
        }}
      />
    </>
  )
}

export default AssetSchedulesPage
