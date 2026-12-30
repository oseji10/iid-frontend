export const formatMoney = (value?: number | string | null) =>
  `₦${(Number(value) || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

// ₦1.2bn, ₦45m: for tiles and chart axes
export const formatMoneyShort = (value?: number | string | null) => {
  const n = Number(value) || 0
  const units: [number, string][] = [
    [1e12, 'tn'],
    [1e9, 'bn'],
    [1e6, 'm'],
    [1e3, 'k']
  ]
  const unit = units.find(([size]) => Math.abs(n) >= size)

  return unit ? `₦${(n / unit[0]).toFixed(1).replace(/\.0$/, '')}${unit[1]}` : `₦${n.toLocaleString('en-NG')}`
}

export const formatDate = (value?: string | null) => {
  if (!value) return 'N/A'
  const date = new Date(value)

  return isNaN(date.getTime())
    ? 'N/A'
    : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
