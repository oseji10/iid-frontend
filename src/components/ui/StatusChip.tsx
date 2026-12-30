// MUI Imports
import Chip from '@mui/material/Chip'

const colors: Record<string, 'success' | 'warning' | 'error' | 'secondary' | 'primary'> = {
  active: 'success',
  finalized: 'success',
  issued: 'success',
  created: 'success',
  suspended: 'error',
  draft: 'warning',
  admin: 'primary'
}

const StatusChip = ({ status }: { status?: string | null }) => {
  const label = status || 'unknown'

  return (
    <Chip
      size='small'
      variant='tonal'
      color={colors[label.toLowerCase()] ?? 'secondary'}
      label={label.charAt(0).toUpperCase() + label.slice(1)}
    />
  )
}

export default StatusChip
