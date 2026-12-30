export type IssuanceLetter = {
  id: number;
  finalBriefId: number;
  letterReference: string;
  letterDate: string;
  ccName: string;
  ccAddress: string;
};

export type IssuanceLetterFormData = Omit<IssuanceLetter, 'id' | 'finalBriefId'>;

export const emptyIssuanceLetter = (): IssuanceLetterFormData => ({
  letterReference: '',
  letterDate: '',
  ccName: '',
  ccAddress: '',
});