'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import StatCard from '../../../components/ui/StatCard'
import ChartCard from '../../../components/ui/ChartCard'
import { formatMoney, formatMoneyShort } from '../../../utils/format'
import { getCompanies } from '../../../../services/Companies'
import { getFinalBriefs } from '../../../../services/finalBriefs'
import type { Company } from '../../../../services/Companies'
import type { FinalBrief } from '../../../types/finalBrief'

const NO_STATE = 'Not recorded'

// Adds up `value` for each distinct `key`
const totalBy = <T,>(rows: T[], key: (row: T) => string, value: (row: T) => number) => {
  const totals = new Map<string, number>()

  rows.forEach(row => totals.set(key(row), (totals.get(key(row)) ?? 0) + value(row)))

  return Array.from(totals)
}

const largestFirst = (rows: [string, number][], limit: number) => rows.sort((a, b) => b[1] - a[1]).slice(0, limit)
const percent = (value: number) => `${value.toFixed(1)}%`

const AnalyticsPage = () => {
  const [briefs, setBriefs] = useState<FinalBrief[] | null>(null)
  const [companies, setCompanies] = useState<Company[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    const [briefResult, companyResult] = await Promise.allSettled([getFinalBriefs(), getCompanies()])

    setBriefs(briefResult.status === 'fulfilled' ? briefResult.value : null)
    setCompanies(companyResult.status === 'fulfilled' ? companyResult.value : null)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const years = useMemo(() => Array.from(new Set((briefs ?? []).map(b => b.yearOfClaim))).sort(), [briefs])

  const data = useMemo(() => {
    const all = briefs ?? []
    const rows = year === 'all' ? all : all.filter(b => b.yearOfClaim === year)
    const claimed = rows.reduce((sum, b) => sum + b.amountClaimed, 0)
    const recommended = rows.reduce((sum, b) => sum + b.amountRecommended, 0)

    // Trends always show every year: one year on its own is not a trend
    const byYear = years.map(y => {
      const inYear = all.filter(b => b.yearOfClaim === y)
      const yearClaimed = inYear.reduce((sum, b) => sum + b.amountClaimed, 0)
      const yearRecommended = inYear.reduce((sum, b) => sum + b.amountRecommended, 0)

      return { recommended: yearRecommended, rate: yearClaimed ? (yearRecommended / yearClaimed) * 100 : 0 }
    })

    const stateOf = new Map((companies ?? []).map(c => [Number(c.companyId), c.state]))

    const centres = largestFirst(
      totalBy(
        rows.flatMap(b => b.assetCostCentres),
        c => c.costCentreName || 'Unnamed',
        c => c.localContentValue + c.foreignContentValue
      ).filter(([, total]) => total > 0),
      8
    ).map(([name]) => {
      const matching = rows.flatMap(b => b.assetCostCentres).filter(c => (c.costCentreName || 'Unnamed') === name)

      return {
        name,
        local: matching.reduce((sum, c) => sum + c.localContentValue, 0),
        foreign: matching.reduce((sum, c) => sum + c.foreignContentValue, 0)
      }
    })

    return {
      count: rows.length,
      claimed,
      recommended,
      byYear,
      centres,
      topCompanies: largestFirst(
        totalBy(rows, b => b.companyName || `Company ${b.companyId}`, b => b.amountRecommended),
        8
      ),
      byState: largestFirst(
        totalBy(rows, b => stateOf.get(Number(b.companyId)) || NO_STATE, b => b.amountRecommended),
        8
      )
    }
  }, [briefs, companies, year, years])

  const scope = year === 'all' ? 'All claim years' : `Claim year ${year}`
  const missing = '–'
  const failed = !loading && !briefs
  const emptyText = failed ? 'Not available right now' : 'No final briefs to show yet'

  return (
    <>
      <PageHeader
        title='Data analytics'
        subtitle='How claims are being assessed, from the figures on final briefs.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Data analytics' }]}
        actions={
          <TextField
            select
            value={year}
            onChange={e => setYear(e.target.value)}
            className='is-[170px]'
            inputProps={{ 'aria-label': 'Claim year' }}
          >
            <MenuItem value='all'>All claim years</MenuItem>
            {years.map(y => (
              <MenuItem key={y} value={y}>
                {y}
              </MenuItem>
            ))}
          </TextField>
        }
      />

      {!loading && (!briefs || !companies) && (
        <Alert
          severity='warning'
          className='mbe-6'
          action={
            <Button size='small' color='warning' onClick={load}>
              Try again
            </Button>
          }
        >
          {briefs
            ? 'Company details could not be loaded, so the breakdown by state is incomplete.'
            : 'Final briefs could not be loaded, so there is nothing to chart.'}
        </Alert>
      )}

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mbe-6'>
        <StatCard
          label='Claimed'
          value={briefs ? formatMoneyShort(data.claimed) : missing}
          hint={briefs ? `on ${data.count} final briefs` : undefined}
          icon='ri-file-text-line'
          href='/dashboard/companies/final-briefs'
          loading={loading}
        />
        <StatCard
          label='Recommended'
          value={briefs ? formatMoneyShort(data.recommended) : missing}
          hint={scope}
          icon='ri-award-line'
          href='/dashboard/companies/final-briefs'
          loading={loading}
        />
        <StatCard
          label='Approval rate'
          value={briefs && data.claimed ? percent((data.recommended / data.claimed) * 100) : missing}
          hint='recommended out of claimed'
          icon='ri-scales-3-line'
          href='/dashboard/evaluations'
          loading={loading}
        />
        <StatCard
          label='Disallowed'
          value={briefs ? formatMoneyShort(Math.max(0, data.claimed - data.recommended)) : missing}
          hint='claimed but not recommended'
          icon='ri-list-check-2'
          href='/dashboard/evaluations'
          loading={loading}
        />
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        <ChartCard
          title='Recommended by claim year'
          subtitle='All claim years'
          labels={years}
          series={[{ name: 'Recommended', data: data.byYear.map(y => y.recommended) }]}
          format={formatMoney}
          axisFormat={formatMoneyShort}
          loading={loading}
          emptyText={emptyText}
        />
        <ChartCard
          title='Approval rate by claim year'
          subtitle='Share of the claimed amount that was recommended, all claim years'
          labels={years}
          series={[{ name: 'Approval rate', data: data.byYear.map(y => y.rate) }]}
          format={percent}
          axisFormat={v => `${Math.round(v)}%`}
          max={100}
          loading={loading}
          emptyText={emptyText}
        />
        <ChartCard
          title='Largest recommendations by company'
          subtitle={`Top 8, ${scope.toLowerCase()}`}
          labels={data.topCompanies.map(([name]) => name)}
          series={[{ name: 'Recommended', data: data.topCompanies.map(([, total]) => total) }]}
          format={formatMoney}
          axisFormat={formatMoneyShort}
          horizontal
          loading={loading}
          emptyText={emptyText}
        />
        <ChartCard
          title='Recommended by state'
          subtitle={`Top 8, by the company’s registered state, ${scope.toLowerCase()}`}
          labels={data.byState.map(([name]) => name)}
          series={[{ name: 'Recommended', data: data.byState.map(([, total]) => total) }]}
          format={formatMoney}
          axisFormat={formatMoneyShort}
          horizontal
          loading={loading}
          emptyText={emptyText}
        />
        <ChartCard
          className='lg:col-span-2'
          title='Local and foreign content by cost centre'
          subtitle={scope}
          labels={data.centres.map(c => c.name)}
          series={[
            { name: 'Local content', data: data.centres.map(c => c.local) },
            { name: 'Foreign content', data: data.centres.map(c => c.foreign) }
          ]}
          format={formatMoney}
          axisFormat={formatMoneyShort}
          horizontal
          loading={loading}
          emptyText={failed ? emptyText : 'No cost centre figures on these final briefs'}
        />
      </div>
    </>
  )
}

export default AnalyticsPage
