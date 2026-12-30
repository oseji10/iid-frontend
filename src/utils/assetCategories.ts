// Keep in step with AssetScheduleItem::TAXONOMY on the backend
export const ASSET_TAXONOMY: Record<string, Record<string, string[]>> = {
  'Building & Site Development': {
    'Industrial Building Expenditure': [],
    'Building Expenditure': [],
  },
  'Plant, Machinery & Equipment': {
    'Industrial Plant Expenditure': [],
    'Plant Expenditure': [],
  },
  Miscellaneous: {
    'Furniture & Fittings Expenditure': [
      'Computer Hardware',
      'Computer Software',
      'Office Equipment',
      'Furniture & Fittings',
    ],
    'Motor Vehicle Expenditure': [],
  },
};

type Suggestion = { category: string; expenditureType: string; assetClass: string };

const misc = (expenditureType: string, assetClass = ''): Suggestion => ({
  category: 'Miscellaneous',
  expenditureType,
  assetClass,
});

// First match wins. Only clear cases are suggested; industrial or not is left to the evaluator.
const RULES: [RegExp, Suggestion][] = [
  [/\b(software|licen[cs]es?)\b/i, misc('Furniture & Fittings Expenditure', 'Computer Software')],
  [/\b(laptops?|computers?|desktops?|monitors?|servers?|printers?|scanners?)\b/i, misc('Furniture & Fittings Expenditure', 'Computer Hardware')],
  [/\b(vehicles?|trucks?|cars?|buses|bus|hilux|fortuner|motorcycles?)\b/i, misc('Motor Vehicle Expenditure')],
  [/\b(photocopiers?|copiers?|switch(es)?|dispensers?|microwaves?|air ?conditioners?)\b/i, misc('Furniture & Fittings Expenditure', 'Office Equipment')],
  [/\b(furniture|chairs?|tables?|desks?|cabinets?|fittings?)\b/i, misc('Furniture & Fittings Expenditure', 'Furniture & Fittings')],
];

export const suggestClassification = (description: string): Suggestion | null =>
  RULES.find(([pattern]) => pattern.test(description))?.[1] ?? null;