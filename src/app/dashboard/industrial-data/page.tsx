'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import Link from 'next/link'

import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import SearchField from '../../../components/ui/SearchField'
import CompanyLink from '../../../components/ui/CompanyLink'
import StatCard from '../../../components/ui/StatCard'
import ChartCard from '../../../components/ui/ChartCard'
import { getCompanyReturns } from '../../../../services/Companies'
import type { CompanyReturn } from '../../../../services/Companies'

// Returns are typed by hand ("45%", "1,200"), so pull out the number and skip what has none
const toNumber = (value: unknown): number | null => {
  const match = String(value ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/)

  return match ? Number(match[0]) : null
}

const headcount = (c: CompanyReturn) => {
  const s = c.staffing

  if (!s) return null

  const listed = [
    s.directorExpatriate,
    s.directorNigerian,
    s.managementExpatriate,
    s.managementNigerian,
    s.otherStaffSkilled,
    s.otherStaffUnskilled
  ].reduce((sum: number, n) => sum + (Number(n) || 0), 0)

  return toNumber(s.staffStrength) ?? (listed || null)
}

const hasReturn = (c: CompanyReturn) =>
  !!(c.financialDetails || c.staffing || c.productionDetails || c.energyRequirements) ||
  [c.products, c.factoryLocations, c.rawMaterials, c.machineryAndEquipment].some(list => list.length > 0)

const average = (values: (number | null)[]) => {
  const known = values.filter((v): v is number => v !== null)

  return known.length ? known.reduce((a, b) => a + b, 0) / known.length : null
}

// Groups "germany" and "Germany " together, and keeps the most common first
const countBy = (values: (string | null | undefined)[]) => {
  const counts = new Map<string, { label: string; count: number }>()

  values.forEach(value => {
    const label = value?.trim()

    if (!label) return
    const entry = counts.get(label.toLowerCase()) ?? { label, count: 0 }

    counts.set(label.toLowerCase(), { ...entry, count: entry.count + 1 })
  })

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
}

const whole = (value: number) => Math.round(value).toLocaleString('en-NG')
const cell = (value: string | number | null | undefined) => (value === null || value === undefined || value === '' ? 'N/A' : value)

const IndustrialDataPage = () => {
  const [companies, setCompanies] = useState<CompanyReturn[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [state, setState] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setCompanies(await getCompanyReturns())
    } catch {
      setError('Industrial data could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const states = useMemo(
    () => Array.from(new Set(companies.map(c => c.state).filter(Boolean) as string[])).sort(),
    [companies]
  )

  const inState = useMemo(() => companies.filter(c => state === 'all' || c.state === state), [companies, state])
  const returns = useMemo(() => inState.filter(hasReturn), [inState])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()

    return returns.filter(c =>
      `${c.companyName} ${c.natureOfBusiness ?? ''} ${c.products.map(p => p.productName).join(' ')}`
        .toLowerCase()
        .includes(q)
    )
  }, [returns, query])

  const summary = useMemo(() => {
    const staffed = returns.map(headcount).filter((n): n is number => n !== null)
    const energy = returns.map(c => c.energyRequirements)

    const power = [
      { label: 'Grid (DisCo)', value: average(energy.map(e => toNumber(e?.percentageContributionByDisco))) },
      { label: 'Generator', value: average(energy.map(e => toNumber(e?.percentageContributionByGenerator))) },
      { label: 'Other', value: average(energy.map(e => toNumber(e?.percentageContributionByOthers))) }
    ].filter((p): p is { label: string; value: number } => p.value !== null)

    return {
      staff: staffed.reduce((a, b) => a + b, 0),
      staffed: staffed.length,
      factories: returns.reduce((sum, c) => sum + c.factoryLocations.length, 0),
      exportShare: average(returns.map(c => toNumber(c.productionDetails?.percentageForExport))),
      power,
      materials: {
        local: countBy(returns.flatMap(c => c.rawMaterials.map(r => r.localItem))),
        foreign: countBy(returns.flatMap(c => c.rawMaterials.map(r => r.foreignItem)))
      },
      machinery: countBy(returns.flatMap(c => c.machineryAndEquipment.map(m => m.sourceOfMachinery)))
    }
  }, [returns])

  const value = (text: string) => (error ? '–' : text)
  const none = error ? 'Not available right now' : 'Nothing recorded yet'

  return (
    <>
      <PageHeader
        title='Industrial data'
        subtitle='Workforce, production, energy and materials, as companies reported them on Schedule II.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Industrial data' }]}
        actions={
          <TextField
            select
            value={state}
            onChange={e => setState(e.target.value)}
            className='is-[170px]'
            inputProps={{ 'aria-label': 'State' }}
          >
            <MenuItem value='all'>All states</MenuItem>
            {states.map(s => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </TextField>
        }
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mbe-6'>
        <StatCard
          label='Returns'
          value={value(whole(returns.length))}
          hint={error ? undefined : `of ${inState.length} companies`}
          icon='ri-building-line'
          href='/dashboard/schedule-2'
          loading={loading}
        />
        <StatCard
          label='Workforce'
          value={value(whole(summary.staff))}
          hint={error ? undefined : `reported by ${summary.staffed} companies`}
          icon='ri-group-line'
          href='/dashboard/schedule-2'
          loading={loading}
        />
        <StatCard
          label='Factories'
          value={value(whole(summary.factories))}
          hint='factory locations listed'
          icon='ri-database-2-line'
          href='/dashboard/schedule-2'
          loading={loading}
        />
        <StatCard
          label='Export share'
          value={value(summary.exportShare === null ? '–' : `${summary.exportShare.toFixed(1)}%`)}
          hint='average of output exported'
          icon='ri-line-chart-line'
          href='/dashboard/schedule-2'
          loading={loading}
        />
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 mbe-6'>
        <ChartCard
          title='Where power comes from'
          subtitle='Average share reported per company'
          labels={summary.power.map(p => p.label)}
          series={[{ name: 'Average share', data: summary.power.map(p => p.value) }]}
          format={v => `${v.toFixed(1)}%`}
          axisFormat={v => `${Math.round(v)}%`}
          max={100}
          horizontal
          loading={loading}
          emptyText={none}
        />
        <ChartCard
          title='Where machinery comes from'
          subtitle='Machines and equipment listed, by source'
          labels={summary.machinery.map(m => m.label)}
          series={[{ name: 'Items listed', data: summary.machinery.map(m => m.count) }]}
          format={whole}
          horizontal
          loading={loading}
          emptyText={none}
        />
        <ChartCard
          title='Raw materials bought locally'
          subtitle='Companies listing each material'
          labels={summary.materials.local.map(m => m.label)}
          series={[{ name: 'Times listed', data: summary.materials.local.map(m => m.count) }]}
          format={whole}
          horizontal
          loading={loading}
          emptyText={none}
        />
        <ChartCard
          title='Raw materials imported'
          subtitle='Companies listing each material'
          labels={summary.materials.foreign.map(m => m.label)}
          series={[{ name: 'Times listed', data: summary.materials.foreign.map(m => m.count) }]}
          format={whole}
          horizontal
          loading={loading}
          emptyText={none}
        />
      </div>

      <DataTable
        rows={rows}
        getKey={c => c.companyId}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={<SearchField value={query} onChange={setQuery} placeholder='Search company, business or product' />}
        empty={
          returns.length ? (
            <EmptyState icon='ri-search-line' title='No matching companies' description='Try a different search.' />
          ) : (
            <EmptyState
              icon='ri-mac-line'
              title='No Schedule II returns yet'
              description='This page fills in as companies’ production, staffing and energy details are recorded.'
              action={
                <Button component={Link} href='/dashboard/schedule-2' variant='contained'>
                  Go to Schedule II
                </Button>
              }
            />
          )
        }
        columns={[
          { label: 'Company', render: c => <CompanyLink id={c.companyId} name={c.companyName} /> },
          { label: 'State', render: c => cell(c.state) },
          { label: 'Products', render: c => cell(c.products.map(p => p.productName).filter(Boolean).join(', ')) },
          {
            label: 'Staff',
            align: 'right',
            render: c => {
              const staff = headcount(c)

              return staff === null ? 'N/A' : whole(staff)
            }
          },
          { label: 'Installed capacity', render: c => cell(c.productionDetails?.designedInstalledCapacity) },
          { label: 'Operating capacity', render: c => cell(c.productionDetails?.operatingCapacity) },
          { label: 'Exported', render: c => cell(c.productionDetails?.percentageForExport) }
        ]}
      />
    </>
  )
}

export default IndustrialDataPage
