export type Certificate = {
  id: number;
  finalBriefId: number;

  // Auto-generated server-side (item 8) — never typed in directly. See
  // CertificateModal's "Generate Reference" action.
  iidNo: string;

  // Item 6: kept in the type/API for when this is re-enabled, but the
  // form no longer exposes an input for it.
  dateOfIssue: string;

  addressAndLocation: string;

  // Item 7: shown under an "Equity Composition" heading in the form.
  nigerianEquityPercent: number | null;
  foreignEquityPercent: number | null;
  localLoansPercent: number | null;
  foreignLoansPercent: number | null;

  previousInvestmentYear: string;
  previousAcceptanceReference: string;

  // Item 9: suggested from the company's prior-year certificate, editable after.
  previousInvestmentAmount: number | null;

  // Item 10: always server-computed (previousInvestmentAmount + brief's
  // amountRecommended) — read-only in the form.
  totalInvestmentToDate: number | null;
};

export type CertificateFormData = Omit<
  Certificate,
  'id' | 'finalBriefId' | 'iidNo' | 'dateOfIssue' | 'totalInvestmentToDate'
>;

export const emptyCertificate = (): CertificateFormData => ({
  addressAndLocation: '',
  nigerianEquityPercent: null,
  foreignEquityPercent: null,
  localLoansPercent: null,
  foreignLoansPercent: null,
  previousInvestmentYear: '',
  previousAcceptanceReference: '',
  previousInvestmentAmount: null,
});

export type CertificateSuggestions = {
  previousInvestmentYear: string | null;
  previousAcceptanceReference: string | null;
  previousInvestmentAmount: number | null;
};