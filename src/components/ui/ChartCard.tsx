'use client'

// React Imports
import type { ReactNode } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Skeleton from '@mui/material/Skeleton'
import { useColorScheme } from '@mui/material/styles'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

// Component Imports
import Chart from '../../libs/ApexCharts'
import EmptyState from './EmptyState'

type Props = {
  title: string
  subtitle?: ReactNode
  labels: string[]
  series: { name: string; data: number[] }[]
  format: (value: number) => string

  // Shorter form for the axis
  axisFormat?: (value: number) => string
  max?: number

  // Long labels read better as rows
  horizontal?: boolean
  loading?: boolean
  emptyText: string
  className?: string
}

// Checked for colour-blind separation on both card surfaces. Order is fixed: first, second.
const palette = { light: ['#2563eb', '#ea580c'], dark: ['#3b82f6', '#ea580c'] }

const ChartCard = ({
  title,
  subtitle,
  labels,
  series,
  format,
  axisFormat = format,
  max,
  horizontal,
  loading,
  emptyText,
  className
}: Props) => {
  const { mode } = useColorScheme()
  const theme = mode === 'dark' ? 'dark' : 'light'
  const text = { colors: 'var(--mui-palette-text-secondary)', fontSize: '12px' }
  const height = horizontal ? Math.max(180, labels.length * 38 + 50 + (series.length > 1 ? 30 : 0)) : 280

  // Small counts: one tick per whole number, so the axis does not read 0, 1, 1, 2, 2
  const numbers = series.flatMap(s => s.data)
  const top = Math.max(0, ...numbers)
  const smallCount = series.length === 1 && top > 0 && top < 4 && numbers.every(Number.isInteger)
  const range = { min: 0, max: smallCount ? top : max, tickAmount: smallCount ? top : 4 }

  // On a horizontal chart Apex still calls the category axis `xaxis`, but draws values along it
  const values = { formatter: (value: any) => axisFormat(Number(value)), style: text }

  const options: ApexOptions = {
    chart: {
      stacked: series.length > 1,
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: 'inherit',
      parentHeightOffset: 0,
      background: 'transparent'
    },
    theme: { mode: theme },
    colors: palette[theme],
    fill: { opacity: 1 },
    stroke: { show: series.length > 1, width: 2, colors: ['var(--mui-palette-background-paper)'] },
    plotOptions: {
      bar: { horizontal, columnWidth: '36%', barHeight: '56%', borderRadius: 4, borderRadiusApplication: 'end' }
    },
    dataLabels: { enabled: false },
    states: { hover: { filter: { type: 'darken', value: 0.88 } } },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      padding: { left: 8, right: 16 },
      xaxis: { lines: { show: !!horizontal } },
      yaxis: { lines: { show: !horizontal } }
    },
    legend: {
      show: series.length > 1,
      position: 'top',
      horizontalAlign: 'left',
      labels: { colors: 'var(--mui-palette-text-secondary)' }
    },
    xaxis: {
      categories: labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: horizontal ? values : { style: text },
      ...(horizontal && range)
    },
    yaxis: { labels: horizontal ? { style: text, maxWidth: 190 } : values, ...(!horizontal && range) },
    tooltip: { y: { formatter: value => format(value) } }
  }

  return (
    <Card className={`min-is-0 ${className ?? ''}`}>
      <CardHeader title={title} subheader={subtitle} className='border-be !plb-4' subheaderTypographyProps={{ className: '!text-xs' }} />
      <div className='p-4'>
        {loading ? (
          <Skeleton variant='rounded' height={240} />
        ) : labels.length ? (
          <Chart key={theme} type='bar' height={height} options={options} series={series} />
        ) : (
          <EmptyState icon='ri-line-chart-line' title={emptyText} />
        )}
      </div>
    </Card>
  )
}

export default ChartCard
