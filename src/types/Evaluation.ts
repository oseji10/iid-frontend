export type EvaluationCostCentre = {
  id?: number;
  costCentreName: string;
  localContentValue: number;
  foreignContentValue: number;
  total?: number;
};

export type EvaluationYear = {
  id?: number;
  year: string;
  disallowanceAmount: number;
  disallowanceComment: string;
  costCentres: EvaluationCostCentre[];
  totalLocalContent?: number;
  totalForeignContent?: number;
  grandTotal?: number;
};

export type Evaluation = {
  id: number;
  companyId: number;
  companyName?: string;
  referenceNote: string;
  evaluationDate: string;
  preparedBy: string;
  years: EvaluationYear[];
};

export type EvaluationFormData = Omit<Evaluation, 'id' | 'companyName'>;

// Matches the Final Brief's own default cost centres exactly, since this
// is the data that gets pushed into a Final Brief per year.
export const defaultEvaluationCostCentres = (): EvaluationCostCentre[] => [
  { costCentreName: 'BUILDING & SITE DEV.', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'MACHINERY & EQUIP INSTALLATION', localContentValue: 0, foreignContentValue: 0 },
  { costCentreName: 'MISC. VEHICLES, ETC', localContentValue: 0, foreignContentValue: 0 },
];

export const emptyEvaluationYear = (): EvaluationYear => ({
  year: '',
  disallowanceAmount: 0,
  disallowanceComment: '',
  costCentres: defaultEvaluationCostCentres(),
});

export const emptyEvaluation = (companyId: number): EvaluationFormData => ({
  companyId,
  referenceNote: '',
  evaluationDate: '',
  preparedBy: '',
  years: [emptyEvaluationYear()],
});