// Next Imports
import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'

type Props = { label: string; value: string; hint?: string; icon: string; href: string; loading?: boolean }

const StatCard = ({ label, value, hint, icon, href, loading }: Props) => {
  return (
    <Card
      component={Link}
      href={href}
      className='flex items-center gap-4 p-5 bs-full transition-colors hover:bg-actionHover'
    >
      <span className='flex items-center justify-center shrink-0 is-10 bs-10 rounded-md border bg-track text-textSecondary'>
        <i className={`${icon} text-lg`} />
      </span>
      <span className='flex flex-col min-is-0'>
        <span className='text-[11px] font-medium uppercase tracking-wider text-textSecondary'>{label}</span>
        <span className='text-[1.625rem] leading-tight font-semibold text-textPrimary tabular-nums'>
          {loading ? <Skeleton width={72} /> : value}
        </span>
        {hint && <span className='text-xs text-textSecondary'>{loading ? <Skeleton width={110} /> : hint}</span>}
      </span>
    </Card>
  )
}

export default StatCard
