'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'

// Component Imports
import Form from '@/components/Form'
import DirectionalIcon from '@/components/DirectionalIcon'
import AuthLayout from '../components/layout/auth/AuthLayout'

const ForgotPassword = () => {
  return (
    <AuthLayout
      title='Forgot password'
      subtitle='Enter your email and we&#39;ll send you instructions to reset your password.'
    >
      <Form noValidate autoComplete='off' className='flex flex-col gap-5'>
        <TextField autoFocus fullWidth label='Email' />
        <Button fullWidth variant='contained' type='submit'>
          Send reset link
        </Button>
        <Typography className='flex justify-center items-center' color='primary'>
          <Link href='/login' className='flex items-center'>
            <DirectionalIcon ltrIconClass='ri-arrow-left-s-line' rtlIconClass='ri-arrow-right-s-line' />
            <span>Back to Login</span>
          </Link>
        </Typography>
      </Form>
    </AuthLayout>
  )
}

export default ForgotPassword
