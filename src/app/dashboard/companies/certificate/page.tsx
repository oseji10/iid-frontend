'use client'

import { useEffect, useMemo, useState } from 'react'

import Link from 'next/link'

import Button from '@mui/material/Button'

import PageHeader from '../../../../components/ui/PageHeader'
import DataTable from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import SearchField from '../../../../components/ui/SearchField'
import RowAction from '../../../../components/ui/RowAction'
import CompanyLink from '../../../../components/ui/CompanyLink'
import StatusChip from '../../../../components/ui/StatusChip'
import CertificateModal from '../../../components/certificates/CertificateModal'
import IssuanceLetterModal from '../../../components/IssuanceLetterModal'
import { formatMoney } from '../../../../utils/format'
import { showError } from '../../../../utils/dialogs'
import { downloadCertificatePdf } from '../../../../../services/Certificates'
import { getFinalBriefs } from '../../../../../services/finalBriefs'
import type { FinalBrief } from '../../../../types/finalBrief'

// A certificate belongs to a final brief, so this lists the briefs and what has been issued for each
const CertificatesPage = () => {
  const [rows, setRows] = useState<FinalBrief[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [certificateBrief, setCertificateBrief] = useState<FinalBrief | null>(null)
  const [letterBrief, setLetterBrief] = useState<FinalBrief | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const load = async () => {
    setError(null)
    try {
      setRows(await getFinalBriefs())
    } catch {
      setError('Certificates could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return rows.filter(r => `${r.companyName} ${r.yearOfClaim}`.toLowerCase().includes(q))
  }, [rows, query])

  const download = async (row: FinalBrief) => {
    setBusyId(row.id)
    try {
      await downloadCertificatePdf(row.id, row)
    } catch {
      showError('The certificate could not be downloaded. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title='Certificates'
        subtitle='Certificates of acceptance and issuance letters, one for each final brief.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Certificates' }]}
      />
      <DataTable
        rows={filtered}
        getKey={r => r.id}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={<SearchField value={query} onChange={setQuery} placeholder='Search company or year' />}
        empty={
          rows.length ? (
            <EmptyState icon='ri-search-line' title='No matching certificates' description='Try a different search.' />
          ) : (
            <EmptyState
              icon='ri-award-line'
              title='Nothing to certify yet'
              description='Certificates are issued from final briefs. Create a final brief first.'
              action={
                <Button component={Link} href='/dashboard/companies/final-briefs' variant='contained'>
                  Go to final briefs
                </Button>
              }
            />
          )
        }
        columns={[
          { label: 'Company', render: r => <CompanyLink id={r.companyId} name={r.companyName} tab='final-briefs' /> },
          { label: 'Claim year', render: r => r.yearOfClaim },
          { label: 'Amount accepted', align: 'right', nowrap: true, render: r => formatMoney(r.amountRecommended) },
          { label: 'Brief', render: r => <StatusChip status={r.status} /> },
          { label: 'Certificate', render: r => <StatusChip status={r.hasCertificate ? 'Issued' : 'Not yet'} /> },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: r => (
              <>
                <RowAction
                  permission={r.hasCertificate ? 'certificates.view' : 'certificates.manage'}
                  label={r.hasCertificate ? 'Open certificate' : 'Issue certificate'}
                  icon={r.hasCertificate ? 'ri-pencil-line' : 'ri-award-line'}
                  onClick={() => setCertificateBrief(r)}
                />
                {r.hasCertificate && (
                  <RowAction
                    label='Download certificate'
                    icon='ri-file-pdf-2-line'
                    busy={busyId === r.id}
                    onClick={() => download(r)}
                  />
                )}
                <RowAction label='Issuance letter' icon='ri-mail-line' onClick={() => setLetterBrief(r)} />
              </>
            )
          }
        ]}
      />
      <CertificateModal
        open={!!certificateBrief}
        brief={certificateBrief}
        onClose={() => {
          setCertificateBrief(null)
          load()
        }}
      />
      <IssuanceLetterModal open={!!letterBrief} brief={letterBrief} onClose={() => setLetterBrief(null)} />
    </>
  )
}

export default CertificatesPage
