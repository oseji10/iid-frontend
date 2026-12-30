// MUI Imports
import Chip from '@mui/material/Chip'
import { useTheme } from '@mui/material/styles'
// Third-party Imports
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { VerticalMenuContextProps } from '@/@menu/components/vertical-menu/Menu'

// Component Imports
import { Menu, SubMenu, MenuItem, MenuSection } from '@/@menu/vertical-menu'

// Hook Imports
import useVerticalNav from '@/@menu/hooks/useVerticalNav'

// Styled Component Imports
import StyledVerticalNavExpandIcon from '@/@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@/@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@/@core/styles/vertical/menuSectionStyles'
import { useEffect, useState } from 'react'

// Util Imports
import { getCurrentUser } from '../../../app/utils/auth'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='ri-arrow-right-s-line' />
  </StyledVerticalNavExpandIcon>
)
const Soon = () => <Chip label='Soon' size='small' variant='tonal' color='secondary' />

const VerticalMenu = ({ scrollMenu }: { scrollMenu: (container: any, isPerfectScrollbar: boolean) => void }) => {
  // Hooks
  const theme = useTheme()
  const { isBreakpointReached, transitionDuration } = useVerticalNav()
  const [isAdmin, setIsAdmin] = useState(false)

  // Vars
  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  // The users API only answers administrators, so only they see the link
  useEffect(() => setIsAdmin(getCurrentUser()?.role === 'admin'), [])

  return (
    <ScrollWrapper
      {...(isBreakpointReached
        ? {
            className: 'bs-full overflow-y-auto overflow-x-hidden',
            onScroll: container => scrollMenu(container, false)
          }
        : {
            options: { wheelPropagation: false, suppressScrollX: true },
            onScrollY: container => scrollMenu(container, true)
          })}
    >
      <Menu
        menuItemStyles={menuItemStyles(theme)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='ri-circle-line' /> }}
        menuSectionStyles={menuSectionStyles(theme)}
      >
        <MenuItem href='/dashboard' icon={<i className='ri-dashboard-line' />}>
          Dashboard
        </MenuItem>

        <MenuSection label='Registry'>
          <MenuItem
            href='/dashboard/companies'
            activeUrl='/dashboard/companies/details'
            icon={<i className='ri-building-line' />}
          >
            Companies
          </MenuItem>
          <MenuItem
            href='/dashboard/schedule-2'
            activeUrl='/dashboard/schedule-2/'
            icon={<i className='ri-calendar-line' />}
          >
            Schedule II
          </MenuItem>
          <MenuItem href='/dashboard/items' icon={<i className='ri-database-2-line' />}>
            Central Data Bank
          </MenuItem>
          <SubMenu label='Expression Extraction' icon={<i className='ri-search-eye-line' />}>
            <MenuItem href='/dashboard/inspection-extraction'>All Extracts</MenuItem>
            <MenuItem href='/dashboard/inspection-extraction/new-extract'>New Extract</MenuItem>
          </SubMenu>
        </MenuSection>

        {/* Same order as the steps on a company page */}
        <MenuSection label='Claims workflow'>
          <MenuItem href='/dashboard/asset-schedules' icon={<i className='ri-list-check-2' />}>
            Asset Schedules
          </MenuItem>
          <MenuItem href='/dashboard/evaluations' icon={<i className='ri-scales-3-line' />}>
            Evaluations
          </MenuItem>
          <MenuItem href='/dashboard/companies/final-briefs' icon={<i className='ri-file-text-line' />}>
            Final Briefs
          </MenuItem>
          <MenuItem href='/dashboard/companies/certificate' icon={<i className='ri-award-line' />}>
            Certificates
          </MenuItem>
        </MenuSection>

        <MenuSection label='Insights'>
          <MenuItem disabled icon={<i className='ri-mac-line' />} suffix={<Soon />}>
            Industrial Data
          </MenuItem>
          <MenuItem disabled icon={<i className='ri-file-chart-line' />} suffix={<Soon />}>
            Reports
          </MenuItem>
          <MenuItem disabled icon={<i className='ri-line-chart-line' />} suffix={<Soon />}>
            Data Analytics
          </MenuItem>
        </MenuSection>

        {isAdmin && (
          <MenuSection label='Administration'>
            <MenuItem href='/dashboard/users' icon={<i className='ri-shield-user-line' />}>
              Users
            </MenuItem>
          </MenuSection>
        )}
      </Menu>
    </ScrollWrapper>
  )
}

export default VerticalMenu
