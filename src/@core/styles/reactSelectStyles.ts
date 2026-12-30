// Type Imports
import type { StylesConfig } from 'react-select'

// Makes react-select match the MUI inputs in light and dark mode
const reactSelectStyles: StylesConfig<any, false> = {
  control: (provided, state) => ({
    ...provided,
    zIndex: 10,
    minHeight: 37,
    fontSize: '0.875rem',
    cursor: 'pointer',
    borderRadius: 'var(--mui-shape-customBorderRadius-md)',
    backgroundColor: 'var(--mui-palette-background-paper)',
    borderColor: state.isFocused ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-customColors-inputBorder)',
    boxShadow: state.isFocused ? '0 0 0 3px var(--mui-palette-primary-lightOpacity)' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-text-disabled)'
    }
  }),
  valueContainer: provided => ({ ...provided, paddingInline: '0.75rem' }),
  indicatorSeparator: () => ({ display: 'none' }),
  menu: provided => ({
    ...provided,
    zIndex: 100,
    fontSize: '0.875rem',
    borderRadius: 'var(--mui-shape-customBorderRadius-lg)',
    backgroundColor: 'var(--mui-palette-background-paper)',
    boxShadow: 'var(--mui-customShadows-lg)'
  }),
  option: (provided, state) => ({
    ...provided,
    cursor: 'pointer',
    fontWeight: state.isSelected ? 500 : 400,
    color: 'var(--mui-palette-text-primary)',
    backgroundColor:
      state.isFocused || state.isSelected ? 'var(--mui-palette-action-hover)' : 'var(--mui-palette-background-paper)'
  }),
  input: provided => ({ ...provided, color: 'var(--mui-palette-text-primary)' }),
  placeholder: provided => ({ ...provided, color: 'var(--mui-palette-text-disabled)' }),
  singleValue: provided => ({ ...provided, color: 'var(--mui-palette-text-primary)' })
}

export default reactSelectStyles
