'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import LinearProgress from '@mui/material/LinearProgress'
import TextField from '@mui/material/TextField'

import api from '../utils/api'
import { formatMoney } from '../../utils/format'



type Pending = {
  id: number
  payload: Record<string, string | number | null>
  requestedBy: string
  requestedAt: string
  own: boolean
}

type Props = {
  open: boolean
  onClose: () => void
  onApproved: () => void
}

const details = [
  ['assetCategory', 'Category'],
  ['year', 'Year'],
  ['itemCode', 'STC code'],
  ['brand', 'Brand'],
  ['type', 'Spec 1'],
  ['model', 'Spec 2'],
  ['source', 'Source'],
  ['comment', 'Comment']
]

const ApprovalsDialog = ({ open, onClose, onApproved }: Props) => {
  const [rows, setRows] = useState<Pending[]>([])
  const [notes, setNotes] = useState<Record<number, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!open) return
    let stale = false

    setBusy(true)
    api
      .get('/appraised-data-bank/requests')
      .then(({ data }) => !stale && setRows(data.data))
      .catch(() => !stale && setError('Requests could not be loaded.'))
      .finally(() => !stale && setBusy(false))

    return () => {
      stale = true
    }
  }, [open, attempt])

  const review = async (id: number, action: 'approve' | 'reject') => {
    setBusy(true)
    setError(null)

    try {
      await api.post(`/appraised-data-bank/requests/${id}/${action}`, { note: notes[id] })
      if (action === 'approve') onApproved()
    } catch (e) {
      const message = (e as { response?: { data?: { message?: string } } }).response?.data?.message

      setError(message || 'The request could not be reviewed.')
    } finally {
      setBusy(false)
      setAttempt(a => a + 1)
    }
  }

  return (
    <Dialog open={open} onClose={() => !busy && onClose()} fullWidth maxWidth='md'>
      <DialogTitle>Awaiting approval</DialogTitle>
      <DialogContent className='flex flex-col gap-4'>
        {busy && <LinearProgress />}
        {error && <Alert severity='error'>{error}</Alert>}
        {!busy && rows.length === 0 && <p>Nothing is awaiting approval.</p>}
        {rows.map(row => (
          <div key={row.id} className='flex flex-col gap-2 border-be pbe-4'>
            <p className='font-medium'>{row.payload.description}</p>
            <p>{formatMoney(Number(row.payload.value))}</p>
            <p className='text-sm'>
              {details
                .filter(([key]) => row.payload[key])
                .map(([key, label]) => `${label}: ${row.payload[key]}`)
                .join(' · ')}
            </p>
            <p className='text-sm'>
              Requested by {row.requestedBy} on {row.requestedAt}
            </p>
            {row.own ? (
              <p className='text-sm'>Another approver has to review your own request.</p>
            ) : (
              <div className='flex flex-wrap items-center gap-3'>
                <TextField
                  size='small'
                  label='Reason for rejection'
                  className='flex-auto'
                  value={notes[row.id] ?? ''}
                  onChange={e => setNotes({ ...notes, [row.id]: e.target.value })}
                />
                <Button color='error' disabled={busy || !notes[row.id]?.trim()} onClick={() => review(row.id, 'reject')}>
                  Reject
                </Button>
                <Button variant='contained' disabled={busy} onClick={() => review(row.id, 'approve')}>
                  Approve
                </Button>
              </div>
            )}
          </div>
        ))}
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ApprovalsDialog