'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import DataTable from '../../../components/ui/DataTable'
import EmptyState from '../../../components/ui/EmptyState'
import RowAction from '../../../components/ui/RowAction'
import StatusChip from '../../../components/ui/StatusChip'
import { getCurrentUser } from '../../utils/auth'
import { apiErrorMessage } from '../../../utils/apiError'
import { formatDate } from '../../../utils/format'
import { confirmDelete, showError } from '../../../utils/dialogs'
import { createUser, deleteUser, getUsers, updateUser } from '../../../../services/Users'
import type { AppUser } from '../../../../services/Users'

const blank = { name: '', email: '', role: 'user', password: '' }

const UsersPage = () => {
  const [users, setUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [me, setMe] = useState<ReturnType<typeof getCurrentUser>>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AppUser | null>(null)
  const [form, setForm] = useState(blank)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setError(null)
    try {
      setUsers(await getUsers())
    } catch {
      setError('Users could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const user = getCurrentUser()

    setMe(user)
    if (user?.role === 'admin') load()
    else setLoading(false)
  }, [])

  const openForm = (user: AppUser | null) => {
    setEditing(user)
    setForm(user ? { ...blank, name: user.name, email: user.email, role: user.role } : blank)
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    const { password, ...details } = form

    try {
      if (editing) await updateUser(editing.id, details)
      else await createUser({ ...details, password })
      setFormOpen(false)
      load()
    } catch (err) {
      setFormError(apiErrorMessage(err, 'The user could not be saved.'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (user: AppUser) => {
    if (!(await confirmDelete(user.name))) return
    try {
      await deleteUser(user.id)
      load()
    } catch {
      showError('The user could not be deleted.')
    }
  }

  const field = (name: keyof typeof blank) => ({
    fullWidth: true,
    required: true,
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm(prev => ({ ...prev, [name]: e.target.value }))
  })

  const crumbs = [{ label: 'Dashboard', href: '/dashboard' }, { label: 'Users' }]

  if (!loading && me?.role !== 'admin') {
    return (
      <>
        <PageHeader title='Users' breadcrumbs={crumbs} />
        <Card>
          <EmptyState
            icon='ri-lock-line'
            title='Administrators only'
            description='Ask an administrator if you need an account added or changed.'
          />
        </Card>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title='Users'
        subtitle='People who can sign in, and what they can do.'
        breadcrumbs={crumbs}
        actions={
          <Button variant='contained' startIcon={<i className='ri-user-add-line' />} onClick={() => openForm(null)}>
            Add user
          </Button>
        }
      />
      <DataTable
        rows={users}
        getKey={u => u.id}
        loading={loading}
        error={error}
        onRetry={load}
        empty={<EmptyState title='No users yet' />}
        columns={[
          {
            label: 'Name',
            render: u => (
              <span className='font-medium'>
                {u.name}
                {u.id === me?.id && <span className='text-textSecondary font-normal'> (you)</span>}
              </span>
            )
          },
          { label: 'Email', render: u => u.email },
          { label: 'Role', render: u => <StatusChip status={u.role === 'admin' ? 'Admin' : 'Staff'} /> },
          { label: 'Added', nowrap: true, render: u => formatDate(u.created_at) },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: u => (
              <>
                <RowAction label='Edit' icon='ri-pencil-line' onClick={() => openForm(u)} />

                {/* Deleting yourself would lock you out */}
                {u.id !== me?.id && (
                  <RowAction label='Delete' icon='ri-delete-bin-line' danger onClick={() => remove(u)} />
                )}
              </>
            )
          }
        ]}
      />
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth='xs'>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editing ? 'Edit user' : 'Add user'}</DialogTitle>
          <DialogContent className='flex flex-col gap-4'>
            {formError && <Alert severity='error'>{formError}</Alert>}
            <TextField autoFocus label='Full name' {...field('name')} />
            <TextField type='email' label='Email' {...field('email')} />
            <TextField select label='Role' {...field('role')}>
              <MenuItem value='user'>Staff</MenuItem>
              <MenuItem value='admin'>Admin</MenuItem>
            </TextField>
            {!editing && (
              <TextField
                type='password'
                autoComplete='new-password'
                label='Password'
                helperText='At least 8 characters'
                inputProps={{ minLength: 8 }}
                {...field('password')}
              />
            )}
          </DialogContent>
          <DialogActions>
            <Button color='secondary' onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type='submit' variant='contained' disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Add user'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

export default UsersPage
