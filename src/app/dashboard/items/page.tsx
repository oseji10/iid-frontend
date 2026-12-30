'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import api from '../../utils/api'
import { formatMoney } from '../../../utils/format'
import ImportDataBankDialog from '../../components/ImportDataBankDialog'

type Item = {
  itemId: number
  description: string
  year: number
  itemCode: string | null
  value: number
  calculated_value: number
  source: string | null
}

const blank = { queryParameter: '', yearUnderReview: '', rate: '' }

const DataBankPage = () => {
  // `form` is what is being typed; `search` is what was last searched for
  const [form, setForm] = useState(blank)
  const [search, setSearch] = useState(blank)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const [items, setItems] = useState<Item[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    let stale = false

    setLoading(true)
    setError(null)
    api
      .post('/appraised-data-bank/search', {
        queryParameter: search.queryParameter,
        rate: search.rate || 0,

        // Leaving the year out makes the server use the current one
        ...(search.yearUnderReview && { yearUnderReview: search.yearUnderReview }),
        page: page + 1,
        limit: rowsPerPage
      })
      .then(({ data }) => {
        if (stale) return
        setItems(data.data)
        setTotal(data.total)
      })
      .catch(() => !stale && setError('The data bank could not be searched.'))
      .finally(() => !stale && setLoading(false))

    // Ignore a slow answer to an older search
    return () => {
      stale = true
    }
  }, [search, page, rowsPerPage, attempt])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setPage(0)
    setSearch(form)
  }

  const field = (name: keyof typeof blank) => ({
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm(prev => ({ ...prev, [name]: e.target.value }))
  })

  return (
    <>
      <PageHeader
        title='Central data bank'
        subtitle='Look up appraised items and adjust their value to the year under review.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Central data bank' }]}
      />
      <DataTable
        rows={items}
        getKey={i => i.itemId}
        loading={loading}
        error={error}
        onRetry={() => setAttempt(a => a + 1)}
        toolbar={
          <form onSubmit={handleSubmit} className='flex flex-wrap items-end gap-3 is-full'>
            <TextField
              label='Item'
              placeholder='Description, brand, STC code or value'
              className='flex-auto min-is-[220px]'
              {...field('queryParameter')}
            />
            <TextField
              label='Year under review'
              type='number'
              placeholder={String(new Date().getFullYear())}
              className='is-[150px]'
              {...field('yearUnderReview')}
            />
            <TextField
              label='Rate (%)'
              type='number'
              placeholder='0'
              inputProps={{ step: 'any' }}
              className='is-[110px]'
              {...field('rate')}
            />
            <Button type='submit' variant='contained'>
              Search
            </Button>
            <Button type='button' variant='outlined' onClick={() => setImporting(true)}>
              Import
            </Button>
          </form>
        }
        empty={
          <EmptyState icon='ri-database-2-line' title='No items found' description='Try fewer or different words.' />
        }
        pagination={{
          count: total,
          page,
          rowsPerPage,
          onPageChange: setPage,
          onRowsPerPageChange: next => {
            setPage(0)
            setRowsPerPage(next)
          }
        }}
        columns={[
          { label: 'Description', render: i => <span className='font-medium'>{i.description}</span> },
          { label: 'Year', render: i => i.year || 'N/A' },
          { label: 'STC code', nowrap: true, render: i => i.itemCode || 'N/A' },
          { label: 'Value', align: 'right', nowrap: true, render: i => formatMoney(i.value) },
          { label: 'Adjusted value', align: 'right', nowrap: true, render: i => formatMoney(i.calculated_value) },
          { label: 'Source', render: i => i.source || 'N/A' }
        ]}
      />
      <ImportDataBankDialog
        open={importing}
        onClose={() => setImporting(false)}
        onImported={() => {
          setPage(0)
          setAttempt(a => a + 1)
        }}
      />
    </>
  )
}

export default DataBankPage