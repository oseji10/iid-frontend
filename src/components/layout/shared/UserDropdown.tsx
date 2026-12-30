'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'

// Next Imports
import Link from 'next/link'
import { useRouter } from 'next/navigation'

// MUI Imports
import ButtonBase from '@mui/material/ButtonBase'
import Avatar from '@mui/material/Avatar'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'

// Util Imports
import api from '../../../app/utils/api'
import { clearAuthSession, getCurrentUser } from '../../../app/utils/auth'

const UserDropdown = () => {
  // States
  const [open, setOpen] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [role, setRole] = useState('')

  // Refs
  const anchorRef = useRef<HTMLButtonElement>(null)

  // Hooks
  const router = useRouter()

  const handleDropdownOpen = () => {
    !open ? setOpen(true) : setOpen(false)
  }

  const handleDropdownClose = (event?: MouseEvent<HTMLLIElement> | (MouseEvent | TouchEvent), url?: string) => {
    if (url) {
      router.push(url)
    }

    if (anchorRef.current && anchorRef.current.contains(event?.target as HTMLElement)) {
      return
    }

    setOpen(false)
  }


  
  // Cookies only exist in the browser, so read the user after mount to keep server and client markup equal
  useEffect(() => {
    const user = getCurrentUser()

    setDisplayName(user?.name || '')
    setRole(user?.role || '')
  }, [])

  const roleName = role === 'admin' ? 'Administrator' : role ? 'Staff' : ''

  const handleLogout = async () => {
    // Tell the API too, but never keep someone signed in because it did not answer
    await api.post('/logout', null, { timeout: 3000 }).catch(() => {})
    clearAuthSession()
    router.push('/login')
  }

  return (
    <>
      <div className='flex items-center mis-1.5 pis-2.5 border-is'>
        <ButtonBase
          ref={anchorRef}
          onClick={handleDropdownOpen}
          aria-label='Account menu'
          sx={{ font: 'inherit' }}
          className='flex items-center gap-2 pli-2 plb-1.5 rounded-lg text-textSecondary hover:bg-actionHover'
        >
          <Avatar alt={displayName || 'User'} src='/images/avatars/1.png' className='bs-[26px] is-[26px]' />
          {displayName && <span className='hidden md:inline text-sm font-medium'>{displayName}</span>}
          <i className='ri-arrow-down-s-line text-base' />
        </ButtonBase>
      </div>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        anchorEl={anchorRef.current}
        className='min-is-[240px] !mbs-2 z-[1]'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{
              transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top'
            }}
          >
            <Paper elevation={8}>
              <ClickAwayListener onClickAway={e => handleDropdownClose(e as MouseEvent | TouchEvent)}>
                <MenuList>
                  <div className='flex items-center plb-2 pli-4 gap-2' tabIndex={-1}>
                    <Avatar alt='John Doe' src='/images/avatars/1.png' />
                    <div className='flex items-start flex-col'>
                      <Typography className='font-medium' color='text.primary'>
                        {displayName}
                      </Typography>
                      <Typography variant='caption'>{roleName}</Typography>
                    </div>
                  </div>
                  <Divider className='mlb-1' />
                  <Link href='/dashboard/profile'><MenuItem className='gap-3' 
                  onClick={() => setOpen(false)}
                  >
                    <i className='ri-user-3-line' />
                    <Typography color='text.primary'>Change Password</Typography>
                  </MenuItem></Link>
                  {/* <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                    <i className='ri-settings-4-line' />
                    <Typography color='text.primary'>Settings</Typography>
                  </MenuItem>
                  <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                    <i className='ri-money-dollar-circle-line' />
                    <Typography color='text.primary'>Pricing</Typography>
                  </MenuItem>
                  <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                    <i className='ri-question-line' />
                    <Typography color='text.primary'>FAQ</Typography>
                  </MenuItem> */}
                  <div className='flex items-center plb-2 pli-4'>
                    <Button
                      fullWidth
                      variant='contained'
                      color='error'
                      size='small'
                      endIcon={<i className='ri-logout-box-r-line' />}
                      // onClick={e => handleDropdownClose(e, '/')}
                      onClick={handleLogout}
                      sx={{ '& .MuiButton-endIcon': { marginInlineStart: 1.5 } }}
                    >
                      Logout
                    </Button>
                  </div>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default UserDropdown
