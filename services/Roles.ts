import api from '../src/app/utils/api';

export type Role = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  is_system: boolean;
  permissions: string[];
  users_count: number;

  // Whether the signed-in person may give this role to someone
  assignable: boolean;
};

export type PermissionGroup = {
  group: string;
  description: string | null;
  permissions: { key: string; label: string }[];
};

export type RolePayload = { name: string; description: string; permissions: string[] };

export const getRoles = async (): Promise<{ roles: Role[]; permission_groups: PermissionGroup[] }> =>
  (await api.get('/roles')).data;
export const createRole = async (payload: RolePayload): Promise<Role> => (await api.post('/roles', payload)).data;
export const updateRole = async (id: number, payload: RolePayload): Promise<Role> =>
  (await api.put(`/roles/${id}`, payload)).data;
export const deleteRole = async (id: number): Promise<void> => {
  await api.delete(`/roles/${id}`);
};
