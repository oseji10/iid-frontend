'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import TextField from '@mui/material/TextField'
import type { TextFieldProps } from '@mui/material/TextField'

type Props = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
  value: string | number
  onValueChange: (value: string) => void // digits only, no commas
}

// Digits and one decimal point, with at most two decimal places
const clean = (text: string) => {
  const [whole, ...rest] = text.replace(/[^\d.]/g, '').split('.')
  const trimmed = whole.replace(/^0+(?=\d)/, '')

  return rest.length ? `${trimmed}.${rest.join('').slice(0, 2)}` : trimmed
}

const withCommas = (raw: string) => {
  const [whole, decimals] = raw.split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return decimals === undefined ? grouped : `${grouped}.${decimals}`
}

const NumberField = ({ value, onValueChange, ...props }: Props) => {
  const [typed, setTyped] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)

  // Keep what was typed (such as a trailing ".") while it still means the same number
  const same =
    typed === ''
      ? value === '' || Number(value) === 0
      : value !== '' && Number(typed) === Number(value)

  const raw = same ? typed : value === '' ? '' : clean(String(Math.round(Number(clean(String(value))) * 100) / 100))
  const shown = withCommas(raw)

  // Commas shift the text, so put the cursor back after the same digit
  useLayoutEffect(() => {
    if (caret.current === null || !input.current) return

    let position = 0

    for (let seen = 0; position < shown.length && seen < caret.current; position++) {
      if (shown[position] !== ',') seen++
    }

    input.current.setSelectionRange(position, position)
    caret.current = null
  })

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    const { value: text, selectionStart } = e.target
    const next = clean(text)

    caret.current = text.slice(0, selectionStart ?? text.length).replace(/,/g, '').length
    setTyped(next)
    onValueChange(next)
  }

  return (
    <TextField
      {...props}
      inputRef={input}
      value={shown}
      onChange={change}
      inputProps={{ inputMode: 'decimal', ...props.inputProps }}
    />
  )
}

export default NumberField