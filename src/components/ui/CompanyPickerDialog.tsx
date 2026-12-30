'use client'

// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// Service Imports
import { getCompanies } from '../../../services/Companies'
import type { Company } from '../../../services/Companies'

type Props = { open: boolean; title: string; onClose: () => void; onPick: (company: Company) => void }

const CompanyPickerDialog = ({ open, title, onClose, onPick }: Props) => {
  // States
  const [companies, setCompanies] = useState<Company[]>([])
  const [selected, setSelected] = useState<Company | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    if (!open) return
    setSelected(null)
    setState('loading')
    getCompanies()
      .then(data => {
        setCompanies(data)
        setState('ready')
      })
      .catch(() => setState('failed'))
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='xs'>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography className='mbe-4'>Choose the company this record belongs to.</Typography>
        <Autocomplete
          options={companies}
          loading={state === 'loading'}
          value={selected}
          onChange={(_, value) => setSelected(value)}
          getOptionLabel={c => (c.file_number ? `${c.companyName} (${c.file_number})` : c.companyName)}
          getOptionKey={c => c.companyId}
          isOptionEqualToValue={(a, b) => a.companyId === b.companyId}
          renderInput={params => (
            <TextField
              {...params}
              autoFocus
              label='Company'
              placeholder='Search by name or file number'
              error={state === 'failed'}
              helperText={state === 'failed' ? 'Companies could not be loaded. Close this and try again.' : undefined}
            />
          )}
        />
      </DialogContent>
      <DialogActions>
        <Button color='secondary' onClick={onClose}>
          Cancel
        </Button>
        <Button variant='contained' disabled={!selected} onClick={() => selected && onPick(selected)}>
          Continue
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CompanyPickerDialog
