// MUI Imports
import type { Theme } from '@mui/material/styles'

const input: Theme['components'] = {
  MuiFormControl: {
    styleOverrides: {
      root: {
        '&:has(.MuiRadio-root) .MuiFormHelperText-root, &:has(.MuiCheckbox-root) .MuiFormHelperText-root, &:has(.MuiSwitch-root) .MuiFormHelperText-root':
          {
            marginInline: 0
          }
      }
    }
  },
  MuiInputBase: {
    styleOverrides: {
      root: {
        lineHeight: 1.6,
        '&.MuiInput-underline': {
          '&:before': {
            borderColor: 'var(--mui-palette-customColors-inputBorder)'
          },
          '&:not(.Mui-disabled, .Mui-error):hover:before': {
            borderColor: 'var(--mui-palette-action-active)'
          }
        },
        '&.Mui-disabled .MuiInputAdornment-root, &.Mui-disabled .MuiInputAdornment-root > *': {
          color: 'var(--mui-palette-action-disabled)'
        }
      }
    }
  },
  MuiFilledInput: {
    styleOverrides: {
      root: {
        '&:before': {
          borderBottom: '1px solid var(--mui-palette-text-secondary)'
        },
        '&.Mui-disabled:before': {
          borderBottomStyle: 'solid'
        }
      }
    }
  },
  MuiInputLabel: {
    // Metis form labels sit above the field instead of floating inside it
    defaultProps: {
      shrink: true
    },
    styleOverrides: {
      root: ({ ownerState }) => ({
        ...(ownerState.variant !== 'filled' && {
          position: 'static',
          transform: 'none',
          maxWidth: '100%',
          marginBlockEnd: '0.375rem',
          fontSize: '0.8125rem',
          fontWeight: 500,
          lineHeight: 1.5,
          whiteSpace: 'normal',
          pointerEvents: 'auto',
          color: 'var(--mui-palette-text-secondary)',
          '&.Mui-focused': {
            color: 'var(--mui-palette-text-secondary)'
          },
          '&.Mui-error': {
            color: 'var(--metis-error-emphasis)'
          },
          '& + .MuiInput-root': {
            marginBlockStart: 0
          }
        }),
        ...(ownerState.variant === 'filled' && {
          transform: 'translate(12px, 7px) scale(0.867)'
        })
      }),
      asterisk: {
        color: 'var(--mui-palette-error-main)'
      }
    }
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        borderRadius: 'var(--mui-shape-customBorderRadius-md)',
        backgroundColor: 'var(--mui-palette-background-paper)',
        transition: 'box-shadow .15s ease-in-out',
        '&:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled):hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--mui-palette-text-disabled)'
        },
        '&.Mui-focused': {
          boxShadow: '0 0 0 3px var(--mui-palette-primary-lightOpacity)'
        },
        '&.Mui-focused.Mui-error': {
          boxShadow: '0 0 0 3px var(--mui-palette-error-lightOpacity)'
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderWidth: 1
        },
        '&.Mui-disabled': {
          backgroundColor: 'var(--mui-palette-action-hover)'
        },
        '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--mui-palette-divider)'
        }
      },
      input: ({ ownerState }) => ({
        fontSize: '0.875rem',
        height: '1.5em',
        '&:not(.MuiInputBase-inputMultiline)': {
          paddingBlock: ownerState?.size === 'small' ? '0.3125rem' : '0.5rem'
        },
        '&:not(.MuiInputBase-inputAdornedStart):not(.MuiInputBase-inputMultiline)': {
          paddingInlineStart: '0.75rem'
        },
        '& ~ .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--mui-palette-customColors-inputBorder)'
        }
      }),
      multiline: {
        padding: '0.5rem 0.75rem'
      },

      // The label no longer cuts into the border, so there is no notch
      notchedOutline: {
        top: 0,
        '& legend': {
          display: 'none'
        }
      }
    }
  },
  MuiInputAdornment: {
    styleOverrides: {
      root: {
        color: 'var(--mui-palette-text-secondary)',
        '& i, & svg': {
          fontSize: '1.125rem'
        },
        '& *': {
          color: 'inherit !important'
        }
      }
    }
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        lineHeight: 1.4,
        letterSpacing: 'unset',
        fontSize: '0.75rem',
        marginInline: 0
      }
    }
  }
}

export default input
