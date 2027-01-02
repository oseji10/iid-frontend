'use client'

import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

import api from '../utils/api'

const SignatureUpload = () => {
  const [image, setImage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get('/me/signature')
      .then(({ data }) => setImage(data.data))
      .catch(() => setError('Your signature could not be loaded.'))
  }, [])

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    e.target.value = ''
    if (!file) return

    const body = new FormData()

    body.append('signature', file)
    setBusy(true)
    setError(null)

    try {
      const { data } = await api.post('/me/signature', body, { headers: { 'Content-Type': 'multipart/form-data' } })

      setImage(data.data)
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message

      setError(message || 'The signature could not be uploaded.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className='flex flex-col items-start gap-3'>
      <p className='font-medium'>Signature</p>
      {image ? <img src={image} alt='Your signature' className='max-bs-[100px] bg-white p-2 border' /> : <p>None yet.</p>}
      <Button variant='outlined' component='label' disabled={busy}>
        {busy ? 'Uploading...' : image ? 'Replace signature' : 'Upload signature'}
        <input type='file' hidden accept='image/png,image/jpeg' onChange={upload} />
      </Button>
      <p className='text-sm'>PNG or JPG, up to 1 MB. A transparent or white background prints best.</p>
      {error && <Alert severity='error'>{error}</Alert>}
    </div>
  )
}

export default SignatureUpload