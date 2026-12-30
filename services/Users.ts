import api from '../src/app/utils/api';

export type AppUser = { id: number; name: string; email: string; role: string; created_at?: string; is_super_admin?: boolean };
export type UserPayload = { name: string; email: string; role: string; password?: string };

export const getUsers = async (): Promise<AppUser[]> => (await api.get('/users')).data;
export const createUser = async (payload: UserPayload): Promise<AppUser> => (await api.post('/users', payload)).data;
export const updateUser = async (id: number, payload: Partial<UserPayload>): Promise<AppUser> =>
  (await api.put(`/users/${id}`, payload)).data;
export const assignRole = async (userIds: number[], role: string): Promise<void> => {
  await api.post('/users/assign-role', { user_ids: userIds, role });
};
export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`);
};
