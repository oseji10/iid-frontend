// Turns a Laravel error response into one readable message.
// Handles { message, errors: { field: [..] } } and a bare { field: [..] }.
export const apiErrorMessage = (error: any, fallback: string): string => {
  const data = error?.response?.data
  const fields = data?.errors ?? (data && !data.message && typeof data === 'object' ? data : null)

  if (fields) {
    const messages = Object.values(fields).flat().filter(m => typeof m === 'string')

    if (messages.length) return messages.join(' ')
  }

  return data?.message || fallback
}
