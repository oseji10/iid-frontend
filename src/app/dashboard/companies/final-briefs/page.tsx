'use client'

import { useEffect, useMemo, useState } from 'react'

import Button from '@mui/material/Button'

import PageHeader from '../../../../components/ui/PageHeader'
import DataTable from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import SearchField from '../../../../components/ui/SearchField'
import RowAction from '../../../../components/ui/RowAction'
import Can from '../../../../components/auth/Can'
import CompanyLink from '../../../../components/ui/CompanyLink'
import CompanyPickerDialog from '../../../../components/ui/CompanyPickerDialog'
import StatusChip from '../../../../components/ui/StatusChip'
import FinalBriefsModal from '../../../components/final-briefs/FinalBriefsModal'
import CertificateModal from '../../../components/certificates/CertificateModal'
import FinalBriefStatusButton from '../../../components/FinalBriefStatusButton'
import SignButton from '../../../components/SignButton'
import { formatMoney } from '../../../../utils/format'
import { confirmDelete, showError } from '../../../../utils/dialogs'
import { deleteFinalBrief, downloadFinalBriefPdf, getFinalBriefs } from '../../../../../services/finalBriefs'
import type { FinalBrief } from '../../../../types/finalBrief'

type Editing = { companyId: number; companyName?: string; mode: 'create' | 'edit' | 'view'; id?: number }

const FinalBriefsPage = () => {
  const [rows, setRows] = useState<FinalBrief[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [certificateBrief, setCertificateBrief] = useState<FinalBrief | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = async () => {
    setError(null)
    try {
      setRows(await getFinalBriefs())
    } catch {
      setError('Final briefs could not be loaded.')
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
      `${r.companyName} ${r.yearOfClaim} ${r.niceRefNo ?? ''} ${r.status}`.toLowerCase().includes(q)
    )
  }, [rows, query])

  const edit = (row: FinalBrief, mode: 'edit' | 'view') =>
    setEditing({ companyId: row.companyId, companyName: row.companyName, mode, id: row.id })

  const download = async (row: FinalBrief) => {
    setBusyId(row.id)
    try {
      await downloadFinalBriefPdf(row)
    } catch {
      showError('The PDF could not be downloaded. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (row: FinalBrief) => {
    if (!(await confirmDelete(`the ${row.yearOfClaim} final brief`))) return
    try {
      await deleteFinalBrief(row.id)
      load()
    } catch {
      showError('The final brief could not be deleted.')
    }
  }

  const newButton = (
    <Can permission='final-briefs.manage'>
      <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => setPicking(true)}>
        New final brief
      </Button>
    </Can>
  )

  return (
    <>
      <PageHeader
        title='Final briefs'
        subtitle='The recommendation for each claim year, and the basis for its certificate and letter.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Final briefs' }]}
        actions={newButton}
      />
      <DataTable
        rows={filtered}
        getKey={r => r.id}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={<SearchField value={query} onChange={setQuery} placeholder='Search company, year or NICE ref.' />}
        empty={
          rows.length ? (
            <EmptyState icon='ri-search-line' title='No matching final briefs' description='Try a different search.' />
          ) : (
            <EmptyState
              icon='ri-file-text-line'
              title='No final briefs yet'
              description='Push an evaluation to create one with its figures filled in, or start one here.'
              action={newButton}
            />
          )
        }
        columns={[
          { label: 'Company', render: r => <CompanyLink id={r.companyId} name={r.companyName} tab='final-briefs' /> },
          { label: 'Claim year', render: r => r.yearOfClaim },
          { label: 'NICE ref.', render: r => r.niceRefNo || 'N/A' },
          { label: 'Recommended', align: 'right', nowrap: true, render: r => formatMoney(r.amountRecommended) },
          { label: 'Status', render: r => <StatusChip status={r.status} /> },
          { label: 'Certificate', render: r => <StatusChip status={r.hasCertificate ? 'Issued' : 'Not yet'} /> },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: r => (
              <>
                <RowAction label='View' icon='ri-eye-line' onClick={() => edit(r, 'view')} />
                <RowAction
                  label='Edit'
                  permission='final-briefs.manage'
                  icon='ri-pencil-line'
                  onClick={() => edit(r, 'edit')}
                />
                <FinalBriefStatusButton id={r.id} status={r.status} onDone={load} />
                <SignButton document='final-briefs' id={r.id} />
                <RowAction
                  label='Certificate'
                  permission='certificates.view'
                  icon='ri-award-line'
                  onClick={() => setCertificateBrief(r)}
                />
                <RowAction
                  label='Download PDF'
                  icon='ri-file-pdf-2-line'
                  busy={busyId === r.id}
                  onClick={() => download(r)}
                />
                <RowAction
                  label='Delete'
                  permission='final-briefs.delete'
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
        title='New final brief'
        onClose={() => setPicking(false)}
        onPick={c => {
          setPicking(false)
          setEditing({ companyId: c.companyId, companyName: c.companyName, mode: 'create' })
        }}
      />
      <FinalBriefsModal
        open={!!editing}
        company={editing}
        initialMode={editing?.mode}
        briefId={editing?.id}
        onClose={() => {
          setEditing(null)
          load()
        }}
      />
      <CertificateModal
        open={!!certificateBrief}
        brief={certificateBrief}
        onClose={() => {
          setCertificateBrief(null)
          load()
        }}
      />
    </>
  )
}

export default FinalBriefsPage