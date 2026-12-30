import api from '../src/app/utils/api'; // adjust path if your api.ts lives elsewhere, e.g. '@/lib/api'

import { Evaluation, EvaluationFormData } from '../src/types/Evaluation';

export const getEvaluations = async (companyId?: number): Promise<Evaluation[]> => {
  const { data } = await api.get('/evaluations', {
    params: companyId ? { company_id: companyId } : {},
  });
  return data.data ?? [];
};

export const getEvaluation = async (id: number): Promise<Evaluation> => {
  const { data } = await api.get(`/evaluations/${id}`);
  return data.data;
};

export const createEvaluation = async (payload: EvaluationFormData): Promise<Evaluation> => {
  const { data } = await api.post('/evaluations', toApiPayload(payload));
  return data.data;
};

export const updateEvaluation = async (id: number, payload: EvaluationFormData): Promise<Evaluation> => {
  const { data } = await api.put(`/evaluations/${id}`, toApiPayload(payload));
  return data.data;
};

export const deleteEvaluation = async (id: number): Promise<void> => {
  await api.delete(`/evaluations/${id}`);
};

export type PushResult = { year: string; finalBriefId: number; created: boolean };

/**
 * "Data from the evaluation is what is used to feed into final brief" —
 * this is that action. For each year in the evaluation, finds-or-creates
 * the matching Final Brief and overwrites its cost-centre breakdown and
 * disallowance from this evaluation's figures.
 */
export const pushEvaluationToFinalBriefs = async (id: number): Promise<PushResult[]> => {
  const { data } = await api.post(`/evaluations/${id}/push-to-final-briefs`);
  return data.data;
};

const toApiPayload = (payload: EvaluationFormData) => ({
  company_id: payload.companyId,
  reference_note: payload.referenceNote || null,
  evaluation_date: payload.evaluationDate || null,
  prepared_by: payload.preparedBy || null,
  years: payload.years.map((y) => ({
    year: y.year,
    disallowance_amount: y.disallowanceAmount || 0,
    disallowance_comment: y.disallowanceComment || null,
    cost_centres: y.costCentres.map((cc) => ({
      cost_centre_name: cc.costCentreName,
      local_content_value: cc.localContentValue,
      foreign_content_value: cc.foreignContentValue,
    })),
  })),
});


export const generateEvaluationDraft = async (
  assetScheduleId: number
): Promise<EvaluationFormData> => {
  const { data } = await api.get(`/asset-schedules/${assetScheduleId}/evaluation-draft`);
  return data.data;
};