import api from '../src/app/utils/api'; // adjust path to match your real api.ts location
import { Certificate, CertificateFormData, CertificateSuggestions } from '../src/types/Certificate';
// import api from './api'; // adjust path to match your real api.ts location
// import { Certificate, CertificateFormData, CertificateSuggestions } from '@/types/certificate';

/**
 * Returns the certificate for a final brief, or null if one hasn't been
 * created yet (the UI uses this to decide between "Create" and "Edit").
 */
export const getCertificate = async (finalBriefId: number): Promise<Certificate | null> => {
  const { data } = await api.get(`/final-briefs/${finalBriefId}/certificate`);
  return data.data ?? null;
};

/**
 * Item 9: previous investment year/reference/amount, pulled from this
 * company's most recent prior-year certificate. Call this when opening
 * the form for a brand-new certificate to pre-fill those fields.
 */
export const getCertificateSuggestions = async (finalBriefId: number): Promise<CertificateSuggestions> => {
  const { data } = await api.get(`/final-briefs/${finalBriefId}/certificate/suggestions`);
  return data.data;
};

/**
 * Create-or-update in one call — the backend upserts by final_brief_id.
 * On first creation this also auto-generates the acceptance reference
 * (item 8) server-side.
 */
export const saveCertificate = async (
  finalBriefId: number,
  payload: CertificateFormData
): Promise<Certificate> => {
  const { data } = await api.put(`/final-briefs/${finalBriefId}/certificate`, toApiPayload(payload));
  return data.data;
};

/**
 * Explicitly re-issues the acceptance reference (burns a new sequence
 * number) — a deliberate action, never called automatically.
 */
export const regenerateCertificateReference = async (finalBriefId: number): Promise<Certificate> => {
  const { data } = await api.post(`/final-briefs/${finalBriefId}/certificate/regenerate-reference`);
  return data.data;
};

export const downloadCertificatePdf = async (
  finalBriefId: number,
  fileNameHint: { companyName?: string; yearOfClaim?: string }
): Promise<void> => {
  const response = await api.get(`/final-briefs/${finalBriefId}/certificate/pdf`, {
    responseType: 'blob',
  });

  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `certificate-${fileNameHint.companyName ?? 'company'}-${fileNameHint.yearOfClaim ?? ''}.pdf`.replace(/\s+/g, '_');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// date_of_issue and total_investment_to_date are intentionally NOT sent —
// the backend doesn't accept them (item 6 disables the former for now;
// item 10 always computes the latter).
const toApiPayload = (payload: CertificateFormData) => ({
  address_and_location: payload.addressAndLocation || null,
  nigerian_equity_percent: payload.nigerianEquityPercent,
  foreign_equity_percent: payload.foreignEquityPercent,
  local_loans_percent: payload.localLoansPercent,
  foreign_loans_percent: payload.foreignLoansPercent,
  previous_investment_year: payload.previousInvestmentYear || null,
  previous_acceptance_reference: payload.previousAcceptanceReference || null,
  previous_investment_amount: payload.previousInvestmentAmount,
});