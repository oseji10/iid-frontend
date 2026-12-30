// MUI Imports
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

// Context Imports
import { usePermissions } from '../../../contexts/permissionsContext'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='ri-arrow-right-s-line' />
  </StyledVerticalNavExpandIcon>
)
const VerticalMenu = ({ scrollMenu }: { scrollMenu: (container: any, isPerfectScrollbar: boolean) => void }) => {
  // Hooks
  const theme = useTheme()
  const { isBreakpointReached, transitionDuration } = useVerticalNav()
  const { canOpen } = usePermissions()

  // Vars
  const claims = [
    '/dashboard/asset-schedules',
    '/dashboard/evaluations',
    '/dashboard/companies/final-briefs',
    '/dashboard/companies/certificate'
  ].some(canOpen)

  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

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
          {canOpen('/dashboard/items') && (
            <MenuItem href='/dashboard/items' icon={<i className='ri-database-2-line' />}>
              Central Data Bank
            </MenuItem>
          )}
          {canOpen('/dashboard/inspection-extraction') && (
            <SubMenu label='Expression Extraction' icon={<i className='ri-search-eye-line' />}>
              <MenuItem href='/dashboard/inspection-extraction'>All Extracts</MenuItem>
              {canOpen('/dashboard/inspection-extraction/new-extract') && (
                <MenuItem href='/dashboard/inspection-extraction/new-extract'>New Extract</MenuItem>
              )}
            </SubMenu>
          )}
        </MenuSection>

        {/* Same order as the steps on a company page */}
        {claims && (
          <MenuSection label='Claims workflow'>
            {canOpen('/dashboard/asset-schedules') && (
              <MenuItem href='/dashboard/asset-schedules' icon={<i className='ri-list-check-2' />}>
                Asset Schedules
              </MenuItem>
            )}
            {canOpen('/dashboard/evaluations') && (
              <MenuItem href='/dashboard/evaluations' icon={<i className='ri-scales-3-line' />}>
                Evaluations
              </MenuItem>
            )}
            {canOpen('/dashboard/companies/final-briefs') && (
              <MenuItem href='/dashboard/companies/final-briefs' icon={<i className='ri-file-text-line' />}>
                Final Briefs
              </MenuItem>
            )}
            {canOpen('/dashboard/companies/certificate') && (
              <MenuItem href='/dashboard/companies/certificate' icon={<i className='ri-award-line' />}>
                Certificates
              </MenuItem>
            )}
          </MenuSection>
        )}

        <MenuSection label='Insights'>
          <MenuItem href='/dashboard/industrial-data' icon={<i className='ri-mac-line' />}>
            Industrial Data
          </MenuItem>
          <MenuItem href='/dashboard/reports' icon={<i className='ri-file-chart-line' />}>
            Reports
          </MenuItem>
          {canOpen('/dashboard/analytics') && (
            <MenuItem href='/dashboard/analytics' icon={<i className='ri-line-chart-line' />}>
              Data Analytics
            </MenuItem>
          )}
        </MenuSection>

        {canOpen('/dashboard/users') && (
          <MenuSection label='Administration'>
            <MenuItem href='/dashboard/users' icon={<i className='ri-shield-user-line' />}>
              Users
            </MenuItem>
            {canOpen('/dashboard/roles') && (
              <MenuItem href='/dashboard/roles' icon={<i className='ri-key-2-line' />}>
                Roles & Permissions
              </MenuItem>
            )}
          </MenuSection>
        )}
      </Menu>
    </ScrollWrapper>
  )
}

export default VerticalMenu
