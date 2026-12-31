'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import PageHeader from '../../../../components/ui/PageHeader'
import DataTable from '../../../../components/ui/DataTable'
import EmptyState from '../../../../components/ui/EmptyState'
import Can from '../../../../components/auth/Can'
import { usePermissions } from '../../../../contexts/permissionsContext'
import RowAction from '../../../../components/ui/RowAction'
import StatusChip from '../../../../components/ui/StatusChip'
import CompanyFormDialog from '../../../components/CompanyFormDialog'
import AssetScheduleModal from '../../../components/AssetScheduleModal'
import EvaluationsModal from '../../../components/EvaluationModal'
import FinalBriefsModal from '../../../components/final-briefs/FinalBriefsModal'
import CertificateModal from '../../../components/certificates/CertificateModal'
import IssuanceLetterModal from '../../../components/IssuanceLetterModal'
import { apiErrorMessage } from '../../../../utils/apiError'
import { formatDate, formatMoney } from '../../../../utils/format'
import { showDone } from '../../../../utils/dialogs'
import {
  assignFileNumber,
  companyUrl,
  getCompany,
  getInspectionExtracts,
  openStatusReport
} from '../../../../../services/Companies'
import type { Company, InspectionExtract } from '../../../../../services/Companies'
import { getAssetSchedules } from '../../../../../services/AssetSchedules'
import { getEvaluations } from '../../../../../services/Evaluations'
import { getFinalBriefs } from '../../../../../services/finalBriefs'
import type { AssetSchedule } from '../../../../types/AssetSchedule'
import type { Evaluation } from '../../../../types/Evaluation'
import type { FinalBrief } from '../../../../types/finalBrief'

type TabKey = 'overview' | 'asset-schedules' | 'evaluations' | 'final-briefs' | 'extracts'
type Mode = 'list' | 'create' | 'edit' | 'view'
type Editor = { kind: 'schedule' | 'evaluation' | 'brief'; mode: Mode; id?: number }

type Records = {
  schedules: AssetSchedule[]
  evaluations: Evaluation[]
  briefs: FinalBrief[]
  extracts: InspectionExtract[]
}

const noRecords: Records = { schedules: [], evaluations: [], briefs: [], extracts: [] }

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='min-is-0'>
    <dt className='text-xs text-textSecondary'>{label}</dt>
    <dd className='m-0 mbs-0.5 text-sm text-textPrimary break-words'>{children || 'N/A'}</dd>
  </div>
)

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

const CompanyDetails = () => {
  const router = useRouter()
  const { can } = usePermissions()
  const params = useSearchParams()
  const companyId = Number(params.get('id'))
  const requestedTab = (params.get('tab') as TabKey) || 'overview'

  const [company, setCompany] = useState<Company | null>(null)
  const [records, setRecords] = useState<Records>(noRecords)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [failed, setFailed] = useState<string[]>([])

  const [editingCompany, setEditingCompany] = useState(false)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [certificateBrief, setCertificateBrief] = useState<FinalBrief | null>(null)
  const [letterBrief, setLetterBrief] = useState<FinalBrief | null>(null)

  const [numberOpen, setNumberOpen] = useState(false)
  const [number, setNumber] = useState('')
  const [numberError, setNumberError] = useState<string | null>(null)
  const [assigning, setAssigning] = useState(false)

  const load = useCallback(async () => {
    if (!companyId) {
      setLoading(false)

      return
    }

    setError(null)
    try {
      const found = await getCompany(companyId)

      setCompany(found)
      if (!found) return

      // One failing list should not hide the others
      const [schedules, evaluations, briefs, extracts] = await Promise.allSettled([
        can(['asset-schedules.view', 'evaluations.manage']) ? getAssetSchedules(companyId) : [],
        can('evaluations.view') ? getEvaluations(companyId) : [],
        can(['final-briefs.view', 'certificates.view']) ? getFinalBriefs(companyId) : [],
        can('extracts.view') ? getInspectionExtracts() : []
      ])

      const list = <T,>(result: PromiseSettledResult<T[]>) => (result.status === 'fulfilled' ? result.value : [])

      setFailed(
        [
          schedules.status === 'rejected' && 'asset schedules',
          evaluations.status === 'rejected' && 'evaluations',
          briefs.status === 'rejected' && 'final briefs',
          extracts.status === 'rejected' && 'extracts'
        ].filter(Boolean) as string[]
      )
      setRecords({
        schedules: list(schedules),
        evaluations: list(evaluations),
        briefs: list(briefs),

        // Extracts store the company's name, not its id
        extracts: list(extracts).filter(e => e.companyName === found.companyName)
      })
    } catch {
      setError('This company could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [companyId, can])

  useEffect(() => {
    setLoading(true)
    load()
  }, [load])

  const crumbs = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Companies', href: '/dashboard/companies' }
  ]

  if (loading) {
    return (
      <>
        <PageHeader title={<Skeleton width={280} />} breadcrumbs={crumbs} />
        <Skeleton variant='rounded' height={120} className='mbe-6' />
        <Skeleton variant='rounded' height={320} />
      </>
    )
  }

  if (error || !company) {
    return (
      <>
        <PageHeader title='Company' breadcrumbs={crumbs} />
        <Card>
          <EmptyState
            icon='ri-building-line'
            title={error ?? 'Company not found'}
            description={
              error ? 'Check your connection and try again.' : 'It may have been removed, or the link is wrong.'
            }
            action={
              error ? (
                <Button variant='contained' onClick={load}>
                  Try again
                </Button>
              ) : (
                <Button component={Link} href='/dashboard/companies' variant='contained'>
                  All companies
                </Button>
              )
            }
          />
        </Card>
      </>
    )
  }

  const { schedules, evaluations, briefs, extracts } = records
  const issued = briefs.filter(b => b.hasCertificate)

  const steps = [
    {
      label: 'File number',
      done: !!company.file_number,
      detail: company.file_number || 'Not assigned',
      cta: 'Assign file number',
      view: true,
      manage: can('companies.manage'),
      open: () => setNumberOpen(true)
    },
    {
      label: 'Asset schedule',
      done: schedules.length > 0,
      detail: `${schedules.length} on file`,
      cta: 'Add asset schedule',
      view: can('asset-schedules.view'),
      manage: can('asset-schedules.manage'),
      open: () => setEditor({ kind: 'schedule', mode: 'create' })
    },
    {
      label: 'Evaluation',
      done: evaluations.length > 0,
      detail: `${evaluations.length} on file`,
      cta: 'Add evaluation',
      view: can('evaluations.view'),
      manage: can('evaluations.manage'),

      // The list offers "Generate from Asset Schedule"
      open: () => setEditor({ kind: 'evaluation', mode: 'list' })
    },
    {
      label: 'Final brief',
      done: briefs.length > 0,
      detail: `${briefs.length} on file`,
      cta: can('evaluations.manage') && evaluations[0] ? 'Push an evaluation' : 'Add final brief',
      view: can(['final-briefs.view', 'certificates.view']),
      manage:
        can(['evaluations.manage', 'final-briefs.manage']) && (can('final-briefs.manage') || evaluations.length > 0),
      open: () =>
        setEditor(
          can('evaluations.manage') && evaluations[0]
            ? { kind: 'evaluation', mode: 'view', id: evaluations[0].id }
            : { kind: 'brief', mode: 'create' }
        )
    },
    {
      label: 'Certificate',
      done: briefs.length > 0 && issued.length === briefs.length,
      detail: briefs.length ? `${issued.length} of ${briefs.length} issued` : 'None issued',
      cta: 'Issue certificate',
      view: can(['final-briefs.view', 'certificates.view']),
      manage: can('certificates.manage'),
      open: () => setCertificateBrief(briefs.find(b => !b.hasCertificate) ?? null)
    }
  ]

  // Without access to a step's records, its progress is unknown, so nothing can be marked as next
  const firstOpen = steps.findIndex(s => !s.done || !s.view)
  const current = steps[firstOpen]?.view ? firstOpen : -1

  const tabs = [
    { value: 'asset-schedules', label: 'Asset schedules', count: schedules.length, view: can('asset-schedules.view') },
    { value: 'evaluations', label: 'Evaluations', count: evaluations.length, view: can('evaluations.view') },
    {
      value: 'final-briefs',
      label: 'Final briefs',
      count: briefs.length,
      view: can(['final-briefs.view', 'certificates.view'])
    },
    { value: 'extracts', label: 'Extracts', count: extracts.length, view: can('extracts.view') }
  ].filter(t => t.view)

  // A link can name a tab this role does not have
  const tab = tabs.some(t => t.value === requestedTab) ? requestedTab : 'overview'

  const closeEditor = () => {
    setEditor(null)
    load()
  }

  const handleAssign = async () => {
    setAssigning(true)
    setNumberError(null)
    try {
      const assigned = await assignFileNumber(company.companyId, number.trim())

      setNumberOpen(false)
      setNumber('')
      showDone(`File number ${assigned} assigned`)
      load()
    } catch (err) {
      setNumberError(apiErrorMessage(err, 'The file number could not be assigned.'))
    } finally {
      setAssigning(false)
    }
  }

  const addButton = (label: string, permission: string, onClick: () => void) =>
    can(permission) && (
      <Button size='small' variant='contained' startIcon={<i className='ri-add-line' />} onClick={onClick}>
        {label}
      </Button>
    )

  return (
    <>
      <PageHeader
        title={
          <span className='flex flex-wrap items-center gap-2.5'>
            {company.companyName} <StatusChip status={company.status} />
          </span>
        }
        subtitle={[company.file_number && `File ${company.file_number}`, company.companyCity, company.state]
          .filter(Boolean)
          .join(' · ')}
        breadcrumbs={[...crumbs, { label: company.companyName }]}
        actions={
          <>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={<i className='ri-file-pdf-2-line' />}
              onClick={() => openStatusReport(company.companyId)}
            >
              Schedule II report
            </Button>
            <Can permission='companies.manage'>
              <Button
                variant='outlined'
                color='secondary'
                startIcon={<i className='ri-pencil-line' />}
                onClick={() => setEditingCompany(true)}
              >
                Edit
              </Button>
            </Can>
          </>
        }
      />

      {failed.length > 0 && (
        <Alert severity='warning' className='mbe-6'>
          Some records could not be loaded: {failed.join(', ')}. The steps below may be incomplete.
        </Alert>
      )}

      {/* Claims workflow */}
      <Card className='mbe-6'>
        <ol className='list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-5'>
          {steps.map((step, index) => {
            const isCurrent = index === current

            return (
              <li
                key={step.label}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex flex-col items-start gap-1 p-4 border-be sm:border-be-0 sm:border-ie last:border-0 ${
                  isCurrent ? 'bg-primaryLighter' : ''
                }`}
              >
                <span className='flex items-center gap-2'>
                  <span
                    className={`flex items-center justify-center shrink-0 is-5 bs-5 rounded-full text-xs font-semibold ${
                      step.done
                        ? 'bg-success text-white'
                        : isCurrent
                          ? 'bg-primary text-white'
                          : 'border bg-track text-textSecondary'
                    }`}
                  >
                    {step.done ? <i className='ri-check-line text-sm' /> : index + 1}
                  </span>
                  <span className='text-sm font-semibold text-textPrimary'>{step.label}</span>
                </span>
                <span className='text-xs text-textSecondary'>{step.view ? step.detail : 'Not open to your role'}</span>
                {isCurrent && step.manage && (
                  <Button size='small' variant='contained' className='mbs-2' onClick={step.open}>
                    {step.cta}
                  </Button>
                )}
              </li>
            )
          })}
        </ol>
      </Card>

      <Tabs
        value={tab}
        onChange={(_, next) =>
          router.replace(companyUrl(companyId, next === 'overview' ? undefined : next), { scroll: false })
        }
        variant='scrollable'
        className='mbe-6'
      >
        <Tab label='Overview' value='overview' />
        {tabs.map(t => (
          <Tab key={t.value} label={`${t.label} (${t.count})`} value={t.value} />
        ))}
      </Tabs>

      {tab === 'overview' && (
        <Card className='p-5'>
          <dl className='m-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            <Detail label='Nature of business'>{company.natureOfBusiness}</Detail>
            <Detail label='Phone'>
              <RedactablePhone phone={company.companyPhone} />
            </Detail>
            <Detail label='Email'>
              {company.companyEmail && (
                <a href={`mailto:${company.companyEmail}`} className='hover:underline'>
                  {company.companyEmail}
                </a>
              )}
            </Detail>
            <Detail label='Address'>
              {[company.companyAddress, company.companyCity, company.LGA, company.state].filter(Boolean).join(', ')}
            </Detail>
            <Detail label='TIN'>{company.TIN}</Detail>
            <Detail label='Date of incorporation'>{formatDate(company.dateOfIncorporation)}</Detail>
            <Detail label='On stock exchange'>{company.onStockExchange}</Detail>
            <Detail label='Date listed'>{formatDate(company.dateListedOnSE)}</Detail>
            <Detail label='Registered'>{formatDate(company.created_at)}</Detail>
          </dl>
        </Card>
      )}

      {tab === 'asset-schedules' && (
        <DataTable
          rows={schedules}
          getKey={r => r.id}
          toolbar={addButton('New asset schedule', 'asset-schedules.manage', () =>
            setEditor({ kind: 'schedule', mode: 'create' })
          )}
          empty={<EmptyState icon='ri-list-check-2' title='No asset schedules for this company yet' />}
          columns={[
            { label: 'Claim year', render: r => r.yearOfClaim },
            { label: 'NICE no.', render: r => r.niceNo || 'N/A' },
            { label: 'Claimed', align: 'right', nowrap: true, render: r => formatMoney(r.totalClaimed) },
            { label: 'Approved', align: 'right', nowrap: true, render: r => formatMoney(r.totalApproved) },
            {
              label: 'Actions',
              align: 'right',
              nowrap: true,
              render: r => (
                <>
                  <RowAction
                    label='View'
                    icon='ri-eye-line'
                    onClick={() => setEditor({ kind: 'schedule', mode: 'view', id: r.id })}
                  />
                  <RowAction
                    label='Edit'
                    permission='asset-schedules.manage'
                    icon='ri-pencil-line'
                    onClick={() => setEditor({ kind: 'schedule', mode: 'edit', id: r.id })}
                  />
                </>
              )
            }
          ]}
        />
      )}

      {tab === 'evaluations' && (
        <DataTable
          rows={evaluations}
          getKey={r => r.id}
          toolbar={addButton('New evaluation', 'evaluations.manage', () =>
            setEditor({ kind: 'evaluation', mode: 'list' })
          )}
          empty={<EmptyState icon='ri-scales-3-line' title='No evaluations for this company yet' />}
          columns={[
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
            { label: 'Prepared by', render: r => r.preparedBy || 'N/A' },
            {
              label: 'Actions',
              align: 'right',
              nowrap: true,
              render: r => (
                <>
                  <RowAction
                    label='View and push to final brief'
                    icon='ri-eye-line'
                    onClick={() => setEditor({ kind: 'evaluation', mode: 'view', id: r.id })}
                  />
                  <RowAction
                    label='Edit'
                    permission='evaluations.manage'
                    icon='ri-pencil-line'
                    onClick={() => setEditor({ kind: 'evaluation', mode: 'edit', id: r.id })}
                  />
                </>
              )
            }
          ]}
        />
      )}

      {tab === 'final-briefs' && (
        <DataTable
          rows={briefs}
          getKey={r => r.id}
          toolbar={addButton('New final brief', 'final-briefs.manage', () =>
            setEditor({ kind: 'brief', mode: 'create' })
          )}
          empty={<EmptyState icon='ri-file-text-line' title='No final briefs for this company yet' />}
          columns={[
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
                  <RowAction
                    label='View'
                    permission='final-briefs.view'
                    icon='ri-eye-line'
                    onClick={() => setEditor({ kind: 'brief', mode: 'view', id: r.id })}
                  />
                  <RowAction
                    label='Edit'
                    permission='final-briefs.manage'
                    icon='ri-pencil-line'
                    onClick={() => setEditor({ kind: 'brief', mode: 'edit', id: r.id })}
                  />
                  <RowAction
                    label='Certificate'
                    permission='certificates.view'
                    icon='ri-award-line'
                    onClick={() => setCertificateBrief(r)}
                  />
                  <RowAction
                    label='Issuance letter'
                    permission='certificates.view'
                    icon='ri-mail-line'
                    onClick={() => setLetterBrief(r)}
                  />
                </>
              )
            }
          ]}
        />
      )}

      {tab === 'extracts' && (
        <DataTable
          rows={extracts}
          getKey={r => r.extractId}
          toolbar={
            can('extracts.manage') && (
              <Button
                size='small'
                component={Link}
                href={`/dashboard/inspection-extraction/new-extract?companyId=${company.companyId}`}
                variant='contained'
                startIcon={<i className='ri-add-line' />}
              >
                New extract
              </Button>
            )
          }
          empty={<EmptyState icon='ri-search-eye-line' title='No inspection extracts for this company yet' />}
          columns={[
            { label: 'Extract', render: r => `#${r.extractId}` },
            { label: 'Items', render: r => r.inspection_items?.length ?? 0 },
            { label: 'Created', nowrap: true, render: r => formatDate(r.created_at) },
            {
              label: 'Actions',
              align: 'right',
              render: r => (
                <RowAction
                  label='View'
                  icon='ri-eye-line'
                  onClick={() => router.push(`/dashboard/inspection-extraction?open=${r.extractId}`)}
                />
              )
            }
          ]}
        />
      )}

      <Dialog open={numberOpen} onClose={() => setNumberOpen(false)} fullWidth maxWidth='xs'>
        <DialogTitle>Assign file number</DialogTitle>
        <DialogContent>
          <Typography className='mbe-4'>
            Enter the number from the company’s paper file, or leave this empty to use the next number. It cannot be
            changed here afterwards.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label='File number'
            value={number}
            onChange={e => setNumber(e.target.value)}
            error={!!numberError}
            helperText={numberError}
          />
        </DialogContent>
        <DialogActions>
          <Button color='secondary' onClick={() => setNumberOpen(false)}>
            Cancel
          </Button>
          <Button variant='contained' disabled={assigning} onClick={handleAssign}>
            {assigning ? 'Assigning...' : number.trim() ? 'Assign this number' : 'Use next number'}
          </Button>
        </DialogActions>
      </Dialog>

      <CompanyFormDialog
        open={editingCompany}
        company={company}
        onClose={() => setEditingCompany(false)}
        onSaved={() => {
          setEditingCompany(false)
          load()
        }}
      />
      <AssetScheduleModal
        open={editor?.kind === 'schedule'}
        company={company}
        initialMode={editor?.mode}
        recordId={editor?.id}
        onClose={closeEditor}
      />
      <EvaluationsModal
        open={editor?.kind === 'evaluation'}
        company={company}
        initialMode={editor?.mode}
        recordId={editor?.id}
        onClose={closeEditor}
      />
      <FinalBriefsModal
        open={editor?.kind === 'brief'}
        company={company}
        initialMode={editor?.mode}
        briefId={editor?.id}
        onClose={closeEditor}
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

const CompanyDetailsPage = () => (
  <Suspense fallback={null}>
    <CompanyDetails />
  </Suspense>
)

export default CompanyDetailsPage