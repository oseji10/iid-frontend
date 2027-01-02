'use client'

import { useState } from 'react'

import RowAction from '../../components/ui/RowAction'
import { showError } from '../../utils/dialogs'
import api from '../utils/api'

type Props = { id: number; status?: string | null; onDone: () => void }

const FinalBriefStatusButton = ({ id, status, onDone }: Props) => {
  const [busy, setBusy] = useState(false)
  const finalized = status === 'finalized'

  const change = async () => {
    const question = finalized ? 'Return this final brief to draft?' : 'Mark this final brief as finalized?'

    if (!window.confirm(question)) return
    setBusy(true)

    try {
      await api.put(`/final-briefs/${id}/status`, { status: finalized ? 'draft' : 'finalized' })
      onDone()
    } catch (e) {
      const message = (e as { response?: { data?: { message?: string } } }).response?.data?.message

      showError(message || 'The status could not be changed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <RowAction
      label={finalized ? 'Return to draft' : 'Finalize'}
      icon={finalized ? 'ri-arrow-go-back-line' : 'ri-checkbox-circle-line'}
      permission='final-briefs.manage'
      busy={busy}
      onClick={change}
    />
  )
}

export default FinalBriefStatusButton