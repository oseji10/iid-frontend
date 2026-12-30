'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

// Next Imports
import Link from 'next/link'
import { useRouter } from 'next/navigation'

// MUI Imports
import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import CircularProgress from '@mui/material/CircularProgress'

// Component Imports
import AuthLayout from '../components/layout/auth/AuthLayout'

// Lib Imports
import api from '@/app/utils/api'
import { saveAuthSession, getRedirectPathForRole, getAuthToken } from '../app/utils/auth'

type FormData = {
  email: string
  password: string
}

const initialFormData: FormData = {
  email: '',
  password: ''
}

const Login = () => {
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const router = useRouter()

  // Already signed in: go straight to the dashboard
  useEffect(() => {
    if (getAuthToken()) router.replace('/dashboard')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const handleFormChange = (field: keyof FormData, value: FormData[keyof FormData]) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  setIsLoading(true)
  setErrorMessage('')
  setSuccessMessage('')

  try {
    const { data } = await api.post('/login', {
      email: formData.email,
      password: formData.password
    })

    if (!data?.token || !data?.user) {
      console.error('Unexpected login response shape:', data)
      setErrorMessage('Unexpected response from server — check the console.')
      return
    }

    saveAuthSession(data.token, data.user)
    setSuccessMessage('Login successful! Redirecting...')
    setTimeout(() => router.push(getRedirectPathForRole(data.user.role)), 600)
  } catch (error: any) {
    setErrorMessage(error.response?.data?.message || 'Login failed. Please try again.')
  } finally {
    setIsLoading(false)
  }
}

  return (
    <AuthLayout title='Sign in' subtitle='Use the email and password your administrator gave you.'>
      {errorMessage && (
        <Alert severity='error' className='mbe-4'>
          {errorMessage}
        </Alert>
      )}
      {successMessage && (
        <Alert severity='success' className='mbe-4'>
          {successMessage}
        </Alert>
      )}
      <form noValidate autoComplete='off' onSubmit={handleLogin} className='flex flex-col gap-5'>
        <TextField
          autoFocus
          fullWidth
          type='email'
          label='Email address'
          value={formData.email}
          onChange={e => handleFormChange('email', e.target.value)}
        />
        <TextField
          fullWidth
          label='Password'
          id='outlined-adornment-password'
          type={isPasswordShown ? 'text' : 'password'}
          value={formData.password}
          onChange={e => handleFormChange('password', e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  size='small'
                  edge='end'
                  aria-label={isPasswordShown ? 'Hide password' : 'Show password'}
                  onClick={handleClickShowPassword}
                  onMouseDown={e => e.preventDefault()}
                >
                  <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        <div className='flex justify-between items-center gap-x-3 gap-y-1 flex-wrap'>
          <FormControlLabel control={<Checkbox />} label='Remember me' />
          <Typography className='text-end' color='primary' component={Link} href='/forgot-password'>
            Forgot password?
          </Typography>
        </div>
        <Button
          fullWidth
          variant='contained'
          type='submit'
          size='large'
          disabled={isLoading}
          startIcon={isLoading && <CircularProgress size={20} />}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default Login
