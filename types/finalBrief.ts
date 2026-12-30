export type AssetCostCentre = {
  id?: number;
  costCentreName: string;
  localContentValue: number;
  foreignContentValue: number;
  total?: number;
};

export type FinalBrief = {
  id: number;
  companyId: number;
  companyName?: string;
  companyAddress?: string;

  locationOfAssets: string;
  yearOfClaim: string;

  niceRefNo: string;
  niceRefPage: string;
  applicationFeeCode: string;
  applicationFeePage: string;
  lateNotificationFineCode: string;
  lateNotificationFinePage: string;
  collectionFeeCode: string;
  collectionFeePage: string;
  returnSummaryPage: string;
  projectCompletionFormsPages: string;
  preInspectionReviewPages: string;
  dateOfInspection: string;
  inspectionReportPages: string;
  evaluationReportPage: string;

  sourceOfFunding: string;
  amountClaimed: number;
  amountRecommended: number;
  disallowance: string;

  officerName: string;
  officerDesignation: string;
  officerSignatureDate: string;

  status: 'draft' | 'finalized';

  assetCostCentres: AssetCostCentre[];
  totalLocalContent: number;
  totalForeignContent: number;
  grandTotal: number;

  createdAt?: string;
  updatedAt?: string;
};

export type FinalBriefFormData = Omit<
  FinalBrief,
  | 'id'
  | 'companyName'
  | 'companyAddress'
  | 'totalLocalContent'
  | 'totalForeignContent'
  | 'grandTotal'
  | 'createdAt'
  | 'updatedAt'
>;

export const emptyAssetCostCentre = (): AssetCostCentre => ({
  costCentreName: '',
  localContentValue: 0,
  foreignContentValue: 0,
});

// These 4 rows match the pre-printed certificate exactly — it has FOUR
// separate cost-centre lines (Building and Site Development / Production
// Machines and Equipment / Installation / Vehicles, etc), not three. If
// you already have final briefs saved with the old 3-row set, open them
// and add an "Installation" row so the certificate's table fills in fully.
export const defaultAssetCostCentres = (): AssetCostCentre[] => [
  { costCentreName: 'BUILDING AND SITE DEVELOPMENT', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'PRODUCTION MACHINES AND EQUIPMENT', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'INSTALLATION', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'VEHICLES, ETC', localContentValue: 0, foreignContentValue: 0 },
];

export const emptyFinalBrief = (companyId: number): FinalBriefFormData => ({
  companyId,
  locationOfAssets: '',
  yearOfClaim: '',

  niceRefNo: '',
  niceRefPage: '',
  applicationFeeCode: '',
  applicationFeePage: '',
  lateNotificationFineCode: '',
  lateNotificationFinePage: '',
  collectionFeeCode: '',
  collectionFeePage: '',
  returnSummaryPage: '',
  projectCompletionFormsPages: '',
  preInspectionReviewPages: '',
  dateOfInspection: '',
  inspectionReportPages: '',
  evaluationReportPage: '',

  sourceOfFunding: '',
  amountClaimed: 0,
  amountRecommended: 0,
  disallowance: 'Nil',

  officerName: '',
  officerDesignation: '',
  officerSignatureDate: '',

  status: 'draft',

  assetCostCentres: defaultAssetCostCentres(),
});