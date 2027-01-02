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
import TextField from '@mui/material/TextField'

// import Can from '../../../components/auth/Can'
import api from '../../../src/app/utils/api';
import NumberField from '../components/NumberField'
import { formatMoney } from '../../utils/format'

const fields = [
  { name: 'description', label: 'Description' },
  { name: 'assetCategory', label: 'Category' },
  { name: 'year', label: 'Year' },
  { name: 'value', label: 'Value' },
  { name: 'itemCode', label: 'STC code' },
  { name: 'brand', label: 'Brand' },
  { name: 'type', label: 'Spec 1' },
  { name: 'model', label: 'Spec 2' },
  { name: 'source', label: 'Source' },
  { name: 'comment', label: 'Comment' }
] as const

type Name = (typeof fields)[number]['name']
type Form = Record<Name, string>

type Props = {
  itemId: number | null
  startEditing: boolean
  onClose: () => void
  onSaved: () => void
}

const toForm = (data: Record<string, unknown>) =>
  Object.fromEntries(fields.map(f => [f.name, String(data[f.name] ?? '')])) as Form

const DataBankRecordDialog = ({ itemId, startEditing, onClose, onSaved }: Props) => {
  const [form, setForm] = useState<Form | null>(null)
  const [saved, setSaved] = useState<Form | null>(null)
  const [categories, setCategories] = useState<string[]>([])
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string[]>>({})

  useEffect(() => {
    if (itemId === null) return
    let stale = false

    setForm(null)
    setError(null)
    setErrors({})
    setEditing(startEditing)
    api
      .get(`/appraised-data-bank/${itemId}`)
      .then(({ data }) => {
        if (stale) return
        setCategories(data.categories)
        setForm(toForm(data.data))
        setSaved(toForm(data.data))
      })
      .catch(() => !stale && setError('The record could not be loaded.'))

    return () => {
      stale = true
    }
  }, [itemId, startEditing])

  const save = async () => {
    if (!form) return
    setBusy(true)
    setError(null)
    setErrors({})

    try {
      const body = Object.fromEntries((Object.entries(form) as [string, string][]).map(([key, value]) => [key, value.trim() || null]))

      await api.put(`/appraised-data-bank/${itemId}`, body)
      setSaved(form)
      setEditing(false)
      onSaved()
    } catch (e) {
      const data = (e as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }).response?.data

      setErrors(data?.errors ?? {})
      setError(data?.message || 'The record could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  const display = (name: Name) => {
    const value = form?.[name]

    if (!value) return 'N/A'
    if (name === 'value') return formatMoney(Number(value))

    return value
  }

  const close = () => !busy && onClose()

  return (
    <Dialog open={itemId !== null} onClose={close} fullWidth maxWidth='sm'>
      <DialogTitle>{editing ? 'Edit record' : 'Record details'}</DialogTitle>
      <DialogContent className='flex flex-col gap-4'>
        {error && <Alert severity='error'>{error}</Alert>}
        {!form && !error && <LinearProgress />}
        {form &&
          (editing ? (
            fields.map(f =>
              f.name === 'value' ? (
                <NumberField
                  key={f.name}
                  label={f.label}
                  className='mbs-1'
                  value={form.value}
                  onValueChange={value => setForm({ ...form, value })}
                  error={!!errors.value}
                  helperText={errors.value?.[0]}
                />
              ) : (
              <TextField
                key={f.name}
                label={f.label}
                className='mbs-1'
                select={f.name === 'assetCategory'}
                multiline={f.name === 'description'}
                type={f.name === 'year' ? 'number' : 'text'}
                value={form[f.name]}
                onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                error={!!errors[f.name]}
                helperText={errors[f.name]?.[0]}
              >
                {f.name === 'assetCategory' && [
                  <MenuItem key='none' value=''>
                    No category
                  </MenuItem>,
                  ...categories.map(c => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))
                ]}
              </TextField>
              )
            )
          ) : (
            <dl className='grid grid-cols-[120px_1fr] gap-x-4 gap-y-2'>
              {fields.map(f => (
                <div key={f.name} className='contents'>
                  <dt className='font-medium'>{f.label}</dt>
                  <dd>{display(f.name)}</dd>
                </div>
              ))}
            </dl>
          ))}
      </DialogContent>
      <DialogActions>
        {editing ? (
          <>
            <Button
              disabled={busy}
              onClick={() => {
                setForm(saved)
                setErrors({})
                setError(null)
                setEditing(false)
              }}
            >
              Cancel
            </Button>
            <Button variant='contained' disabled={busy || !form} onClick={save}>
              {busy ? 'Saving...' : 'Save'}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={close}>Close</Button>
            {/* Editing is switched off for now
            <Can permission='items.manage'>
              <Button variant='contained' disabled={!form} onClick={() => setEditing(true)}>
                Edit
              </Button>
            </Can>
            */}
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default DataBankRecordDialog