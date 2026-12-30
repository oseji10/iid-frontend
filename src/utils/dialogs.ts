import Swal from 'sweetalert2'

const base = {
  background: 'var(--mui-palette-background-paper)',
  color: 'var(--mui-palette-text-primary)',
  confirmButtonColor: '#2563eb'
}

export const confirmDelete = async (what: string) => {
  const result = await Swal.fire({
    ...base,
    icon: 'warning',
    title: `Delete ${what}?`,
    text: 'This cannot be undone.',
    showCancelButton: true,
    confirmButtonText: 'Delete',
    confirmButtonColor: '#dc2626',
    reverseButtons: true
  })

  return result.isConfirmed
}

export const showError = (text: string) => Swal.fire({ ...base, icon: 'error', title: 'Something went wrong', text })

export const showDone = (title: string) =>
  Swal.fire({ ...base, icon: 'success', title, timer: 1800, showConfirmButton: false })

// A small notice that does not take over the page, so it is safe while a form is still closing
export const showNotice = (title: string) =>
  Swal.fire({ ...base, toast: true, position: 'bottom-end', icon: 'success', title, timer: 2500, showConfirmButton: false })
