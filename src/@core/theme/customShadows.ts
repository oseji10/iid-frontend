// MUI Imports
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { SystemMode } from '@/@/@core/types'

const customShadows = (mode: SystemMode): Theme['customShadows'] => {
  const color = `var(--mui-mainColorChannels-${mode}Shadow)`
  const outline = '0 0 0 1px var(--mui-palette-divider)'

  return {
    xs: `0 1px 2px rgb(${color} / 0.04)`,
    sm: `0 1px 3px rgb(${color} / 0.06), 0 1px 2px rgb(${color} / 0.04)`,
    md: `0 4px 8px rgb(${color} / 0.12)`,
    lg: `${outline}, 0 8px 24px rgb(${color} / 0.08), 0 2px 6px rgb(${color} / 0.04)`,
    xl: `${outline}, 0 16px 40px rgb(${color} / 0.12), 0 4px 10px rgb(${color} / 0.05)`
  }
}

export default customShadows
