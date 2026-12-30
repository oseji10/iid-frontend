'use client'

// React Imports
import { useState } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Divider from '@mui/material/Divider'

// Component Imports
import AuthLayout from '../components/layout/auth/AuthLayout'

const Register = () => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  return (
    <AuthLayout title='Create an account' subtitle='Fill in your details to get started.'>
      <form noValidate autoComplete='off' onSubmit={e => e.preventDefault()} className='flex flex-col gap-5'>
        <TextField autoFocus fullWidth label='Username' />
        <TextField fullWidth label='Email' />
        <TextField
          fullWidth
          label='Password'
          type={isPasswordShown ? 'text' : 'password'}
          InputProps={{
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  size='small'
                  edge='end'
                  onClick={handleClickShowPassword}
                  onMouseDown={e => e.preventDefault()}
                >
                  <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
        <FormControlLabel
          control={<Checkbox />}
          label={
            <>
              <span>I agree to </span>
              <Link className='text-primary' href='/' onClick={e => e.preventDefault()}>
                privacy policy & terms
              </Link>
            </>
          }
        />
        <Button fullWidth variant='contained' type='submit'>
          Sign Up
        </Button>
        <div className='flex justify-center items-center flex-wrap gap-2'>
          <Typography>Already have an account?</Typography>
          <Typography component={Link} href='/login' color='primary'>
            Sign in instead
          </Typography>
        </div>
        <Divider className='gap-3'>Or</Divider>
        <div className='flex justify-center items-center gap-2'>
          <IconButton size='small' className='text-facebook'>
            <i className='ri-facebook-fill' />
          </IconButton>
          <IconButton size='small' className='text-twitter'>
            <i className='ri-twitter-fill' />
          </IconButton>
          <IconButton size='small' className='text-github'>
            <i className='ri-github-fill' />
          </IconButton>
          <IconButton size='small' className='text-googlePlus'>
            <i className='ri-google-fill' />
          </IconButton>
        </div>
      </form>
    </AuthLayout>
  )
}

export default Register
