export const BUDGET_RANGES = [
  { label: '$1–$5',   min: 100,  max: 500  },
  { label: '$5–$15',  min: 500,  max: 1500 },
  { label: '$15–$30', min: 1500, max: 3000 },
  { label: '$30–$50', min: 3000, max: 5000 },
] as const

export const ALLOWED_TAGS = [
  'writing',
  'design',
  'roast',
  'advice',
  'review',
  'music',
  'art',
  'code',
  'comedy',
  'other',
] as const

export type BudgetRange = (typeof BUDGET_RANGES)[number]
export type Tag = (typeof ALLOWED_TAGS)[number]
