'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import api from '../utils/api'
import { apiErrorMessage } from '../../utils/apiError'
import { lgaData, nigerianStates } from '../../utils/nigeriaLocations'
import { assignFileNumber } from '../../../services/Companies'
import type { Company } from '../../../services/Companies'

type Props = {
  open: boolean

  // Leave out to create a new company
  company?: Company | null
  onClose: () => void
  onSaved: (companyId: number) => void
}

const emptyForm = {
  file_number: '',
  companyName: '',
  natureOfBusiness: '',
  companyEmail: '',
  companyPhone: '',
  companyAddress: '',
  companyCity: '',
  state: '',
  LGA: '',
  TIN: '',
  onStockExchange: '',
  dateListedOnSE: '',
  dateOfIncorporation: '',
  status: 'active'
}

type Form = typeof emptyForm

const CompanyFormDialog = ({ open, company, onClose, onSaved }: Props) => {
  const [form, setForm] = useState<Form>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    setForm(
      company
        ? (Object.fromEntries(
            Object.keys(emptyForm).map(key => {
              const value = String(company[key as keyof Company] ?? '')

              return [key, key.startsWith('date') ? value.slice(0, 10) : value]
            })
          ) as Form)
        : emptyForm
    )
  }, [open, company])

  const field = (name: keyof Form) => ({
    fullWidth: true,
    name,
    value: form[name],
    onChange: (e: { target: { value: string } }) =>
      setForm(prev => ({ ...prev, [name]: e.target.value, ...(name === 'state' && { LGA: '' }) }))
  })

  // Keep a saved LGA selectable even if it is spelled differently from our list
  const lgas = lgaData[form.state] ?? []
  const lgaOptions = form.LGA && !lgas.includes(form.LGA) ? [form.LGA, ...lgas] : lgas

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const { file_number: fileNumber, ...rest } = form

    // Laravel expects null, not '', for optional values
    const payload = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, value.trim() || null]))

    try {
      if (company) {
        await api.put(`/companies/${company.companyId}`, payload)
        onSaved(company.companyId)

        return
      }

      const { data } = await api.post('/companies', payload)
      const id = data.company.companyId

      // The create endpoint ignores file numbers, so set it separately
      if (fileNumber.trim()) {
        try {
          await assignFileNumber(id, fileNumber.trim())
        } catch {
          // The company is saved. Its page offers the file number step again.
        }
      }

      onSaved(id)
    } catch (err: any) {
      setError(
        company && [404, 405].includes(err?.response?.status)
          ? 'The server does not accept company edits yet: its PUT /companies route has not been added.'
          : apiErrorMessage(err, 'The company could not be saved. Please try again.')
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth='md' scroll='paper'>
      <form onSubmit={handleSubmit} className='flex flex-col min-bs-0 overflow-hidden'>
        <DialogTitle className='border-be'>{company ? 'Edit company' : 'New company'}</DialogTitle>
        <DialogContent className='!pbs-5'>
          {error && (
            <Alert severity='error' className='mbe-5'>
              {error}
            </Alert>
          )}

          <Typography variant='h6' className='mbe-3'>
            Company
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={company ? 12 : 8}>
              <TextField required autoFocus label='Company name' {...field('companyName')} />
            </Grid>
            {!company && (
              <Grid item xs={12} sm={4}>
                <TextField
                  label='File number'
                  helperText='Leave empty to assign it later'
                  {...field('file_number')}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <TextField multiline minRows={2} label='Nature of business' {...field('natureOfBusiness')} />
            </Grid>
          </Grid>

          <Typography variant='h6' className='mbs-6 mbe-3'>
            Contact and address
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <TextField required label='Phone' {...field('companyPhone')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField type='email' label='Email' {...field('companyEmail')} />
            </Grid>
            <Grid item xs={12}>
              <TextField required multiline minRows={2} label='Address' {...field('companyAddress')} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField required label='City' {...field('companyCity')} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField required select label='State' {...field('state')}>
                {nigerianStates.map(state => (
                  <MenuItem key={state} value={state}>
                    {state}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField required select label='LGA' disabled={!form.state} {...field('LGA')}>
                {lgaOptions.map(lga => (
                  <MenuItem key={lga} value={lga}>
                    {lga}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          <Typography variant='h6' className='mbs-6 mbe-3'>
            Registration
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={4}>
              <TextField label='TIN' {...field('TIN')} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField type='date' label='Date of incorporation' {...field('dateOfIncorporation')} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select label='Status' {...field('status')}>
                <MenuItem value='active'>Active</MenuItem>
                <MenuItem value='inactive'>Inactive</MenuItem>
                <MenuItem value='suspended'>Suspended</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField select label='On stock exchange' {...field('onStockExchange')}>
                <MenuItem value='Yes'>Yes</MenuItem>
                <MenuItem value='No'>No</MenuItem>
              </TextField>
            </Grid>
            {form.onStockExchange === 'Yes' && (
              <Grid item xs={12} sm={4}>
                <TextField type='date' label='Date listed' {...field('dateListedOnSE')} />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions className='border-bs !p-4'>
          <Button color='secondary' onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={saving}
            startIcon={saving && <CircularProgress size={16} color='inherit' />}
          >
            {saving ? 'Saving...' : company ? 'Save changes' : 'Create company'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CompanyFormDialog
