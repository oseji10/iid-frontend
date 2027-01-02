'use client'

import { useState } from 'react'

import RowAction from '../../components/ui/RowAction'
import { showError } from '../../utils/dialogs'
import api from '../utils/api'

type Props = { id: number; onDone?: () => void }

type Result = { year: string; skipped: boolean }

type ApiError = { response?: { status?: number; data?: { message?: string } } }

const PushToFinalBriefButton = ({ id, onDone }: Props) => {
  const [busy, setBusy] = useState(false)

  const push = async (force = false): Promise<void> => {
    setBusy(true)

    try {
      const { data } = await api.post(`/evaluations/${id}/push-to-final-briefs`, { force })
      const skipped = (data.data as Result[]).filter(r => r.skipped).map(r => r.year)

      window.alert(
        skipped.length
          ? `Not changed because the final brief is finalized: ${skipped.join(', ')}.`
          : 'Pushed to the final brief.'
      )
      onDone?.()
    } catch (e) {
      const { status, data } = (e as ApiError).response ?? {}

      if (status === 409) {
        if (window.confirm(`${data?.message} Push again and overwrite its figures?`)) await push(true)
      } else {
        showError(data?.message || 'The evaluation could not be pushed.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <RowAction
      label='Push to final brief'
      icon='ri-send-plane-line'
      permission='evaluations.manage'
      busy={busy}
      onClick={() => push()}
    />
  )
}

export default PushToFinalBriefButton