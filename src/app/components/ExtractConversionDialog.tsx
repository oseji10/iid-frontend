'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import LinearProgress from '@mui/material/LinearProgress'
import MenuItem from '@mui/material/MenuItem'
import Pagination from '@mui/material/Pagination'
import TextField from '@mui/material/TextField'

import Can from '../../components/auth/Can'
import api from '../../../src/app/utils/api';
import NumberField from '../components/NumberField'

type ExtractItem = {
  extractItemId: number
  companyName: string | null
  description: string | null
  year: string | null
  countryOfOrigin: string | null
  costFob: string | null
  costCif: string | null
  exchangeRate: string | null
  currency: string | null
  capacity: string | null
  nairaValue: string | null
  source: string | null
  type: string | null
  model: string | null
  status: 'pending' | 'approved' | 'rejected' | null
  reviewNote: string | null
  own: boolean
}

const fields = [
  ['description', 'Description'],
  ['assetCategory', 'Category'],
  ['year', 'Year'],
  ['value', 'Value (₦)'],
  ['itemCode', 'STC code'],
  ['brand', 'Brand'],
  ['type', 'Spec 1'],
  ['model', 'Spec 2'],
  ['source', 'Source'],
  ['comment', 'Comment']
] as const

type Form = Record<(typeof fields)[number][0], string>

type Props = {
  open: boolean
  categories: string[]
  onClose: () => void
  onReview: () => void
}

// Starting values taken from the extract; the admin checks them before submitting
const toForm = (item: ExtractItem): Form => ({
  description: item.description ?? '',
  assetCategory: '',
  year: item.year ?? '',
  value: (item.nairaValue ?? '').replace(/[₦,\s]/g, ''),
  itemCode: '',
  brand: '',
  type: item.type ?? '',
  model: item.model ?? '',
  source: item.source ?? '',
  comment: [
    item.countryOfOrigin && `Origin: ${item.countryOfOrigin}`,
    item.capacity && `Capacity: ${item.capacity}`,
    item.costFob && `FOB: ${item.currency ?? ''} ${item.costFob}`,
    item.costCif && `CIF: ${item.currency ?? ''} ${item.costCif}`,
    item.exchangeRate && `Rate: ${item.exchangeRate}`
  ]
    .filter(Boolean)
    .join('; ')
    .slice(0, 255)
})

const apiMessage = (e: unknown, fallback: string) =>
  (e as { response?: { data?: { message?: string } } }).response?.data?.message || fallback

const ExtractConversionDialog = ({ open, categories, onClose, onReview }: Props) => {
  const [rows, setRows] = useState<ExtractItem[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [selected, setSelected] = useState<number | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!open) return
    let stale = false

    setBusy(true)
    api
      .get('/appraised-data-bank/extract-items', { params: { search, page } })
      .then(({ data }) => {
        if (stale) return
        setRows(data.data)
        setLastPage(data.last_page)
      })
      .catch(() => !stale && setError('Extract records could not be loaded.'))
      .finally(() => !stale && setBusy(false))

    return () => {
      stale = true
    }
  }, [open, search, page, attempt])

  const submit = async () => {
    if (!form) return
    setBusy(true)
    setError(null)

    try {
      const body = Object.fromEntries(
        (Object.entries(form) as [string, string][]).map(([key, value]) => [key, value.trim() || null])
      )

      await api.post('/appraised-data-bank/requests', { ...body, extract_item_id: selected })
      setForm(null)
      setAttempt(a => a + 1)
    } catch (e) {
      setError(apiMessage(e, 'The request could not be submitted.'))
    } finally {
      setBusy(false)
    }
  }

  const close = () => {
    if (busy) return
    setForm(null)
    setError(null)
    onClose()
  }

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth='md'>
      <DialogTitle>{form ? 'Convert to data bank record' : 'Extract records'}</DialogTitle>
      <DialogContent className='flex flex-col gap-4'>
        {busy && <LinearProgress />}
        {error && <Alert severity='error'>{error}</Alert>}
        {form ? (
          fields.map(([name, label]) =>
            name === 'value' ? (
              <NumberField
                key={name}
                label={label}
                className='mbs-1'
                value={form.value}
                onValueChange={value => setForm({ ...form, value })}
              />
            ) : (
            <TextField
              key={name}
              label={label}
              className='mbs-1'
              select={name === 'assetCategory'}
              required={name === 'assetCategory'}
              multiline={name === 'description'}
              type={name === 'year' ? 'number' : 'text'}
              value={form[name]}
              onChange={e => setForm({ ...form, [name]: e.target.value })}
            >
              {name === 'assetCategory' &&
                categories.map(c => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
            </TextField>
            )
          )
        ) : (
          <>
            <TextField
              label='Search description, model or company'
              className='mbs-1'
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
            {!busy && rows.length === 0 && <p>No extract records found.</p>}
            {rows.map(row => (
              <div key={row.extractItemId} className='flex items-center justify-between gap-4 border-be pbe-3'>
                <div>
                  <p className='font-medium'>{row.description || 'No description'}</p>
                  <p className='text-sm'>
                    {[row.companyName, row.year, row.nairaValue && `₦ ${row.nairaValue}`].filter(Boolean).join(' · ')}
                  </p>
                  {row.status === 'rejected' && <p className='text-sm'>Rejected: {row.reviewNote}</p>}
                </div>
                <div className='flex items-center gap-2'>
                <Button
                  size='small'
                  variant='outlined'
                  disabled={row.status === 'pending' || row.status === 'approved'}
                  onClick={() => {
                    setError(null)
                    setSelected(row.extractItemId)
                    setForm(toForm(row))
                  }}
                >
                  {row.status === 'approved' ? 'Converted' : row.status === 'pending' ? 'Awaiting approval' : 'Convert'}
                </Button>
                  {row.status === 'pending' && !row.own && (
                    <Can permission='items.approve'>
                      <Button size='small' variant='contained' onClick={onReview}>
                        Review
                      </Button>
                    </Can>
                  )}
                </div>
              </div>
            ))}
            {lastPage > 1 && <Pagination count={lastPage} page={page} onChange={(_, next) => setPage(next)} />}
          </>
        )}
      </DialogContent>
      <DialogActions>
        {form ? (
          <>
            <Button disabled={busy} onClick={() => setForm(null)}>
              Back
            </Button>
            <Button variant='contained' disabled={busy || !form.assetCategory} onClick={submit}>
              Submit for approval
            </Button>
          </>
        ) : (
          <Button onClick={close}>Close</Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default ExtractConversionDialog