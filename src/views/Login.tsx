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
      {/* Feedback banners */}
      {errorMessage && (
        <Alert
          severity='error'
          variant='outlined'
          className='mbe-4 !rounded-xl !border-error/40 !bg-error/[0.06]'
        >
          {errorMessage}
        </Alert>
      )}
      {successMessage && (
        <Alert
          severity='success'
          variant='outlined'
          className='mbe-4 !rounded-xl !border-success/40 !bg-success/[0.06]'
        >
          {successMessage}
        </Alert>
      )}

      <form noValidate autoComplete='off' onSubmit={handleLogin} className='flex flex-col gap-5'>
        <TextField
          autoFocus
          fullWidth
          type='email'
          label='Email address'
          placeholder='you@example.com'
          value={formData.email}
          onChange={e => handleFormChange('email', e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: 'rgba(0,0,0,0.02)',
              transition: 'background-color 0.2s, box-shadow 0.2s',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.035)' },
              '&.Mui-focused': {
                backgroundColor: 'transparent',
                boxShadow: '0 0 0 3px rgba(10,79,53,0.12)'
              }
            },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,0,0,0.12)' }
          }}
        />

        <TextField
          fullWidth
          label='Password'
          id='outlined-adornment-password'
          placeholder='••••••••'
          type={isPasswordShown ? 'text' : 'password'}
          value={formData.password}
          onChange={e => handleFormChange('password', e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: 'rgba(0,0,0,0.02)',
              transition: 'background-color 0.2s, box-shadow 0.2s',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.035)' },
              '&.Mui-focused': {
                backgroundColor: 'transparent',
                boxShadow: '0 0 0 3px rgba(10,79,53,0.12)'
              }
            },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,0,0,0.12)' }
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  size='small'
                  edge='end'
                  aria-label={isPasswordShown ? 'Hide password' : 'Show password'}
                  onClick={handleClickShowPassword}
                  onMouseDown={e => e.preventDefault()}
                  className='!text-textSecondary hover:!text-textPrimary'
                >
                  <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                </IconButton>
              </InputAdornment>
            )
          }}
        />

        <div className='flex justify-between items-center gap-x-3 gap-y-1 flex-wrap -mt-1'>
          <FormControlLabel
            control={<Checkbox size='small' />}
            label={<span className='text-sm text-textSecondary'>Remember me</span>}
            className='!m-0'
          />
          <Typography
            component={Link}
            href='/forgot-password'
            className='!text-sm !font-medium !text-[#0A4F35] hover:!underline !no-underline'
          >
            Forgot password?
          </Typography>
        </div>

        <Button
          fullWidth
          variant='contained'
          type='submit'
          size='large'
          disabled={isLoading}
          startIcon={isLoading && <CircularProgress size={18} color='inherit' />}
          sx={{
            mt: 1,
            py: 1.5,
            borderRadius: '12px',
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '1rem',
            background: 'linear-gradient(135deg, #0A4F35 0%, #0E6B48 100%)',
            boxShadow: '0 8px 20px -8px rgba(10,79,53,0.55)',
            '&:hover': {
              background: 'linear-gradient(135deg, #0B5A3D 0%, #0F7A52 100%)',
              boxShadow: '0 10px 24px -8px rgba(10,79,53,0.65)'
            },
            '&:disabled': { opacity: 0.7 }
          }}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>

        <Typography variant='caption' className='text-center !text-textSecondary mbs-1'>
          Protected by the Industrial Inspectorate Department security policy
        </Typography>
      </form>
    </AuthLayout>
  )
}

export default Login