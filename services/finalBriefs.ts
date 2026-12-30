import api from '../src/app/utils/api'; // adjust path if your api.ts lives elsewhere, e.g. '@/lib/api'
// import api from './api'; // adjust path if your api.ts lives elsewhere, e.g. '@/lib/api'
import { FinalBrief, FinalBriefFormData } from '@/types/finalBrief';

export const getFinalBriefs = async (companyId?: number): Promise<FinalBrief[]> => {
  const { data } = await api.get('/final-briefs', {
    params: companyId ? { company_id: companyId } : {},
  });
  return data.data ?? data;
};

export const getFinalBrief = async (id: number): Promise<FinalBrief> => {
  const { data } = await api.get(`/final-briefs/${id}`);
  return data.data ?? data;
};

export const createFinalBrief = async (payload: FinalBriefFormData): Promise<FinalBrief> => {
  const { data } = await api.post('/final-briefs', toApiPayload(payload));
  return data.data ?? data;
};

export const updateFinalBrief = async (
  id: number,
  payload: FinalBriefFormData
): Promise<FinalBrief> => {
  const { data } = await api.put(`/final-briefs/${id}`, toApiPayload(payload));
  return data.data ?? data;
};

export const deleteFinalBrief = async (id: number): Promise<void> => {
  await api.delete(`/final-briefs/${id}`);
};

/**
 * Streams the PDF from Laravel (barryvdh/laravel-dompdf) and triggers a
 * browser download, using the same axios instance (so the auth header and
 * 401 interceptor are respected).
 */
export const downloadFinalBriefPdf = async (brief: Pick<FinalBrief, 'id' | 'companyName' | 'yearOfClaim'>): Promise<void> => {
  const response = await api.get(`/final-briefs/${brief.id}/pdf`, {
    responseType: 'blob',
  });

  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `final-brief-${brief.companyName ?? 'company'}-${brief.yearOfClaim}.pdf`.replace(/\s+/g, '_');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Converts the frontend's camelCase shape into the snake_case keys the
// Laravel validation (StoreFinalBriefRequest / UpdateFinalBriefRequest) expects.
const toApiPayload = (payload: FinalBriefFormData) => ({
  company_id: payload.companyId,
  location_of_assets: payload.locationOfAssets,
  year_of_claim: payload.yearOfClaim,

  nice_ref_no: payload.niceRefNo,
  nice_ref_page: payload.niceRefPage,
  application_fee_code: payload.applicationFeeCode,
  application_fee_page: payload.applicationFeePage,
  late_notification_fine_code: payload.lateNotificationFineCode,
  late_notification_fine_page: payload.lateNotificationFinePage,
  collection_fee_code: payload.collectionFeeCode,
  collection_fee_page: payload.collectionFeePage,
  return_summary_page: payload.returnSummaryPage,
  project_completion_forms_pages: payload.projectCompletionFormsPages,
  pre_inspection_review_pages: payload.preInspectionReviewPages,
  date_of_inspection: payload.dateOfInspection || null,
  inspection_report_pages: payload.inspectionReportPages,
  evaluation_report_page: payload.evaluationReportPage,

  // source_of_funding is a fixed constant server-side (item 4) — sent here
  // for completeness but the backend ignores whatever value is posted.
  source_of_funding: payload.sourceOfFunding,
  amount_claimed: payload.amountClaimed,
  amount_recommended: payload.amountRecommended,

  // disallowance_amount is NOT sent — it's always computed server-side as
  // amount_claimed - amount_recommended (item 5).
  disallowance_comment: payload.disallowanceComment || null,

  has_transfer: payload.hasTransfer,
  transfer_comment: payload.hasTransfer ? (payload.transferComment || null) : null,

  officer_name: payload.officerName,
  officer_designation: payload.officerDesignation,
  officer_signature_date: payload.officerSignatureDate || null,

  status: payload.status,

  asset_cost_centres: payload.assetCostCentres.map((row) => ({
    cost_centre_name: row.costCentreName,
    local_content_value: row.localContentValue,
    foreign_content_value: row.foreignContentValue,
  })),
});