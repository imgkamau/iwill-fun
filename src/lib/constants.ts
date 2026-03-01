// Free launch period — no Stripe charges before this date
export const FREE_UNTIL = '2026-05-01T00:00:00.000Z'

export const BUDGET_RANGES = [
  { label: 'Chaos Starter', min: 100,  max: 500  },
  { label: 'Chaos Regular', min: 500,  max: 1000 },
  { label: 'Chaos Premium', min: 1000, max: 2000 },
] as const

export const ALLOWED_TAGS = [
  'roast',
  'art',
  'comedy',
  'writing',
  'code',
  'music',
  'design',
  'advice',
  'review',
  'pet',
  'nerdy',
  'savage',
  'other',
] as const

export const TAG_META: Record<string, { emoji: string; color: string }> = {
  roast:   { emoji: '🔥', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
  art:     { emoji: '🎨', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
  comedy:  { emoji: '😂', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' },
  writing: { emoji: '✍️', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  code:    { emoji: '🤓', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  music:   { emoji: '🎵', color: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300' },
  design:  { emoji: '✨', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300' },
  advice:  { emoji: '🧠', color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300' },
  review:  { emoji: '🔍', color: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300' },
  pet:     { emoji: '🐱', color: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300' },
  nerdy:   { emoji: '🤓', color: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300' },
  savage:  { emoji: '💀', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
  other:   { emoji: '🎲', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' },
}

export const CHAOS_SEEDS = [
  { emoji: '😂', paid: 1000, outcome: 'got a savage roast of my dating profile — honestly deserved' },
  { emoji: '🎨', paid: 500, outcome: 'received my cat drawn as a Victorian duchess. framed it.' },
  { emoji: '🔥', paid: 1500, outcome: 'my LinkedIn got annihilated in 3 sentences. sent it to my boss.' },
  { emoji: '🤓', paid: 500, outcome: "someone reviewed my code and found a bug I'd had for 2 years" },
  { emoji: '😭', paid: 1200, outcome: 'got a personalized breakup speech written for me. 10/10 would recommend' },
  { emoji: '🎵', paid: 1500, outcome: 'my startup name was turned into a sea shanty. investors loved it.' },
  { emoji: '🐱', paid: 700, outcome: 'received a pirate accent narration of my grocery list. peak content.' },
]

export const LOADING_MESSAGES = [
  'Consulting the chaos gods...',
  'Shuffling the absurdity deck...',
  'Asking a raccoon for advice...',
  'Summoning your surprise...',
  'Rolling the dice of fate...',
  'The algorithm is vibing...',
  'Matching you with your destiny...',
  'This might change your life (probably won\'t)...',
]

export type BudgetRange = (typeof BUDGET_RANGES)[number]
export type Tag = (typeof ALLOWED_TAGS)[number]
