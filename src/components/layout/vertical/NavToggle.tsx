'use client'

// MUI Imports
import IconButton from '@mui/material/IconButton'

// Hook Imports
import useVerticalNav from '../../../@menu/hooks/useVerticalNav'

const NavToggle = () => {
  // Hooks
  const { toggleVerticalNav } = useVerticalNav()

  return (
    <IconButton aria-label='Toggle sidebar' className='text-textSecondary' onClick={() => toggleVerticalNav()}>
      <i className='ri-menu-line' />
    </IconButton>
  )
}

export default NavToggle
