// MUI Imports
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { MenuProps } from '@/@menu/vertical-menu'

// Util Imports
import { menuClasses } from '@/@menu/utils/menuClasses'

const menuSectionStyles = (theme: Theme): MenuProps['menuSectionStyles'] => {
  return {
    root: {
      // Let the active item's accent rail reach the sidebar edge
      [`&, & .${menuClasses.menuSectionWrapper}`]: {
        overflow: 'visible !important'
      },
      marginBlockStart: theme.spacing(4),
      [`& .${menuClasses.menuSectionContent}`]: {
        color: 'var(--mui-palette-text-secondary)',
        paddingInline: `${theme.spacing(3)} !important`,
        paddingBlock: `${theme.spacing(1, 1.5)} !important`
      },
      [`& .${menuClasses.menuSectionLabel}`]: {
        fontSize: '0.6875rem',
        fontWeight: 500,
        lineHeight: 1.5,
        letterSpacing: '0.06em',
        textTransform: 'uppercase'
      }
    }
  }
}

export default menuSectionStyles
