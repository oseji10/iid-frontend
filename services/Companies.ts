import api from '../src/app/utils/api';
import { showError } from '../src/utils/dialogs';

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

// The report needs the login token, which a plain link cannot send
export const openStatusReport = async (companyId: number): Promise<void> => {
  // Open the tab during the click, or the browser blocks it as a pop-up
  const tab = window.open('', '_blank');

  try {
    const { data } = await api.get(`/company/${companyId}/status-report`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(data);

    if (tab) tab.location.href = url;
    else window.location.href = url;
  } catch {
    tab?.close();
    showError('The Schedule II report could not be opened.');
  }
};

// Every screen links to a company through this one helper
export const companyUrl = (companyId: number | string, tab?: string) =>
  `/dashboard/companies/details?id=${companyId}${tab ? `&tab=${tab}` : ''}`;

export type CompanyReturn = Company & {
  lga: string;
  tin: string;
  dateListedOnSe: string;
  companyWebsite: string;
  financialDetails: Record<string, string | null> | null;
  socialMedia: { socialMediaName: string; url: string }[];
  factoryLocations: { locationName: string }[];
  contactPersons: { staffName: string; designation: string; phoneNumber: string; email: string }[];
  productionDetails: Record<string, string | null> | null;
  products: { productName: string }[];
  services: { serviceName: string }[];
  staffing: Record<string, any> | null;
  rawMaterials: Record<string, string | null>[];
  machineryAndEquipment: { equipmentName: string | null; sourceOfMachinery: string | null }[];
  energyRequirements: Record<string, string | null> | null;
  environmentalImpactAssessment: { typeOfAssessment: string; degreeOfAbatementOrRemediation: string }[];
  investment: Record<string, string | null> | null;
  foreignCurrencyUsage: { importedItemName: string; FX: string; currencyType: string }[];
};

// Laravel sends relations in snake_case (financial_details) while the Schedule II screens use
// camelCase, and lists may be missing. Convert once here so no screen has to care.
export const getCompanyReturns = async (): Promise<CompanyReturn[]> => {
  const companies: any[] = await getCompanies();

  return companies.map((c) => ({
    ...c,
    lga: c.LGA ?? '',
    tin: c.TIN ?? '',
    dateListedOnSe: c.dateListedOnSE ?? '',
    companyWebsite: c.companyWebsite ?? '',
    financialDetails: c.financial_details ?? null,
    socialMedia: c.social_media ?? [],
    factoryLocations: c.factory_locations ?? [],
    contactPersons: c.contact_persons ?? [],
    productionDetails: c.production_details ?? null,
    products: c.products ?? [],
    services: c.services ?? [],
    staffing: c.staffing ?? null,
    rawMaterials: c.raw_materials ?? [],
    machineryAndEquipment: c.machinery_and_equipment ?? [],
    energyRequirements: c.energy_requirements ?? null,
    environmentalImpactAssessment: c.environmental_impact_assessment ?? [],
    investment: c.investment ?? null,
    foreignCurrencyUsage: c.foreign_currency_usage ?? [],
  }));
};
