export type AssetCostCentre = {
  id?: number;
  costCentreName: string;
  localContentValue: number;
  foreignContentValue: number;
  total?: number;
};

export const SOURCE_OF_FUNDING = 'INTERNALLY GENERATED' as const;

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

  // Fixed constant — always "INTERNALLY GENERATED", not user-editable.
  sourceOfFunding: string;

  amountClaimed: number;
  amountRecommended: number;

  // Computed server-side: amountClaimed - amountRecommended (never negative).
  disallowanceAmount: number;
  disallowanceComment: string;

  hasTransfer: boolean;
  transferComment: string;

  officerName: string;
  officerDesignation: string;
  officerSignatureDate: string;

  status: 'draft' | 'finalized';

  assetCostCentres: AssetCostCentre[];
  totalLocalContent: number;
  totalForeignContent: number;
  grandTotal: number;

  hasCertificate?: boolean | null;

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
  | 'disallowanceAmount'
  | 'hasCertificate'
  | 'createdAt'
  | 'updatedAt'
>;

export const emptyAssetCostCentre = (): AssetCostCentre => ({
  costCentreName: '',
  localContentValue: 0,
  foreignContentValue: 0,
});

// These 3 rows match the evaluation report's structure exactly. On the
// pre-printed certificate, "Machinery & Equip Installation" spans two
// printed lines ("Production Machines and Equipment" / "Installation")
// but is still just ONE cost centre — see certificate.blade.php.
export const defaultAssetCostCentres = (): AssetCostCentre[] => [
  { costCentreName: 'BUILDING & SITE DEV.', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'MACHINERY & EQUIP INSTALLATION', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'MISC. VEHICLES, ETC', localContentValue: 0, foreignContentValue: 0 },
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

  sourceOfFunding: SOURCE_OF_FUNDING,

  amountClaimed: 0,
  amountRecommended: 0,

  disallowanceComment: '',
  hasTransfer: false,
  transferComment: '',

  officerName: '',
  officerDesignation: '',
  officerSignatureDate: '',

  status: 'draft',

  assetCostCentres: defaultAssetCostCentres(),
});