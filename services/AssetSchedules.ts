import api from '../src/app/utils/api'; // adjust path to match your real api.ts location
import { AssetSchedule, AssetScheduleFormData } from '../src/types/AssetSchedule';
// import api from './api'; // adjust path to match your real api.ts location
// import { AssetSchedule, AssetScheduleFormData } from '@/types/assetSchedule';

export const getAssetSchedules = async (companyId?: number): Promise<AssetSchedule[]> => {
  const { data } = await api.get('/asset-schedules', {
    params: companyId ? { company_id: companyId } : {},
  });
  return data.data ?? [];
};

export const getAssetSchedule = async (id: number): Promise<AssetSchedule> => {
  const { data } = await api.get(`/asset-schedules/${id}`);
  return data.data;
};

export const createAssetSchedule = async (payload: AssetScheduleFormData): Promise<AssetSchedule> => {
  const { data } = await api.post('/asset-schedules', toApiPayload(payload));
  return data.data;
};

export const updateAssetSchedule = async (id: number, payload: AssetScheduleFormData): Promise<AssetSchedule> => {
  const { data } = await api.put(`/asset-schedules/${id}`, toApiPayload(payload));
  return data.data;
};

export const deleteAssetSchedule = async (id: number): Promise<void> => {
  await api.delete(`/asset-schedules/${id}`);
};

export const downloadAssetSchedulePdf = async (
  id: number,
  fileNameHint: { companyName?: string; yearOfClaim?: string }
): Promise<void> => {
  const response = await api.get(`/asset-schedules/${id}/pdf`, { responseType: 'blob' });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `asset-schedule-${fileNameHint.companyName ?? 'company'}-${fileNameHint.yearOfClaim ?? ''}.pdf`.replace(/\s+/g, '_');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const toApiPayload = (payload: AssetScheduleFormData) => ({
  company_id: payload.companyId,
  year_of_claim: payload.yearOfClaim,
  date_of_inspection: payload.dateOfInspection || null,
  nice_no: payload.niceNo || null,
  period_from: payload.periodFrom || null,
  period_to: payload.periodTo || null,
  nature_of_business: payload.natureOfBusiness || null,
  items: payload.items.map((i) => ({
    category: i.category || null,
    location: i.location || null,
    description: i.description,
    year: i.year || null,
    amount_claimed: i.amountClaimed,
    amount_approved: i.amountApproved,
    disallowance: i.disallowance || 0,
    remark: i.remark || null,
  })),
});