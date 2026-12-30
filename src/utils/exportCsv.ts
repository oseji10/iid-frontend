type Cell = string | number | null | undefined

const escapeCell = (cell: Cell) => {
  if (typeof cell === 'number') return String(cell)
  let text = String(cell ?? '')

  // Excel runs text starting with these as a formula, so mark it as plain text
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`

  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const downloadCsv = (fileName: string, headers: string[], rows: Cell[][]) => {
  const csv = [headers, ...rows].map(row => row.map(escapeCell).join(',')).join('\r\n')

  // The leading mark makes Excel read ₦ and accents correctly
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
