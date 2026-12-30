// Next Imports
import Link from 'next/link'

// Third-party Imports
import classnames from 'classnames'

// Component Imports
import NavToggle from './NavToggle'
import Logo from '../shared/Logo'
import NavSearch from '@/components/layout/shared/search'
import ModeDropdown from '@/components/layout/shared/ModeDropdown'
import UserDropdown from '@/components/layout/shared/UserDropdown'

// Util Imports
import { verticalLayoutClasses } from '@/@layouts/utils/layoutClasses'

const NavbarContent = () => {
  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-2 is-full')}>
      <div className='flex items-center gap-2 min-is-0'>
        {/* Brand block matches the sidebar width so the toggle lines up with its edge */}
        <div className='flex items-center justify-between gap-2 min-is-0 lg:is-[232px] shrink-0'>
          <Link href='/dashboard'>
            <Logo textClassName='hidden sm:inline' />
          </Link>
          <NavToggle />
        </div>
        <NavSearch />
      </div>
      <div className='flex items-center gap-1 shrink-0'>
        {/* <Link
          className='flex mie-2'
          href={`https://github.com/themeselection/${process.env.NEXT_PUBLIC_REPO_NAME}`}
          target='_blank'
        >
          <img
            height={24}
            alt='GitHub Repo stars'
            src={`https://img.shields.io/github/stars/themeselection/${process.env.NEXT_PUBLIC_REPO_NAME}`}
          />
        </Link> */}
        <ModeDropdown />
        <UserDropdown />
      </div>
    </div>
  )
}

export default NavbarContent
