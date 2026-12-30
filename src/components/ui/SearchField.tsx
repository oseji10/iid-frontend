'use client'

// MUI Imports
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'

type Props = { value: string; onChange: (value: string) => void; placeholder: string }

const SearchField = ({ value, onChange, placeholder }: Props) => {
  return (
    <TextField
      type='search'
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      inputProps={{ 'aria-label': placeholder }}
      className='is-full sm:is-[340px]'
      InputProps={{
        startAdornment: (
          <InputAdornment position='start'>
            <i className='ri-search-line' />
          </InputAdornment>
        )
      }}
    />
  )
}

export default SearchField
