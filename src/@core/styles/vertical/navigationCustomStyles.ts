// MUI Imports
import type { Theme } from '@mui/material/styles'

// Util Imports
import { menuClasses, verticalNavClasses } from '@/@menu/utils/menuClasses'

const navigationCustomStyles = (theme: Theme) => {
  return {
    color: 'var(--mui-palette-text-primary)',

    // Mobile: full-height drawer above the header
    [`&.${verticalNavClasses.breakpointReached}`]: {
      zIndex: 'var(--drawer-z-index)'
    },

    // Desktop: sits below the header, and collapses to an icon rail when toggled
    [`&:not(.${verticalNavClasses.breakpointReached})`]: {
      insetBlockStart: 'var(--header-height)',
      blockSize: 'calc(100dvh - var(--header-height))',
      [`& .${verticalNavClasses.header}`]: {
        display: 'none'
      },
      [`&.${verticalNavClasses.toggled}`]: {
        marginInlineStart: 0,
        inlineSize: 64,
        minInlineSize: 64,
        [`& .${menuClasses.label}, & .${menuClasses.subMenuExpandIcon}, & .${menuClasses.suffix}, & .${menuClasses.subMenuContent}, & .${menuClasses.menuSectionContent}`]:
          {
            display: 'none !important'
          },
        [`& .${menuClasses.button}`]: {
          justifyContent: 'center',
          paddingInline: 0
        },
        [`& .${menuClasses.icon}`]: {
          marginInlineEnd: 0
        }
      }
    },
    [`& .${verticalNavClasses.bgColorContainer}`]: {
      backgroundColor: 'var(--mui-palette-background-paper)'
    },
    [`& .${verticalNavClasses.header}`]: {
      minBlockSize: 'var(--header-height)',
      paddingBlock: theme.spacing(2),
      paddingInline: theme.spacing(4)
    },
    [`& .${verticalNavClasses.container}`]: {
      transition: 'none',
      borderColor: 'var(--mui-palette-divider)',
      [`& .${verticalNavClasses.toggled}`]: {
        boxShadow: 'var(--mui-customShadows-lg)'
      }
    },
    [`& .${menuClasses.root}`]: {
      paddingBlock: theme.spacing(3),
      paddingInline: theme.spacing(3)
    },
    [`& .${verticalNavClasses.backdrop}`]: {
      backgroundColor: 'var(--backdrop-color)'
    }
  }
}

export default navigationCustomStyles
