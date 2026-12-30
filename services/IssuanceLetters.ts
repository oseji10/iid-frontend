import api from '../src/app/utils/api'; // adjust path to match your real api.ts location
import { IssuanceLetter, IssuanceLetterFormData } from '../src/types/IssuanceLetter';

export const getIssuanceLetter = async (finalBriefId: number): Promise<IssuanceLetter | null> => {
  const { data } = await api.get(`/final-briefs/${finalBriefId}/issuance-letter`);
  return data.data ?? null;
};

export const saveIssuanceLetter = async (
  finalBriefId: number,
  payload: IssuanceLetterFormData
): Promise<IssuanceLetter> => {
  const { data } = await api.put(`/final-briefs/${finalBriefId}/issuance-letter`, toApiPayload(payload));
  return data.data;
};

export const downloadIssuanceLetterPdf = async (
  finalBriefId: number,
  fileNameHint: { companyName?: string; yearOfClaim?: string }
): Promise<void> => {
  const response = await api.get(`/final-briefs/${finalBriefId}/issuance-letter/pdf`, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `issuance-letter-${fileNameHint.companyName ?? 'company'}-${fileNameHint.yearOfClaim ?? ''}.pdf`.replace(/\s+/g, '_');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const toApiPayload = (payload: IssuanceLetterFormData) => ({
  letter_reference: payload.letterReference || null,
  letter_date: payload.letterDate || null,
  cc_name: payload.ccName || null,
  cc_address: payload.ccAddress || null,
});