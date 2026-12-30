'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import Link from 'next/link'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Skeleton from '@mui/material/Skeleton'
import TextField from '@mui/material/TextField'

import PageHeader from '../../../components/ui/PageHeader'
import EmptyState from '../../../components/ui/EmptyState'
import { apiErrorMessage } from '../../../utils/apiError'
import { confirmDelete, showNotice, showError } from '../../../utils/dialogs'
import { createRole, deleteRole, getRoles, updateRole } from '../../../../services/Roles'
import type { PermissionGroup, Role, RolePayload } from '../../../../services/Roles'

const blank: RolePayload = { name: '', description: '', permissions: [] }

const toForm = (role: Role): RolePayload => ({
  name: role.name,
  description: role.description ?? '',
  permissions: role.permissions
})

const same = (a: RolePayload, b: RolePayload) =>
  a.name === b.name &&
  a.description === b.description &&
  [...a.permissions].sort().join() === [...b.permissions].sort().join()

const RolesPage = () => {
  const [roles, setRoles] = useState<Role[]>([])
  const [groups, setGroups] = useState<PermissionGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // The role being edited; null while a new one is being written
  const [current, setCurrent] = useState<Role | null>(null)
  const [form, setForm] = useState<RolePayload>(blank)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const show = (role: Role | null) => {
    setCurrent(role)
    setForm(role ? toForm(role) : blank)
    setFormError(null)
  }

  const load = async (selectId?: number) => {
    setError(null)
    try {
      const data = await getRoles()

      setRoles(data.roles)
      setGroups(data.permission_groups)

      // Open the first role that can be edited
      show(data.roles.find(r => r.id === selectId) ?? data.roles.find(r => r.slug !== 'admin') ?? null)
    } catch {
      setError('Roles could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const isAdminRole = current?.slug === 'admin'
  const changed = !same(form, current ? toForm(current) : blank)

  const open = (role: Role | null) => {
    if (changed && !window.confirm('Leave without saving your changes to this role?')) return
    show(role)
  }

  const toggle = (group: PermissionGroup, key: string, on: boolean) => {
    const view = group.permissions.find(p => p.key.endsWith('.view'))?.key

    setForm(prev => {
      const next = new Set(prev.permissions)

      if (on) {
        // Editing or deleting is no use without seeing the records
        next.add(key)
        if (view) next.add(view)
      } else if (key === view) group.permissions.forEach(p => next.delete(p.key))
      else next.delete(key)

      return { ...prev, permissions: Array.from(next) }
    })
  }

  const toggleGroup = (group: PermissionGroup, on: boolean) =>
    setForm(prev => {
      const next = new Set(prev.permissions)

      group.permissions.forEach(p => (on ? next.add(p.key) : next.delete(p.key)))

      return { ...prev, permissions: Array.from(next) }
    })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const saved = current ? await updateRole(current.id, form) : await createRole(form)

      await load(saved.id)
      showNotice(current ? 'Role saved' : 'Role created')
    } catch (err) {
      setFormError(apiErrorMessage(err, 'The role could not be saved.'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (role: Role) => {
    if (!(await confirmDelete(`the ${role.name} role`))) return
    try {
      await deleteRole(role.id)
      load()
    } catch (err) {
      showError(apiErrorMessage(err, 'The role could not be deleted.'))
    }
  }

  const total = groups.reduce((sum, g) => sum + g.permissions.length, 0)

  return (
    <>
      <PageHeader
        title='Roles and permissions'
        subtitle='Decide what each role can see and change. A change applies to everyone with the role at once.'
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Users', href: '/dashboard/users' },
          { label: 'Roles and permissions' }
        ]}
        actions={
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            disabled={loading || !!error}
            onClick={() => open(null)}
          >
            New role
          </Button>
        }
      />
      {error ? (
        <Card>
          <EmptyState
            icon='ri-key-2-line'
            title={error}
            action={
              <Button variant='contained' onClick={() => load()}>
                Try again
              </Button>
            }
          />
        </Card>
      ) : loading ? (
        <div className='grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4'>
          <Skeleton variant='rounded' height={220} />
          <Skeleton variant='rounded' height={480} />
        </div>
      ) : (
        <div className='grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] items-start gap-4'>
          <Card component='nav' aria-label='Roles' className='p-2 flex flex-col gap-1'>
            {roles.map(role => (
              <button
                key={role.id}
                type='button'
                aria-current={role.id === current?.id ? 'true' : undefined}
                onClick={() => role.id !== current?.id && open(role)}
                style={{ font: 'inherit' }}
                className={`flex flex-col items-start gap-0.5 is-full p-3 rounded-md border-0 text-start cursor-pointer ${
                  role.id === current?.id ? 'bg-primaryLighter' : 'bg-transparent hover:bg-actionHover'
                }`}
              >
                <span className='text-sm font-semibold text-textPrimary'>{role.name}</span>
                <span className='text-xs text-textSecondary'>
                  {role.users_count} {role.users_count === 1 ? 'person' : 'people'},{' '}
                  {role.slug === 'admin' ? 'full access' : `${role.permissions.length} of ${total} permissions`}
                </span>
              </button>
            ))}
            {!current && (
              <span className='p-3 rounded-md bg-primaryLighter text-sm font-semibold text-textPrimary'>
                {form.name || 'New role'}
              </span>
            )}
          </Card>

          <Card component='form' onSubmit={handleSubmit} className='!overflow-visible'>
            <div className='p-5 border-be flex flex-col gap-4'>
              {formError && <Alert severity='error'>{formError}</Alert>}
              {isAdminRole && (
                <Alert severity='info'>
                  Administrators always have full access, and only they can open this page. This role cannot be changed.
                </Alert>
              )}
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <TextField
                  required
                  fullWidth
                  label='Role name'
                  placeholder='Evaluation officer'
                  value={form.name}
                  disabled={isAdminRole}
                  inputProps={{ maxLength: 60 }}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                />
                <TextField
                  fullWidth
                  label='Description'
                  placeholder='Who this role is for'
                  value={form.description}
                  disabled={isAdminRole}
                  inputProps={{ maxLength: 255 }}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              {current && current.users_count > 0 && (
                <Link href={`/dashboard/users?role=${current.slug}`} className='text-sm text-primary hover:underline'>
                  See who has this role ({current.users_count})
                </Link>
              )}
            </div>

            {groups.map(group => {
              const held = group.permissions.filter(p => form.permissions.includes(p.key)).length

              return (
                <fieldset
                  key={group.group}
                  disabled={isAdminRole}
                  className='m-0 border-0 border-be last-of-type:border-be-0 pli-5 plb-4 min-is-0 grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-x-6 gap-y-2'
                >
                  <legend className='sr-only'>{group.group}</legend>
                  <div>
                    <FormControlLabel
                      disabled={isAdminRole}
                      control={
                        <Checkbox
                          size='small'
                          inputProps={{ 'aria-label': `All of ${group.group}` }}
                          checked={held === group.permissions.length}
                          indeterminate={held > 0 && held < group.permissions.length}
                          onChange={e => toggleGroup(group, e.target.checked)}
                        />
                      }
                      label={<span className='text-sm font-semibold text-textPrimary'>{group.group}</span>}
                    />
                    {group.description && <p className='m-0 text-xs text-textSecondary'>{group.description}</p>}
                  </div>
                  <div className='flex flex-col items-start'>
                    {group.permissions.map(permission => (
                      <FormControlLabel
                        key={permission.key}
                        disabled={isAdminRole}
                        control={
                          <Checkbox
                            size='small'
                            checked={form.permissions.includes(permission.key)}
                            onChange={e => toggle(group, permission.key, e.target.checked)}
                          />
                        }
                        label={<span className='text-sm'>{permission.label}</span>}
                      />
                    ))}
                  </div>
                </fieldset>
              )
            })}

            {!isAdminRole && (
              <div className='sticky bottom-0 z-[1] flex flex-wrap items-center gap-2 p-4 border-bs rounded-be-xl bg-backgroundPaper'>
                <Button type='submit' variant='contained' disabled={saving || !changed}>
                  {saving ? 'Saving...' : current ? 'Save changes' : 'Create role'}
                </Button>
                {(changed || !current) && (
                  <Button
                    color='secondary'
                    onClick={() => show(current ?? roles.find(r => r.slug !== 'admin') ?? null)}
                  >
                    {current ? 'Undo changes' : 'Cancel'}
                  </Button>
                )}
                {current && !current.is_system && (
                  <Button color='error' className='mis-auto' onClick={() => remove(current)}>
                    Delete role
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  )
}

export default RolesPage
