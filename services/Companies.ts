import api from '../src/app/utils/api';

export type Company = {
  companyId: number;
  companyName: string;
  natureOfBusiness: string | null;
  companyEmail: string | null;
  companyPhone: string | null;
  companyAddress: string | null;
  companyCity: string | null;
  LGA: string | null;
  state: string | null;
  TIN: string | null;
  onStockExchange: string | null;
  dateListedOnSE: string | null;
  dateOfIncorporation: string | null;
  status: string | null;
  file_number: string | null;
  created_at?: string;
};

export type InspectionExtract = {
  extractId: number;
  companyName: string | null;
  fileNumber: string | null;
  natureOfBusiness: string | null;
  created_at?: string;
  inspection_items: any[];
};

export const getCompanies = async (): Promise<Company[]> => {
  const { data } = await api.get('/companies');
  return data;
};

// The API has no single-company endpoint yet, so pick it out of the list
export const getCompany = async (companyId: number): Promise<Company | null> => {
  const companies = await getCompanies();
  return companies.find((c) => Number(c.companyId) === companyId) ?? null;
};

export const assignFileNumber = async (companyId: number, fileNumber?: string): Promise<string> => {
  const { data } = await api.post(`/companies/${companyId}/file-number`, { file_number: fileNumber || undefined });
  return data.data.fileNumber;
};

export const getInspectionExtracts = async (): Promise<InspectionExtract[]> => {
  const { data } = await api.get('/inspection_extract');
  return data;
};

export const statusReportUrl = (companyId: number) =>
  `${process.env.NEXT_PUBLIC_APP_URL}/company/${companyId}/status-report`;

// Every screen links to a company through this one helper
export const companyUrl = (companyId: number | string, tab?: string) =>
  `/dashboard/companies/details?id=${companyId}${tab ? `&tab=${tab}` : ''}`;
