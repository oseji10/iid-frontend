// MUI Imports
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { SystemMode } from '@/@/@core/types'

const shadows = (mode: SystemMode): Theme['shadows'] => {
  const color = `var(--mui-mainColorChannels-${mode}Shadow)`

  // Metis: structure comes from hairline borders. Only surfaces that genuinely float
  // (menus, popovers, modals) get a shadow, always paired with a 1px outline.
  const outline = '0 0 0 1px var(--mui-palette-divider)'
  const flat = `0 1px 2px rgb(${color} / 0.04)`
  const floating = `${outline}, 0 8px 24px rgb(${color} / 0.08), 0 2px 6px rgb(${color} / 0.04)`
  const modal = `${outline}, 0 16px 40px rgb(${color} / 0.12), 0 4px 10px rgb(${color} / 0.05)`

  return [
    'none',
    ...Array(3).fill(flat),
    ...Array(8).fill(floating),
    ...Array(13).fill(modal)
  ] as Theme['shadows']
}

export default shadows
