// MUI Imports
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { MenuItemStyles } from '@/@menu/types'

// Util Imports
import { menuClasses } from '@/@menu/utils/menuClasses'

const menuItemStyles = (theme: Theme): MenuItemStyles => {
  // Metis active state: neutral fill, full-strength ink, and a 2px accent rail as the only colour
  const activeStyles = {
    backgroundColor: 'var(--mui-palette-action-hover)',
    color: 'var(--mui-palette-text-primary)',
    fontWeight: 600,
    [`& .${menuClasses.icon}`]: {
      color: 'inherit'
    }
  }

  return {
    root: {
      marginBlockStart: theme.spacing(0.5),
      [`&.${menuClasses.disabled} > .${menuClasses.button}`]: {
        color: 'var(--mui-palette-text-disabled)',
        [`& .${menuClasses.icon}`]: {
          color: 'inherit'
        }
      },

      // Parent of the current page
      [`&.${menuClasses.subMenuRoot} > .${menuClasses.button}.${menuClasses.active}`]: {
        backgroundColor: 'transparent',
        color: 'var(--mui-palette-text-primary)',
        fontWeight: 600
      },
      [`&.${menuClasses.subMenuRoot} > .${menuClasses.button}:hover`]: {
        backgroundColor: 'var(--mui-palette-action-hover)'
      },
      [`&.${menuClasses.subMenuRoot}.${menuClasses.open} > .${menuClasses.button}`]: {
        backgroundColor: 'transparent',
        '&:hover': {
          backgroundColor: 'var(--mui-palette-action-hover)'
        }
      },

      // Current page
      [`&:not(.${menuClasses.subMenuRoot}) > .${menuClasses.button}.${menuClasses.active}`]: activeStyles
    },
    button: ({ active, level, isSubmenu }) => ({
      position: 'relative',
      minBlockSize: 0,
      fontSize: level > 0 ? '0.8125rem' : '0.875rem',
      lineHeight: 1.5,
      paddingBlock: level > 0 ? '0.375rem' : '0.5rem',
      paddingInlineStart: theme.spacing(3),
      paddingInlineEnd: theme.spacing(3),
      borderRadius: 'var(--mui-shape-customBorderRadius-lg)',
      transition: 'background-color .12s ease, color .12s ease',
      '&:focus-visible': {
        outline: '2px solid var(--mui-palette-primary-main)',
        outlineOffset: -2,
        backgroundColor: 'transparent'
      },
      '&:hover, &[aria-expanded="true"]': {
        backgroundColor: 'var(--mui-palette-action-hover)'
      },
      ...(active &&
        !isSubmenu &&
        level === 0 && {
          '&::before': {
            content: '""',
            position: 'absolute',
            insetInlineStart: '-0.75rem',
            insetBlock: '0.3125rem',
            inlineSize: 2,
            borderRadius: '0 2px 2px 0',
            backgroundColor: 'var(--mui-palette-primary-main)'
          }
        })
    }),
    icon: ({ level }) => ({
      color: 'var(--mui-palette-text-secondary)',
      ...(level === 0 && {
        fontSize: '1.125rem',
        marginInlineEnd: theme.spacing(3)
      }),
      ...(level > 0 && {
        fontSize: '0.5rem',
        inlineSize: '1.125rem',
        justifyContent: 'center',
        marginInlineEnd: theme.spacing(3)
      }),
      ...(level > 1 && {
        marginInlineStart: theme.spacing(3 * (level - 1))
      }),
      '& > i, & > svg': {
        fontSize: 'inherit'
      }
    }),
    prefix: {
      marginInlineEnd: theme.spacing(2)
    },
    suffix: {
      marginInlineStart: theme.spacing(2)
    },
    subMenuExpandIcon: {
      fontSize: '1rem',
      color: 'var(--mui-palette-text-secondary)',
      marginInlineStart: theme.spacing(2),
      '& i, & svg': {
        fontSize: 'inherit'
      }
    },
    subMenuContent: {
      backgroundColor: 'transparent'
    }
  }
}

export default menuItemStyles
