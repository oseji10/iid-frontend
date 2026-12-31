'use client'

import { useState } from 'react'

import RowAction from '../../components/ui/RowAction'
import { showError } from '../../utils/dialogs'
import api from '../utils/api'

type Props = { id: number; companyName?: string }

const DownloadEvaluationButton = ({ id, companyName }: Props) => {
  const [busy, setBusy] = useState(false)

  const download = async () => {
    setBusy(true)

    try {
      const { data } = await api.get(`/evaluations/${id}/pdf`, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
      const link = document.createElement('a')

      link.href = url
      link.download = `evaluation-${companyName ?? 'company'}.pdf`.replace(/\s+/g, '_')
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch {
      showError('The PDF could not be downloaded. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <RowAction label='Download PDF' icon='ri-file-pdf-2-line' busy={busy} onClick={download} />
}

export default DownloadEvaluationButton