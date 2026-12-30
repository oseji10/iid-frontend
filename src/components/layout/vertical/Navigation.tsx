'use client'

// React Imports
import { useRef } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { styled, useTheme } from '@mui/material/styles'

// Component Imports
import VerticalNav, { NavHeader } from '@/@menu/vertical-menu'
import VerticalMenu from './VerticalMenu'
import Logo from '@/components/layout/shared/Logo'

// Hook Imports
import useVerticalNav from '@/@menu/hooks/useVerticalNav'

// Style Imports
import navigationCustomStyles from '@/@core/styles/vertical/navigationCustomStyles'

const StyledBoxForShadow = styled('div')({
  top: 0,
  left: 0,
  zIndex: 2,
  opacity: 0,
  position: 'absolute',
  pointerEvents: 'none',
  width: '100%',
  height: 24,
  transition: 'opacity .15s ease-in-out',
  background: `linear-gradient(var(--mui-palette-background-paper) 5%, rgb(var(--mui-palette-background-paperChannel) / 0.85) 30%, rgb(var(--mui-palette-background-paperChannel) / 0.5) 65%, rgb(var(--mui-palette-background-paperChannel) / 0.3) 75%, transparent)`,
  '&.scrolled': {
    opacity: 1
  }
})

const Navigation = () => {
  // Hooks
  const theme = useTheme()
  const { isBreakpointReached, toggleVerticalNav } = useVerticalNav()

  // Refs
  const shadowRef = useRef(null)

  const scrollMenu = (container: any, isPerfectScrollbar: boolean) => {
    container = isBreakpointReached || !isPerfectScrollbar ? container.target : container

    if (shadowRef && container.scrollTop > 0) {
      // @ts-ignore
      if (!shadowRef.current.classList.contains('scrolled')) {
        // @ts-ignore
        shadowRef.current.classList.add('scrolled')
      }
    } else {
      // @ts-ignore
      shadowRef.current.classList.remove('scrolled')
    }
  }

  return (
    // eslint-disable-next-line lines-around-comment
    // Sidebar Vertical Menu
    <VerticalNav width={256} customBreakpoint='991.98px' customStyles={navigationCustomStyles(theme)}>
      {/* Nav Header including Logo & nav toggle icons  */}
      <NavHeader>
        <Link href='/dashboard'>
          <Logo />
        </Link>
        {isBreakpointReached && <i className='ri-close-line text-xl cursor-pointer' onClick={() => toggleVerticalNav(false)} />}
      </NavHeader>
      <div className='relative flex-auto min-bs-0'>
        <StyledBoxForShadow ref={shadowRef} />
        <VerticalMenu scrollMenu={scrollMenu} />
      </div>
    </VerticalNav>
  )
}

export default Navigation
