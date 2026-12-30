// React Imports
import type { ReactNode } from 'react'

// MUI Imports
import Typography from '@mui/material/Typography'

type Props = { icon?: string; title: string; description?: string; action?: ReactNode }

const EmptyState = ({ icon = 'ri-inbox-line', title, description, action }: Props) => {
  return (
    <div className='flex flex-col items-center text-center pli-6 plb-10'>
      <span className='flex items-center justify-center is-11 bs-11 rounded-lg border bg-track text-textSecondary mbe-3'>
        <i className={`${icon} text-xl`} />
      </span>
      <Typography variant='h6' component='p'>
        {title}
      </Typography>
      {description && <Typography className='mbs-1 max-is-[420px]'>{description}</Typography>}
      {action && <div className='mbs-4'>{action}</div>}
    </div>
  )
}

export default EmptyState
