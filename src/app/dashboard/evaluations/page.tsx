'use client'

import { useEffect, useMemo, useState } from 'react'

import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import SearchField from '../../../components/ui/SearchField'
import RowAction from '../../../components/ui/RowAction'
import Can from '../../../components/auth/Can'
import CompanyLink from '../../../components/ui/CompanyLink'
import CompanyPickerDialog from '../../../components/ui/CompanyPickerDialog'
import EvaluationsModal from '../../components/EvaluationModal'
import { formatDate, formatMoney } from '../../../utils/format'
import { confirmDelete, showError } from '../../../utils/dialogs'
import { deleteEvaluation, getEvaluations } from '../../../../services/Evaluations'
import DownloadEvaluationButton from '../../components/DownloadEvaluationButton'
import SignButton from '../../components/SignButton'
import type { Evaluation } from '../../../types/Evaluation'

type Editing = { companyId: number; companyName?: string; mode: 'create' | 'edit' | 'view' | 'list'; id?: number }

const EvaluationsPage = () => {
  const [rows, setRows] = useState<Evaluation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState<Editing | null>(null)

  const load = async () => {
    setError(null)
    try {
      setRows(await getEvaluations())
    } catch {
      setError('Evaluations could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return rows.filter(r =>
      `${r.companyName} ${r.preparedBy ?? ''} ${r.years.map(y => y.year).join(' ')}`.toLowerCase().includes(q)
    )
  }, [rows, query])

  const edit = (row: Evaluation, mode: 'edit' | 'view') =>
    setEditing({ companyId: row.companyId, companyName: row.companyName, mode, id: row.id })

  const remove = async (row: Evaluation) => {
    if (!(await confirmDelete(`this evaluation for ${row.companyName ?? 'the company'}`))) return
    try {
      await deleteEvaluation(row.id)
      load()
    } catch {
      showError('The evaluation could not be deleted.')
    }
  }

  const newButton = (
    <Can permission='evaluations.manage'>
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => setPicking(true)}>
        New evaluation
      </Button>
    </Can>
  )

  return (
    <>
      <PageHeader
        title='Evaluations'
        subtitle='Assessed cost centres and disallowances. Push an evaluation to create or update its final brief.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Evaluations' }]}
        actions={newButton}
      />
      <DataTable
        rows={filtered}
        getKey={r => r.id}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={<SearchField value={query} onChange={setQuery} placeholder='Search company, year or officer' />}
        empty={
          rows.length ? (
            <EmptyState icon='ri-search-line' title='No matching evaluations' description='Try a different search.' />
          ) : (
            <EmptyState
              icon='ri-scales-3-line'
              title='No evaluations yet'
              description='You can generate one from a company’s asset schedule instead of typing the figures again.'
              action={newButton}
            />
          )
        }
        columns={[
          { label: 'Company', render: r => <CompanyLink id={r.companyId} name={r.companyName} tab='evaluations' /> },
          { label: 'Date', nowrap: true, render: r => formatDate(r.evaluationDate) },
          {
            label: 'Years covered',
            render: r => (
              <div className='flex flex-wrap gap-1'>
                {r.years.map(y => (
                  <Chip key={y.id ?? y.year} size='small' label={y.year} />
                ))}
              </div>
            )
          },
          {
            label: 'Recommended',
            align: 'right',
            nowrap: true,
            render: r => formatMoney(r.years.reduce((sum, y) => sum + (y.grandTotal ?? 0), 0))
          },
          { label: 'Prepared by', render: r => r.preparedBy || 'N/A' },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: r => (
              <>
                <RowAction label='View and push to final brief' icon='ri-eye-line' onClick={() => edit(r, 'view')} />

                <DownloadEvaluationButton id={r.id} companyName={r.companyName} />
                <SignButton document='evaluations' id={r.id} />

                <RowAction
                  label='Edit'
                  permission='evaluations.manage'
                  icon='ri-pencil-line'
                  onClick={() => edit(r, 'edit')}
                />
                <RowAction
                  label='Delete'
                  permission='evaluations.delete'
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
        title='New evaluation'
        onClose={() => setPicking(false)}
        onPick={c => {
          setPicking(false)

          // Open on the list, where "Generate from Asset Schedule" is offered too
          setEditing({ companyId: c.companyId, companyName: c.companyName, mode: 'list' })
        }}
      />
      <EvaluationsModal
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

export default EvaluationsPage