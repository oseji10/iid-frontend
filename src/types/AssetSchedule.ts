export type AssetScheduleItem = {
  id?: number;
  category: string;
  location: string;
  description: string;
  year: string;
  amountClaimed: number;
  amountApproved: number;
  disallowance: number;
  remark: string;
};

export type AssetSchedule = {
  id: number;
  companyId: number;
  companyName?: string;
  yearOfClaim: string;
  dateOfInspection: string;
  niceNo: string;
  periodFrom: string;
  periodTo: string;
  natureOfBusiness: string;
  items: AssetScheduleItem[];
  totalClaimed: number;
  totalApproved: number;
  totalDisallowance: number;
  // Whether a Final Brief already exists for this same company + year —
  // used to guide "next step" navigation in the UI.
  finalBriefExists: boolean;
  finalBriefId: number | null;
};

export type AssetScheduleFormData = Omit<
  AssetSchedule,
  'id' | 'companyName' | 'totalClaimed' | 'totalApproved' | 'totalDisallowance' | 'finalBriefExists' | 'finalBriefId'
>;

export const emptyAssetScheduleItem = (): AssetScheduleItem => ({
  category: '',
  location: '',
  description: '',
  year: '',
  amountClaimed: 0,
  amountApproved: 0,
  disallowance: 0,
  remark: '',
});

export const emptyAssetSchedule = (companyId: number): AssetScheduleFormData => ({
  companyId,
  yearOfClaim: '',
  dateOfInspection: '',
  niceNo: '',
  periodFrom: '',
  periodTo: '',
  natureOfBusiness: '',
  items: [emptyAssetScheduleItem()],
});