'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

// MUI Imports
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Skeleton from '@mui/material/Skeleton'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

export type Column<T> = {
  label: string

  // Shown in place of the label, e.g. a select-all checkbox
  header?: ReactNode
  align?: 'left' | 'right'
  nowrap?: boolean
  render: (row: T) => ReactNode
}

type ServerPagination = {
  count: number
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rowsPerPage: number) => void
}

type Props<T> = {
  columns: Column<T>[]
  rows: T[]
  getKey: (row: T) => string | number
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  empty: ReactNode
  toolbar?: ReactNode

  // Skip paging, e.g. while printing
  showAll?: boolean

  // Leave out to page through `rows` in the browser
  pagination?: ServerPagination
}

const DataTable = <T,>({
  columns,
  rows,
  getKey,
  loading,
  error,
  onRetry,
  empty,
  toolbar,
  showAll,
  pagination
}: Props<T>) => {
  // States
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  // Go back to the first page when a search or delete changes the list
  useEffect(() => setPage(0), [rows.length])

  const visible = pagination || showAll ? rows : rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
  const showPagination = !loading && !error && (pagination ? pagination.count > 0 : rows.length > 10)

  return (
    <Paper className='overflow-hidden'>
      {toolbar && <div className='flex flex-wrap items-end gap-3 p-4 border-be print:hidden'>{toolbar}</div>}
      {error ? (
        <div className='p-4'>
          <Alert
            severity='error'
            action={
              onRetry && (
                <Button size='small' color='error' onClick={onRetry}>
                  Try again
                </Button>
              )
            }
          >
            {error}
          </Alert>
        </div>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {columns.map(column => (
                  <TableCell key={column.label} align={column.align} className='whitespace-nowrap'>
                    {column.header ?? column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading &&
                Array.from({ length: 5 }, (_, i) => (
                  <TableRow key={i}>
                    {columns.map(column => (
                      <TableCell key={column.label}>
                        <Skeleton />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {!loading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length}>{empty}</TableCell>
                </TableRow>
              )}
              {!loading &&
                visible.map(row => (
                  <TableRow key={getKey(row)}>
                    {columns.map(column => (
                      <TableCell
                        key={column.label}
                        align={column.align}
                        className={column.nowrap ? 'whitespace-nowrap' : undefined}
                      >
                        {column.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {showPagination && (
        <TablePagination
          className='print:hidden'
          component='div'
          rowsPerPageOptions={[10, 25, 50]}
          count={pagination ? pagination.count : rows.length}
          page={pagination ? pagination.page : page}
          rowsPerPage={pagination ? pagination.rowsPerPage : rowsPerPage}
          onPageChange={(_, next) => (pagination ? pagination.onPageChange(next) : setPage(next))}
          onRowsPerPageChange={e => {
            const next = parseInt(e.target.value, 10)

            if (pagination) pagination.onRowsPerPageChange(next)
            else {
              setRowsPerPage(next)
              setPage(0)
            }
          }}
        />
      )}
    </Paper>
  )
}

export default DataTable
