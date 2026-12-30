// MUI Imports
import type { Theme } from '@mui/material/styles'

const paper: Theme['components'] = {
  MuiPaper: {
    styleOverrides: {
      root: ({ ownerState }) => ({
        backgroundImage: 'none',

        // Resting surfaces are flat panels with a hairline border
        ...(ownerState.variant === 'elevation' &&
          Number(ownerState.elevation) > 0 &&
          Number(ownerState.elevation) <= 3 && {
            boxShadow: 'none',
            border: '1px solid var(--mui-palette-divider)'
          })
      }),
      rounded: {
        borderRadius: 'var(--mui-shape-customBorderRadius-lg)'
      }
    }
  }
}

export default paper
