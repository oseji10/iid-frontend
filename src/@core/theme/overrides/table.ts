// MUI Imports
import type { Theme } from '@mui/material/styles'

const table: Theme['components'] = {
  MuiTableCell: {
    styleOverrides: {
      root: {
        padding: '0.625rem 0.75rem',

        // Keep row action icons on one line
        '&:has(> .MuiIconButton-root)': {
          whiteSpace: 'nowrap'
        },
        fontSize: '0.875rem',
        lineHeight: 1.5,
        borderColor: 'var(--mui-palette-divider)',
        '&:first-of-type': {
          paddingInlineStart: '1.25rem'
        },
        '&:last-of-type': {
          paddingInlineEnd: '1.25rem'
        }
      },
      head: {
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: 'var(--mui-palette-text-secondary)',
        backgroundColor: 'var(--mui-palette-customColors-tableHeaderBg)'
      },
      body: {
        color: 'var(--mui-palette-text-primary)',
        fontVariantNumeric: 'tabular-nums'
      }
    }
  },
  MuiTableRow: {
    styleOverrides: {
      root: {
        '.MuiTableBody-root > &:hover': {
          backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
        },
        '.MuiTableBody-root:last-child > &:last-child > .MuiTableCell-root': {
          borderBlockEnd: 0
        }
      }
    }
  }
}

export default table
