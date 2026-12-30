/**
 * Keyword-based category suggestion for asset schedule items.
 *
 * Mirrors the backend logic in App\Models\AssetScheduleItem::classifyCategory()
 * and ::CATEGORY_KEYWORDS. There's no shared source between PHP and TS today
 * — if you add or remove keywords, update both files.
 *
 * This is a suggestion only: the evaluator can always override the category
 * manually. The backend re-classifies as a fallback on save if a category
 * ever arrives blank, so this file being slightly out of sync isn't
 * catastrophic — just keep them close for a consistent experience.
 */

export const ASSET_CATEGORIES = [
  'BUILDING & SITE DEV',
  'MACHINERY & EQUIP',
  'INSTALLATION',
  'MISC. VEHICLES, ETC.',
] as const;

export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

const CATEGORY_KEYWORDS: Record<AssetCategory, string[]> = {
  'BUILDING & SITE DEV': [
    'building', 'warehouse', 'office', 'factory', 'shed', 'hangar',
    'site development', 'fence', 'fencing', 'gate', 'road', 'pavement',
    'drainage', 'borehole', 'water tank', 'perimeter wall', 'roofing',
    'renovation', 'construction', 'extension', 'block', 'structure',
    'foundation', 'civil work',
  ],
  'MACHINERY & EQUIP': [
    'machine', 'machinery', 'equipment', 'generator', 'compressor',
    'boiler', 'engine', 'pump', 'turbine', 'mixer', 'crusher',
    'conveyor', 'furnace', 'press', 'lathe', 'mill', 'plant',
    'processing equipment', 'extractor', 'transformer',
  ],
  INSTALLATION: [
    'installation', 'wiring', 'cabling', 'piping', 'plumbing',
    'erection', 'electrical installation', 'fitting', 'commissioning',
    'setup', 'assembly',
  ],
  'MISC. VEHICLES, ETC.': [
    'vehicle', 'car', 'truck', 'van', 'bus', 'forklift', 'trailer',
    'tractor', 'motorcycle', 'lorry', 'pickup', 'jeep', 'tanker',
  ],
};

/**
 * Guess a category from a free-text description. Returns the category with
 * the most keyword hits; ties are broken by ASSET_CATEGORIES order. Returns
 * null if nothing matches, so the caller can leave the field blank/untouched
 * rather than forcing a wrong guess.
 */
export function classifyAssetCategory(description: string): AssetCategory | null {
  if (!description || !description.trim()) return null;

  const text = description.toLowerCase();
  let bestCategory: AssetCategory | null = null;
  let bestScore = 0;

  for (const category of ASSET_CATEGORIES) {
    const keywords = CATEGORY_KEYWORDS[category];
    let score = 0;
    for (const keyword of keywords) {
      if (text.includes(keyword)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}