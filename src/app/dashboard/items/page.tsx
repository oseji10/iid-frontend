'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import Can from '../../../components/auth/Can'
import EmptyState from '../../../components/ui/EmptyState'
import RowAction from '../../../components/ui/RowAction'
import api from '../../utils/api'
import { formatMoney } from '../../../utils/format'
// import ImportDataBankDialog from './ImportDataBankDialog'
import NumberField from '../../components/NumberField'
import ImportDataBankDialog from '../../components/ImportDataBankDialog'
import DataBankRecordDialog from '../../components/DataBankRecordDialog'
import ExtractConversionDialog from '../../components/ExtractConversionDialog'
import ApprovalsDialog from '../../components/ApprovalsDialog'
type Item = {
  itemId: number
  description: string
  year: number
  itemCode: string | null
  value: number
  calculated_value: number
  source: string | null
  type: string | null
  model: string | null
  assetCategory: string | null
}

const blank = {
  queryParameter: '',
  yearUnderReview: '',
  rate: '',
  category: '',
  source: '',
  yearFrom: '',
  yearTo: '',
  minValue: '',
  maxValue: ''
}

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
  const [converting, setConverting] = useState(false)
  const [approving, setApproving] = useState(false)
  const [categories, setCategories] = useState<string[]>([])

  // Only the categories found in the current search results
  const [found, setFound] = useState<string[]>([])

  useEffect(() => {
    // The page still works without the category filter if this fails
    api
      .get('/appraised-data-bank/categories')
      .then(({ data }) => setCategories(data.data))
      .catch(() => setCategories([]))
  }, [])
  const [record, setRecord] = useState<{ id: number; edit: boolean } | null>(null)

  useEffect(() => {
    let stale = false

    setLoading(true)
    setError(null)
    api
      .post('/appraised-data-bank/search', {
        queryParameter: search.queryParameter,
        rate: search.rate || 0,
        category: search.category,
        source: search.source,
        yearFrom: search.yearFrom,
        yearTo: search.yearTo,
        minValue: search.minValue,
        maxValue: search.maxValue,

        // Leaving the year out makes the server use the current one
        ...(search.yearUnderReview && { yearUnderReview: search.yearUnderReview }),
        page: page + 1,
        limit: rowsPerPage
      })
      .then(({ data }) => {
        if (stale) return
        setItems(data.data)
        setFound(data.categories ?? [])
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
    // A different item search starts with all its categories
    const next = form.queryParameter === search.queryParameter ? form : { ...form, category: '' }

    setPage(0)
    setForm(next)
    setSearch(next)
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
          <form onSubmit={handleSubmit} className='flex flex-col gap-4 is-full'>
            <div className='flex flex-wrap items-end gap-3'>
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
              <Can permission='items.manage'>
                <Button type='button' variant='outlined' onClick={() => setImporting(true)}>
                  Import
                </Button>
              </Can>
              <Can permission='items.manage'>
                <Button type='button' variant='outlined' onClick={() => setConverting(true)}>
                  From extracts
                </Button>
              </Can>
              <Can permission='items.approve'>
                <Button type='button' variant='outlined' onClick={() => setApproving(true)}>
                  Approvals
                </Button>
              </Can>
            </div>
            <div className='flex flex-wrap items-end gap-3'>
              <TextField
                select
                label='Category'
                className='is-[220px]'
                value={form.category}
                disabled={found.length === 0}
                helperText={!loading && found.length === 0 ? 'No categories in these results' : undefined}
                onChange={e => {
                  // Applies straight away, since it narrows the results already shown
                  const next = { ...search, category: e.target.value }

                  setForm(next)
                  setSearch(next)
                  setPage(0)
                }}
              >
                <MenuItem value=''>All categories</MenuItem>
                {found.map(c => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
              <TextField label='Source' className='is-[180px]' {...field('source')} />
              <TextField label='Item year from' type='number' className='is-[140px]' {...field('yearFrom')} />
              <TextField label='Item year to' type='number' className='is-[140px]' {...field('yearTo')} />
              <NumberField
                label='Min value'
                className='is-[150px]'
                value={form.minValue}
                onValueChange={v => setForm(prev => ({ ...prev, minValue: v }))}
              />
              <NumberField
                label='Max value'
                className='is-[150px]'
                value={form.maxValue}
                onValueChange={v => setForm(prev => ({ ...prev, maxValue: v }))}
              />
              <Button type='submit' variant='outlined'>
                Apply filters
              </Button>
              <Button
                type='button'
                onClick={() => {
                  setForm(blank)
                  setSearch(blank)
                  setPage(0)
                }}
              >
                Clear
              </Button>
            </div>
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
          { label: 'Category', render: i => i.assetCategory || 'N/A' },
          { label: 'Year', render: i => i.year || 'N/A' },
          { label: 'STC code', nowrap: true, render: i => i.itemCode || 'N/A' },
          { label: 'Value', align: 'right', nowrap: true, render: i => formatMoney(i.value) },
          { label: 'Adjusted value', align: 'right', nowrap: true, render: i => formatMoney(i.calculated_value) },
          { label: 'Spec 1', render: i => i.type || 'N/A' },
          { label: 'Spec 2', render: i => i.model || 'N/A' },
          { label: 'Source', render: i => i.source || 'N/A' },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: i => (
              <>
                <RowAction label='View' icon='ri-eye-line' onClick={() => setRecord({ id: i.itemId, edit: false })} />
                {/* Editing is switched off for now
                <RowAction
                  label='Edit'
                  permission='items.manage'
                  icon='ri-pencil-line'
                  onClick={() => setRecord({ id: i.itemId, edit: true })}
                />
                */}
              </>
            )
          }
        ]}
      />
      <DataBankRecordDialog
        itemId={record?.id ?? null}
        startEditing={record?.edit ?? false}
        onClose={() => setRecord(null)}
        onSaved={() => setAttempt(a => a + 1)}
      />
      <ExtractConversionDialog
        open={converting}
        categories={categories}
        onClose={() => setConverting(false)}
        onReview={() => {
          setConverting(false)
          setApproving(true)
        }}
      />
      <ApprovalsDialog open={approving} onClose={() => setApproving(false)} onApproved={() => setAttempt(a => a + 1)} />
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