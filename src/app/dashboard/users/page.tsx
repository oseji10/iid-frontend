'use client'

import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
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
import SearchField from '../../../components/ui/SearchField'
import Can from '../../../components/auth/Can'
import { getCurrentUser } from '../../utils/auth'
import { apiErrorMessage } from '../../../utils/apiError'
import { formatDate } from '../../../utils/format'
import { confirmDelete, showNotice, showError } from '../../../utils/dialogs'
import { assignRole, createUser, deleteUser, getUsers, updateUser } from '../../../../services/Users'
import { getRoles } from '../../../../services/Roles'
import type { AppUser } from '../../../../services/Users'
import type { PermissionGroup, Role } from '../../../../services/Roles'

const blank = { name: '', email: '', role: '', password: '' }

// What a role allows, one line for each area it opens
const RoleSummary = ({ role, groups }: { role?: Role; groups: PermissionGroup[] }) => {
  if (!role) return null

  const open = groups
    .map(g => ({
      group: g.group,
      labels: g.permissions.filter(p => role.permissions.includes(p.key)).map(p => p.label)
    }))
    .filter(g => g.labels.length)

  return (
    <div className='rounded-lg border bg-track p-4 text-sm'>
      <p className='m-0 mbe-2 font-semibold text-textPrimary'>What {role.name} can do</p>
      {open.length ? (
        <dl className='m-0 grid gap-1.5'>
          {open.map(g => (
            <div key={g.group}>
              <dt className='inline text-textPrimary'>{g.group}: </dt>
              <dd className='inline m-0 text-textSecondary'>{g.labels.join(', ')}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className='m-0 text-textSecondary'>See the company list only.</p>
      )}
    </div>
  )
}

const UsersPage = () => {
  const router = useRouter()
  const [users, setUsers] = useState<AppUser[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [groups, setGroups] = useState<PermissionGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [myId, setMyId] = useState<number>()

  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const [selected, setSelected] = useState<number[]>([])
  const [bulkRole, setBulkRole] = useState('')
  const [assigning, setAssigning] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AppUser | null>(null)
  const [form, setForm] = useState(blank)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setError(null)
    try {
      const [people, access] = await Promise.all([getUsers(), getRoles()])

      setUsers(people)
      setRoles(access.roles)
      setGroups(access.permission_groups)
    } catch {
      setError('Users could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  const openForm = (user: AppUser | null) => {
    setEditing(user)
    setForm(user ? { ...blank, name: user.name, email: user.email, role: user.role } : blank)
    setFormError(null)
    setFormOpen(true)
  }

  useEffect(() => {
    setMyId(getCurrentUser()?.id)
    load()

    // Links to /dashboard/users?new=1 open the Add user form straight away.
    // Links from the Roles page name a role to show.
    const params = new URLSearchParams(window.location.search)

    if (params.get('role')) setRoleFilter(params.get('role')!)
    if (params.get('new')) openForm(null)
    if (params.size) router.replace('/dashboard/users')
  }, [router])

  const roleOf = (slug: string) => roles.find(r => r.slug === slug)

  // Your own role, the super admin, and accounts with more access than yours are out of reach
  const canAssign = (user: AppUser) =>
    user.id !== myId && !user.is_super_admin && (roleOf(user.role)?.assignable ?? true)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()

    return users.filter(
      u => (roleFilter === 'all' || u.role === roleFilter) && `${u.name} ${u.email}`.toLowerCase().includes(q)
    )
  }, [users, query, roleFilter])

  // Never act on someone the filter has hidden
  useEffect(() => setSelected([]), [query, roleFilter])

  const selectable = visible.filter(canAssign)

  const assign = async (ids: number[], slug: string, done: string) => {
    setAssigning(true)
    try {
      await assignRole(ids, slug)
      setSelected([])
      setBulkRole('')
      await load()
      showNotice(done)
    } catch (err) {
      showError(apiErrorMessage(err, 'The role could not be assigned.'))
    } finally {
      setAssigning(false)
    }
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
      showNotice(editing ? 'Changes saved' : `${details.name} can now sign in`)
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
      setSelected(ids => ids.filter(id => id !== user.id))
      load()
    } catch (err) {
      showError(apiErrorMessage(err, 'The user could not be deleted.'))
    }
  }

  const field = (name: keyof typeof blank) => ({
    fullWidth: true,
    required: true,
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm(prev => ({ ...prev, [name]: e.target.value }))
  })

  // Roles you may give, plus the one already held so it can be shown
  const roleOptions = (current?: string) =>
    roles
      .filter(r => r.assignable || r.slug === current)
      .map(r => (
        <MenuItem key={r.slug} value={r.slug} disabled={!r.assignable}>
          {r.name}
        </MenuItem>
      ))

  return (
    <>
      <PageHeader
        title='Users'
        subtitle='Add people, and give each one the role that fits their work.'
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Users' }]}
        actions={
          <>
            <Can permission='admin'>
              <Button component={Link} href='/dashboard/roles' variant='outlined' color='secondary'>
                Roles and permissions
              </Button>
            </Can>
            <Button variant='contained' startIcon={<i className='ri-user-add-line' />} onClick={() => openForm(null)}>
              Add user
            </Button>
          </>
        }
      />
      <DataTable
        rows={visible}
        getKey={u => u.id}
        loading={loading}
        error={error}
        onRetry={load}
        toolbar={
          selected.length ? (
            <>
              <span className='self-center text-sm font-semibold text-textPrimary'>
                {selected.length} {selected.length === 1 ? 'person' : 'people'} selected
              </span>
              <TextField
                select
                value={bulkRole}
                onChange={e => setBulkRole(e.target.value)}
                className='is-full sm:is-[210px]'
                SelectProps={{ displayEmpty: true }}
                inputProps={{ 'aria-label': 'Role to assign' }}
              >
                <MenuItem value='' disabled>
                  Choose a role
                </MenuItem>
                {roleOptions()}
              </TextField>
              <Button
                variant='contained'
                disabled={!bulkRole || assigning}
                onClick={() => assign(selected, bulkRole, `${roleOf(bulkRole)?.name} assigned`)}
              >
                {assigning ? 'Assigning...' : 'Assign role'}
              </Button>
              <Button color='secondary' onClick={() => setSelected([])}>
                Clear
              </Button>
            </>
          ) : (
            <>
              <SearchField value={query} onChange={setQuery} placeholder='Search name or email' />
              <TextField
                select
                value={roleFilter === 'all' || roleOf(roleFilter) ? roleFilter : 'all'}
                onChange={e => setRoleFilter(e.target.value)}
                className='is-full sm:is-[210px]'
                inputProps={{ 'aria-label': 'Filter by role' }}
              >
                <MenuItem value='all'>All roles</MenuItem>
                {roles.map(r => (
                  <MenuItem key={r.slug} value={r.slug}>
                    {r.name} ({r.users_count})
                  </MenuItem>
                ))}
              </TextField>
            </>
          )
        }
        empty={
          users.length ? (
            <EmptyState icon='ri-search-line' title='No matching users' description='Try a different search or role.' />
          ) : (
            <EmptyState title='No users yet' />
          )
        }
        columns={[
          {
            label: 'Select',
            header: (
              <Checkbox
                size='small'
                inputProps={{ 'aria-label': 'Select everyone shown' }}
                disabled={!selectable.length}
                checked={selectable.length > 0 && selected.length === selectable.length}
                indeterminate={selected.length > 0 && selected.length < selectable.length}
                onChange={e => setSelected(e.target.checked ? selectable.map(u => u.id) : [])}
              />
            ),
            render: u => (
              <Checkbox
                size='small'
                inputProps={{ 'aria-label': `Select ${u.name}` }}
                disabled={!canAssign(u)}
                checked={selected.includes(u.id)}
                onChange={e => setSelected(ids => (e.target.checked ? [...ids, u.id] : ids.filter(id => id !== u.id)))}
              />
            )
          },
          {
            label: 'Name',
            render: u => (
              <span className='font-medium'>
                {u.name}
                {u.id === myId && <span className='text-textSecondary font-normal'> (you)</span>}
              </span>
            )
          },
          { label: 'Email', render: u => u.email },
          {
            label: 'Role',
            render: u =>
              canAssign(u) ? (
                <TextField
                  select
                  size='small'
                  value={roleOf(u.role) ? u.role : ''}
                  disabled={assigning}
                  onChange={e => assign([u.id], e.target.value, `${u.name} is now ${roleOf(e.target.value)?.name}`)}
                  className='is-[190px]'
                  inputProps={{ 'aria-label': `Role for ${u.name}` }}
                >
                  {roleOptions(u.role)}
                </TextField>
              ) : (
                (u.is_super_admin ? 'Super admin' : (roleOf(u.role)?.name ?? u.role))
              )
          },
          { label: 'Added', nowrap: true, render: u => formatDate(u.created_at) },
          {
            label: 'Actions',
            align: 'right',
            nowrap: true,
            render: u => (
              <>
                {(canAssign(u) || u.id === myId) && (
                  <RowAction label='Edit' icon='ri-pencil-line' onClick={() => openForm(u)} />
                )}
                {canAssign(u) && (
                  <RowAction label='Delete' icon='ri-delete-bin-line' danger onClick={() => remove(u)} />
                )}
              </>
            )
          }
        ]}
      />
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth='sm'>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{editing ? 'Edit user' : 'Add user'}</DialogTitle>
          <DialogContent className='flex flex-col gap-4'>
            {formError && <Alert severity='error'>{formError}</Alert>}
            <TextField autoFocus label='Full name' {...field('name')} />
            <TextField
              type='email'
              label='Email'
              disabled={!!editing?.is_super_admin}
              helperText={editing?.is_super_admin ? "Set in the backend's .env file." : undefined}
              {...field('email')}
            />
            {!editing && (
              <TextField
                type='password'
                autoComplete='new-password'
                label='Password'
                helperText='At least 8 characters. Share it with them privately.'
                inputProps={{ minLength: 8 }}
                {...field('password')}
              />
            )}
            <TextField
              select
              label='Role'
              disabled={!!editing && editing.id === myId}
              helperText={editing && editing.id === myId ? 'You cannot change your own role.' : undefined}
              {...field('role')}
              value={roleOf(form.role) ? form.role : ''}
            >
              {roleOptions(editing?.role)}
            </TextField>
            <RoleSummary role={roleOf(form.role)} groups={groups} />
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
