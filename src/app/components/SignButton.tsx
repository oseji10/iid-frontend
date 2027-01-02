'use client'

import { useState } from 'react'

import RowAction from '../../components/ui/RowAction'
import { showError } from '../../utils/dialogs'
import api from '../utils/api'

type Props = { document: 'evaluations' | 'final-briefs'; id: number }

const SignButton = ({ document, id }: Props) => {
  const [busy, setBusy] = useState(false)

  const sign = async () => {
    if (!window.confirm('Put your signature on this document?')) return
    setBusy(true)

    try {
      await api.post(`/${document}/${id}/sign`)
      window.alert('Signed. Your signature will appear on the PDF.')
    } catch (e) {
      const message = (e as { response?: { data?: { message?: string } } }).response?.data?.message

      showError(message || 'The document could not be signed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <RowAction label='Sign' icon='ri-quill-pen-line' permission={`${document}.manage`} busy={busy} onClick={sign} />
  )
}

export default SignButton