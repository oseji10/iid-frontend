'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import { downloadCsv } from '../../../utils/exportCsv'
import { usePermissions } from '../../../contexts/permissionsContext'
import { formatDate, formatMoney } from '../../../utils/format'
import { getCompanies, getInspectionExtracts } from '../../../../services/Companies'
import { getAssetSchedules } from '../../../../services/AssetSchedules'
import { getEvaluations } from '../../../../services/Evaluations'
import { getFinalBriefs } from '../../../../services/finalBriefs'

type Kind = 'text' | 'money' | 'number' | 'date'
type Value = string | number | null | undefined
type Field = { label: string; kind?: Kind; total?: boolean }
type Row = { key: string; year?: string; state?: string | null; values: Value[] }
type Report = { needs?: string | string[]; label: string; description: string; fields: Field[]; load: () => Promise<Row[]> }

// To add a report: list its columns, then return one row of values in the same order
const reports: Record<string, Report> = {
  companies: {
    label: 'Company register',
    description: 'Every registered company with its file number and contact details.',
    fields: [
      { label: 'File number' },
      { label: 'Company' },
      { label: 'City' },
      { label: 'State' },
      { label: 'Phone' },
      { label: 'Email' },
      { label: 'TIN' },
      { label: 'Status' }
    ],
    load: async () =>
      (await getCompanies()).map(c => ({
        key: String(c.companyId),
        values: [c.file_number, c.companyName, c.companyCity, c.state, c.companyPhone, c.companyEmail, c.TIN, c.status]
      }))
  },
  claims: {
    needs: ['final-briefs.view', 'certificates.view'],
    label: 'Claims and recommendations',
    description: 'Claimed, recommended and disallowed amounts from final briefs.',
    fields: [
      { label: 'Claim year' },
      { label: 'Company' },
      { label: 'NICE ref.' },
      { label: 'Claimed', kind: 'money', total: true },
      { label: 'Recommended', kind: 'money', total: true },
      { label: 'Disallowed', kind: 'money', total: true },
      { label: 'Status' }
    ],
    load: async () =>
      (await getFinalBriefs()).map(b => ({
        key: String(b.id),
        year: b.yearOfClaim,
        values: [
          b.yearOfClaim,
          b.companyName,
          b.niceRefNo,
          b.amountClaimed,
          b.amountRecommended,
          b.disallowanceAmount,
          b.status
        ]
      }))
  },
  certificates: {
    needs: ['final-briefs.view', 'certificates.view'],
    label: 'Certificates issued and outstanding',
    description: 'Which final briefs have a certificate of acceptance and which are waiting.',
    fields: [
      { label: 'Claim year' },
      { label: 'Company' },
      { label: 'Amount accepted', kind: 'money', total: true },
      { label: 'Brief' },
      { label: 'Certificate' }
    ],
    load: async () =>
      (await getFinalBriefs()).map(b => ({
        key: String(b.id),
        year: b.yearOfClaim,
        values: [
          b.yearOfClaim,
          b.companyName,
          b.amountRecommended,
          b.status,
          b.hasCertificate ? 'Issued' : 'Outstanding'
        ]
      }))
  },
  schedules: {
    needs: 'asset-schedules.view',
    label: 'Asset schedules',
    description: 'Claimed and approved asset totals for each company and claim year.',
    fields: [
      { label: 'Claim year' },
      { label: 'Company' },
      { label: 'NICE no.' },
      { label: 'Inspected', kind: 'date' },
      { label: 'Items', kind: 'number', total: true },
      { label: 'Claimed', kind: 'money', total: true },
      { label: 'Approved', kind: 'money', total: true }
    ],
    load: async () =>
      (await getAssetSchedules()).map(s => ({
        key: String(s.id),
        year: s.yearOfClaim,
        values: [
          s.yearOfClaim,
          s.companyName,
          s.niceNo,
          s.dateOfInspection,
          s.items.length,
          s.totalClaimed,
          s.totalApproved
        ]
      }))
  },
  evaluations: {
    needs: 'evaluations.view',
    label: 'Evaluations',
    description: 'Local and foreign content assessed for each year in each evaluation.',
    fields: [
      { label: 'Claim year' },
      { label: 'Company' },
      { label: 'Evaluated', kind: 'date' },
      { label: 'Prepared by' },
      { label: 'Local content', kind: 'money', total: true },
      { label: 'Foreign content', kind: 'money', total: true },
      { label: 'Disallowed', kind: 'money', total: true }
    ],
    load: async () =>
      (await getEvaluations()).flatMap(e =>
        e.years.map((y, i) => ({
          key: `${e.id}-${i}`,
          year: y.year,
          values: [
            y.year,
            e.companyName,
            e.evaluationDate,
            e.preparedBy,
            y.totalLocalContent,
            y.totalForeignContent,
            y.disallowanceAmount
          ]
        }))
      )
  },
  extracts: {
    needs: 'extracts.view',
    label: 'Inspection extract items',
    description: 'Every item recorded on an inspection extract, with its cost and naira value.',
    fields: [
      { label: 'Company' },
      { label: 'File number' },
      { label: 'Item' },
      { label: 'Item year' },
      { label: 'Country' },
      { label: 'Source' },
      { label: 'Naira value', kind: 'money', total: true }
    ],
    load: async () =>
      (await getInspectionExtracts()).flatMap(e =>
        (e.inspection_items ?? []).map((item, i) => ({
          key: `${e.extractId}-${i}`,
          year: item.year,
          values: [
            e.companyName,
            e.fileNumber,
            item.description,
            item.year,
            item.countryOfOrigin,
            item.source,
            item.nairaValue ? Number(item.nairaValue) : null
          ]
        }))
      )
  }
}

const show = (value: Value, kind: Kind = 'text'): ReactNode => {
  if (value === null || value === undefined || value === '') return 'N/A'
  if (kind === 'money') return formatMoney(value)
  if (kind === 'number') return Number(value).toLocaleString('en-NG')
  if (kind === 'date') return formatDate(String(value))

  return value
}

const ReportsPage = () => {
  const { can } = usePermissions()
  const available = Object.entries(reports).filter(([, r]) => !r.needs || can(r.needs))
  const [kind, setKind] = useState(() => (can(reports.claims.needs!) ? 'claims' : 'companies'))
  const [year, setYear] = useState('all')
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [printing, setPrinting] = useState(false)

  const report = reports[kind]

  useEffect(() => {
    let stale = false

    setLoading(true)
    setError(null)
    setRows([])
    reports[kind]
      .load()
      .then(result => !stale && setRows(result))
      .catch(() => !stale && setError('This report could not be loaded.'))
      .finally(() => !stale && setLoading(false))

    return () => {
      stale = true
    }
  }, [kind, attempt])

  // The screen shows one page of rows; print needs them all
  useEffect(() => {
    if (!printing) return
    window.print()
    setPrinting(false)
  }, [printing])

  const years = useMemo(
    () =>
      Array.from(new Set(rows.map(r => r.year).filter(Boolean) as string[]))
        .sort()
        .reverse(),
    [rows]
  )

  const visible = useMemo(() => (year === 'all' ? rows : rows.filter(r => r.year === year)), [rows, year])

  const totals = report.fields.map((field, i) =>
    field.total ? visible.reduce((sum, r) => sum + (Number(r.values[i]) || 0), 0) : null
  )

  const hasTotals = totals.some(t => t !== null)
  const canExport = !loading && !error && visible.length > 0

  const exportCsv = () => {
    const name = [kind, year !== 'all' && year.replace(/[^\w-]/g, '-'), new Date().toISOString().slice(0, 10)]
      .filter(Boolean)
      .join('-')

    downloadCsv(
      `${name}.csv`,
      report.fields.map(f => f.label),
      visible.map(r => r.values)
    )
  }

  return (
    <>
      <PageHeader
        title='Reports'
        subtitle={report.description}
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Reports' }]}
        actions={
          <div className='flex flex-wrap gap-2 print:hidden'>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={<i className='ri-printer-line' />}
              disabled={!canExport}
              onClick={() => setPrinting(true)}
            >
              Print
            </Button>
            <Button
              variant='contained'
              startIcon={<i className='ri-download-2-line' />}
              disabled={!canExport}
              onClick={exportCsv}
            >
              Export for Excel
            </Button>
          </div>
        }
      />

      {/* Heading for the printed copy */}
      <p className='hidden print:block mbe-4 text-sm'>
        <strong>{report.label}</strong>
        {year !== 'all' && `, ${year}`}. Printed {formatDate(new Date().toISOString())}.
      </p>

      {hasTotals && canExport && (
        <dl className='m-0 mbe-6 flex flex-wrap gap-x-10 gap-y-4'>
          <div>
            <dt className='text-xs text-textSecondary'>Rows</dt>
            <dd className='m-0 text-lg font-semibold text-textPrimary tabular-nums'>{visible.length}</dd>
          </div>
          {report.fields.map((field, i) =>
            totals[i] === null ? null : (
              <div key={field.label}>
                <dt className='text-xs text-textSecondary'>Total {field.label.toLowerCase()}</dt>
                <dd className='m-0 text-lg font-semibold text-textPrimary tabular-nums'>
                  {show(totals[i], field.kind)}
                </dd>
              </div>
            )
          )}
        </dl>
      )}

      <DataTable
        rows={visible}
        getKey={r => r.key}
        loading={loading}
        error={error}
        onRetry={() => setAttempt(a => a + 1)}
        showAll={printing}
        toolbar={
          <>
            <TextField
              select
              label='Report'
              value={kind}
              onChange={e => {
                setKind(e.target.value)
                setYear('all')
              }}
              className='is-full sm:is-[310px]'
            >
              {available.map(([key, r]) => (
                <MenuItem key={key} value={key}>
                  {r.label}
                </MenuItem>
              ))}
            </TextField>
            {years.length > 0 && (
              <TextField
                select
                label='Year'
                value={year}
                onChange={e => setYear(e.target.value)}
                className='is-full sm:is-[150px]'
              >
                <MenuItem value='all'>All years</MenuItem>
                {years.map(y => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </>
        }
        empty={
          <EmptyState
            icon='ri-file-chart-line'
            title='Nothing to report yet'
            description='This report fills in as records are added.'
          />
        }
        columns={report.fields.map((field, i) => ({
          label: field.label,
          align: field.kind === 'money' || field.kind === 'number' ? ('right' as const) : undefined,
          nowrap: field.kind === 'money' || field.kind === 'date',
          render: (r: Row) => show(r.values[i], field.kind)
        }))}
      />
    </>
  )
}

export default ReportsPage
