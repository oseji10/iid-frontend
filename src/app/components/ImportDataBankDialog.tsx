'use client'

import { useState } from 'react'
import type { ChangeEvent } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import LinearProgress from '@mui/material/LinearProgress'

// import api from '../../utils/api'
import api from '../utils/api'


type Skipped = {
  sheet: string
  row: number
  description: string
  year: string
  value: string
  reason: string
}

type Result = {
  sheets: string[]
  imported: number
  duplicates: number
  updated: number
  skipped: Skipped[]
}

type Props = {
  open: boolean
  onClose: () => void
  onImported: () => void
}

const downloadSkipped = (rows: Skipped[]) => {
  const quote = (v: string | number) => {
    const text = String(v)

    // Stop a spreadsheet from running a cell as a formula
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text

    return `"${safe.replace(/"/g, '""')}"`
  }

  const lines = [
    ['Sheet', 'Row', 'Description', 'Year', 'Value', 'Reason'],
    ...rows.map(r => [r.sheet, r.row, r.description, r.year, r.value, r.reason])
  ].map(line => line.map(quote).join(','))

  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')

  link.href = url
  link.download = 'skipped-rows.csv'
  link.click()
  URL.revokeObjectURL(url)
}

const ImportDataBankDialog = ({ open, onClose, onImported }: Props) => {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<Result | null>(null)
  const [done, setDone] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setFile(null)
    setPreview(null)
    setDone(null)
    setError(null)
  }

  const close = () => {
    if (busy) return
    reset()
    onClose()
  }

  const choose = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0] ?? null

    // Lets the same file be picked again after it has been corrected
    e.target.value = ''
    reset()
    setFile(next)
  }

  const send = async (dryRun: boolean) => {
    if (!file) return

    const body = new FormData()

    body.append('file', file)
    body.append('dryRun', dryRun ? '1' : '0')

    setBusy(true)
    setError(null)

    try {
      const { data } = await api.post<Result>('/appraised-data-bank/import', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000
      })

      if (dryRun) {
        setPreview(data)
      } else {
        setDone(data)
        onImported()
      }
    } catch (e) {
      const message = (e as { response?: { data?: { message?: string } } }).response?.data?.message

      setError(message || 'The file could not be uploaded.')
    } finally {
      setBusy(false)
    }
  }

  const result = done ?? preview

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth='sm'>
      <DialogTitle>Import data bank</DialogTitle>
      <DialogContent className='flex flex-col gap-4'>
        <p>
          Upload an Excel or CSV file with Description, Year and Value columns. Items already in the data bank are not
          added again.
        </p>
        <Button variant='outlined' component='label' disabled={busy}>
          {file ? file.name : 'Choose file'}
          <input type='file' hidden accept='.xlsx,.xls,.csv' onChange={choose} />
        </Button>
        {busy && <LinearProgress />}
        {error && <Alert severity='error'>{error}</Alert>}
        {result && (
          <Alert severity={done ? 'success' : 'info'}>
            {done ? 'Imported' : 'Ready to import'}: {result.imported.toLocaleString()} items from{' '}
            {result.sheets.join(', ')}. Categories {done ? 'updated' : 'to update'}: {result.updated.toLocaleString()}. Already present or repeated: {result.duplicates.toLocaleString()}. Skipped:{' '}
            {result.skipped.length.toLocaleString()}.
          </Alert>
        )}
        {result && result.skipped.length > 0 && (
          <Button onClick={() => downloadSkipped(result.skipped)}>Download skipped rows</Button>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={busy}>
          {done ? 'Close' : 'Cancel'}
        </Button>
        {!done && !preview && (
          <Button variant='contained' onClick={() => send(true)} disabled={!file || busy}>
            Check file
          </Button>
        )}
        {!done && preview && (
          <Button variant='contained' onClick={() => send(false)} disabled={busy || (preview.imported === 0 && preview.updated === 0)}>
            {preview.imported ? `Import ${preview.imported.toLocaleString()} items` : 'Update categories'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default ImportDataBankDialog