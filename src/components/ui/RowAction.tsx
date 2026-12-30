'use client'

// MUI Imports
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

type Props = {
  label: string
  icon: string
  onClick?: () => void
  href?: string
  danger?: boolean
  busy?: boolean
}

// One icon button in a table's actions column
const RowAction = ({ label, icon, onClick, href, danger, busy }: Props) => (
  <Tooltip title={label}>
    <span className='inline-flex'>
      <IconButton
        aria-label={label}
        color={danger ? 'error' : 'secondary'}
        disabled={busy}
        onClick={onClick}
        {...(href && { component: 'a', href, target: '_blank', rel: 'noopener' })}
      >
        {busy ? <CircularProgress size={16} color='inherit' /> : <i className={icon} />}
      </IconButton>
    </span>
  </Tooltip>
)

export default RowAction
