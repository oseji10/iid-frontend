'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import Link from 'next/link'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Skeleton from '@mui/material/Skeleton'
import { useColorScheme } from '@mui/material/styles'
import type { ApexOptions } from 'apexcharts'

import Chart from '../../libs/ApexCharts'
import PageHeader from '../../components/ui/PageHeader'
import EmptyState from '../../components/ui/EmptyState'
import StatCard from '../../components/ui/StatCard'
import StatusChip from '../../components/ui/StatusChip'
import CompanyLink from '../../components/ui/CompanyLink'
import Can from '../../components/auth/Can'
import { usePermissions } from '../../contexts/permissionsContext'
import DataTable from '../../components/ui/DataTable'
import { getCurrentUser } from '../utils/auth'
import { formatMoney, formatMoneyShort } from '../../utils/format'
import { getCompanies } from '../../../services/Companies'
import { getAssetSchedules } from '../../../services/AssetSchedules'
import { getEvaluations } from '../../../services/Evaluations'
import { getFinalBriefs } from '../../../services/finalBriefs'
import type { Company } from '../../../services/Companies'
import type { AssetSchedule } from '../../types/AssetSchedule'
import type { Evaluation } from '../../types/Evaluation'
import type { FinalBrief } from '../../types/finalBrief'

type Data = {
  companies: Company[] | null
  schedules: AssetSchedule[] | null
  evaluations: Evaluation[] | null
  briefs: FinalBrief[] | null
}

const Dashboard = () => {
  const { mode } = useColorScheme()
  const { can, canOpen } = usePermissions()

  // Records this role does not open are left out, not reported as failed
  const sees = useMemo(
    () => ({
      schedules: can('asset-schedules.view'),
      evaluations: can('evaluations.view'),
      briefs: can(['final-briefs.view', 'certificates.view'])
    }),
    [can]
  )

  const [data, setData] = useState<Data>({ companies: null, schedules: null, evaluations: null, briefs: null })
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const results = await Promise.allSettled([
      getCompanies(),
      sees.schedules ? getAssetSchedules() : [],
      sees.evaluations ? getEvaluations() : [],
      sees.briefs ? getFinalBriefs() : []
    ])
    const value = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : null)

    setData({
      companies: value(results[0]),
      schedules: value(results[1]),
      evaluations: value(results[2]),
      briefs: value(results[3])
    })
    setLoading(false)
  }, [sees])

  useEffect(() => {
    setName(getCurrentUser()?.name.split(' ')[0] ?? '')
    load()
  }, [load])

  const { companies, schedules, evaluations, briefs } = data
  const someFailed = !loading && [companies, schedules, evaluations, briefs].includes(null)

  // Show a dash, never a false zero, when a list could not be loaded
  const count = (list: unknown[] | null) => (list ? list.length.toLocaleString('en-NG') : '–')

  const unnumbered = companies?.filter(c => !c.file_number).length ?? 0
  const drafts = briefs?.filter(b => b.status !== 'finalized').length ?? 0
  const uncertified = briefs?.filter(b => !b.hasCertificate).length ?? 0
  const issued = briefs ? briefs.length - uncertified : 0

  const byYear = useMemo(() => {
    const totals = new Map<string, number>()

    briefs?.forEach(b => totals.set(b.yearOfClaim, (totals.get(b.yearOfClaim) ?? 0) + b.amountRecommended))

    return Array.from(totals)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
  }, [briefs])

  const recent = useMemo(() => [...(briefs ?? [])].sort((a, b) => b.id - a.id).slice(0, 5), [briefs])

  const tasks = [
    {
      count: unnumbered,
      label: 'Companies without a file number',
      icon: 'ri-building-line',
      href: '/dashboard/companies?filter=unnumbered'
    },
    {
      count: drafts,
      label: 'Final briefs still in draft',
      icon: 'ri-file-text-line',
      href: '/dashboard/companies/final-briefs'
    },
    {
      count: uncertified,
      label: 'Final briefs without a certificate',
      icon: 'ri-award-line',
      href: '/dashboard/companies/certificate'
    }
  ].filter(t => t.count > 0 && canOpen(t.href))

  const chartOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: 'inherit',
      parentHeightOffset: 0,
      background: 'transparent'
    },
    theme: { mode: mode === 'dark' ? 'dark' : 'light' },
    colors: [mode === 'dark' ? '#3b82f6' : '#2563eb'],
    plotOptions: { bar: { columnWidth: '36%', borderRadius: 4, borderRadiusApplication: 'end' } },
    dataLabels: { enabled: false },
    states: { hover: { filter: { type: 'darken', value: 0.88 } } },
    grid: { borderColor: 'var(--mui-palette-divider)', padding: { left: 8, right: 8 } },
    xaxis: {
      categories: byYear.map(([year]) => year),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: 'var(--mui-palette-text-secondary)', fontSize: '12px' } }
    },
    yaxis: {
      labels: { formatter: formatMoneyShort, style: { colors: 'var(--mui-palette-text-secondary)', fontSize: '12px' } }
    },
    tooltip: { y: { formatter: formatMoney } }
  }

  return (
    <>
      <PageHeader
        title={name ? `Welcome back, ${name}` : 'Dashboard'}
        subtitle='Where claims stand across the department.'
        actions={
          <>
            <Can permission='extracts.manage'>
              <Button
                component={Link}
                href='/dashboard/inspection-extraction/new-extract'
                variant='outlined'
                color='secondary'
              >
                New extract
              </Button>
            </Can>
            <Can permission='companies.manage'>
              <Button
                component={Link}
                href='/dashboard/companies?new=1'
                variant='contained'
                startIcon={<i className='ri-add-line' />}
              >
                New company
              </Button>
            </Can>
          </>
        }
      />

      {someFailed && (
        <Alert
          severity='warning'
          className='mbe-6'
          action={
            <Button size='small' color='warning' onClick={load}>
              Try again
            </Button>
          }
        >
          Some figures could not be loaded and are shown as a dash.
        </Alert>
      )}

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mbe-6'>
        <StatCard
          label='Companies'
          value={count(companies)}
          hint={companies ? `${companies.length - unnumbered} with a file number` : undefined}
          icon='ri-building-line'
          href='/dashboard/companies'
          loading={loading}
        />
        <Can permission='evaluations.view'>
          <StatCard
            label='Evaluations'
            value={count(evaluations)}
            hint={schedules && sees.schedules ? `${schedules.length} asset schedules` : undefined}
            icon='ri-scales-3-line'
            href='/dashboard/evaluations'
            loading={loading}
          />
        </Can>
        <Can permission='final-briefs.view'>
          <StatCard
            label='Recommended'
            value={briefs ? formatMoneyShort(briefs.reduce((sum, b) => sum + b.amountRecommended, 0)) : '–'}
            hint={briefs ? `across ${briefs.length} final briefs` : undefined}
            icon='ri-file-text-line'
            href='/dashboard/companies/final-briefs'
            loading={loading}
          />
        </Can>
        <Can permission='certificates.view'>
          <StatCard
            label='Certificates'
            value={briefs ? issued.toLocaleString('en-NG') : '–'}
            hint={briefs ? `${uncertified} still to issue` : undefined}
            icon='ri-award-line'
            href='/dashboard/companies/certificate'
            loading={loading}
          />
        </Can>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 mbe-6'>
        <Can permission={['final-briefs.view', 'certificates.view']}>
          <Card className='lg:col-span-2 min-is-0'>
            <CardHeader title='Amount recommended by claim year' className='border-be !plb-4' />
            <div className='p-4'>
              {loading ? (
                <Skeleton variant='rounded' height={260} />
              ) : byYear.length ? (
                <Chart
                  type='bar'
                  height={260}
                  options={chartOptions}
                  series={[{ name: 'Recommended', data: byYear.map(([, total]) => total) }]}
                />
              ) : (
                <EmptyState
                  icon='ri-file-text-line'
                  title={briefs ? 'No final briefs yet' : 'Final briefs could not be loaded'}
                  description={briefs ? 'Totals appear here once a final brief has figures.' : undefined}
                />
              )}
            </div>
          </Card>
        </Can>

        <Card>
          <CardHeader title='Needs attention' className='border-be !plb-4' />
          {loading ? (
            <div className='p-5'>
              <Skeleton height={44} />
              <Skeleton height={44} />
              <Skeleton height={44} />
            </div>
          ) : tasks.length ? (
            <ul className='list-none m-0 p-2'>
              {tasks.map(task => (
                <li key={task.label}>
                  <Link href={task.href} className='flex items-center gap-3 p-3 rounded-md hover:bg-actionHover'>
                    <i className={`${task.icon} text-lg text-textSecondary`} />
                    <span className='flex-auto text-sm text-textPrimary'>{task.label}</span>
                    <span className='text-sm font-semibold text-textPrimary tabular-nums'>{task.count}</span>
                    <i className='ri-arrow-right-s-line text-base text-textSecondary' />
                  </Link>
                </li>
              ))}
            </ul>
          ) : someFailed ? (
            <EmptyState title='Not available right now' />
          ) : (
            <EmptyState icon='ri-check-line' title='Nothing waiting' description='Every record is up to date.' />
          )}
        </Card>
      </div>

      <Can permission={['final-briefs.view', 'certificates.view']}>
        <div className='flex items-center justify-between mbe-3'>
          <h2 className='text-base font-semibold text-textPrimary'>Latest final briefs</h2>
          <Button component={Link} href='/dashboard/companies/final-briefs' size='small'>
            View all
          </Button>
        </div>
        <DataTable
          rows={recent}
          getKey={r => r.id}
          loading={loading}
          error={briefs || loading ? null : 'Final briefs could not be loaded.'}
          onRetry={load}
          empty={
            <EmptyState
              icon='ri-file-text-line'
              title='No final briefs yet'
              description='They appear here as evaluations are pushed through.'
            />
          }
          columns={[
            { label: 'Company', render: r => <CompanyLink id={r.companyId} name={r.companyName} tab='final-briefs' /> },
            { label: 'Claim year', render: r => r.yearOfClaim },
            { label: 'Recommended', align: 'right', nowrap: true, render: r => formatMoney(r.amountRecommended) },
            { label: 'Status', render: r => <StatusChip status={r.status} /> },
            { label: 'Certificate', render: r => <StatusChip status={r.hasCertificate ? 'Issued' : 'Not yet'} /> }
          ]}
        />
      </Can>
    </>
  )
}

export default Dashboard
