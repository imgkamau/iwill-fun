'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { BUDGET_RANGES, FREE_UNTIL } from '@/lib/constants'
import { cn } from '@/lib/utils'

const isFree = new Date() < new Date(FREE_UNTIL)
const daysLeft = Math.ceil((new Date(FREE_UNTIL).getTime() - Date.now()) / 86_400_000)

const TIER_UI = [
  {
    emoji: '🌊',
    tagline: 'Dip your toes in',
    recommended: 300, // $3 default
    tip: null,
  },
  {
    emoji: '⭐',
    tagline: 'The sweet spot',
    recommended: 700, // $7 default
    tip: '💡 Most people pick $5–$7',
    popular: true,
  },
  {
    emoji: '🔥',
    tagline: 'Go big or go home',
    recommended: 1500, // $15 default
    tip: null,
  },
] as const

const DEFAULT_TIER = 1 // Chaos Regular

export function BudgetPicker() {
  const router = useRouter()
  const [tierIdx, setTierIdx] = useState(DEFAULT_TIER)
  const [amount, setAmount] = useState<number>(TIER_UI[DEFAULT_TIER].recommended)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const tier = BUDGET_RANGES[tierIdx]
  const ui = TIER_UI[tierIdx]

  function handleTierSelect(idx: number) {
    setTierIdx(idx)
    setAmount(TIER_UI[idx].recommended)
    setError('')
  }

  async function handleBuy() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetMin: tier.min, budgetMax: tier.max, amount }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.')
        return
      }
      router.push(data.sessionUrl)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const amountDollars = (amount / 100).toFixed(0)

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {isFree && (
        <div className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3">
          <span className="text-lg">🎁</span>
          <div>
            <p className="text-sm font-semibold text-green-600 dark:text-green-400">
              Free during launch — no card needed
            </p>
            <p className="text-xs text-muted-foreground">
              {daysLeft} days left in the free period
            </p>
          </div>
        </div>
      )}

      <p className="text-muted-foreground">
        Pick a tier, slide to your amount, and get matched with a random surprise.
        {isFree
          ? " It's completely free right now — no payment required."
          : " You won't know what you're getting until after payment — that's the whole point."}
      </p>

      {/* Tier cards */}
      <div className="grid grid-cols-3 gap-3">
        {BUDGET_RANGES.map((t, idx) => {
          const u = TIER_UI[idx]
          const selected = tierIdx === idx
          return (
            <button
              key={idx}
              onClick={() => handleTierSelect(idx)}
              className={cn(
                'relative flex flex-col gap-1 rounded-xl border p-4 text-left transition-all cursor-pointer',
                selected
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border hover:border-primary/50 hover:bg-muted/40'
              )}
            >
              {'popular' in u && u.popular && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground whitespace-nowrap">
                  Most popular
                </span>
              )}
              <span className="text-2xl">{u.emoji}</span>
              <span className="text-sm font-bold leading-tight">{t.label}</span>
              <span className="text-xs text-muted-foreground">
                ${t.min / 100}–${t.max / 100}
              </span>
              <span className="text-xs text-muted-foreground italic">{u.tagline}</span>
            </button>
          )
        })}
      </div>

      {/* Slider */}
      <div className="flex flex-col gap-4 p-6 rounded-xl border bg-muted/30">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">
            {isFree ? 'Pick your tier value (controls your match):' : 'How much in this tier?'}
          </p>
          <span className="text-4xl font-black text-primary">${amountDollars}</span>
        </div>

        <Slider
          min={tier.min}
          max={tier.max}
          step={100}
          value={[amount]}
          onValueChange={([val]) => setAmount(val)}
          className="w-full"
        />

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>${tier.min / 100}</span>
          <span>${tier.max / 100}</span>
        </div>

        {ui.tip && (
          <p className="text-xs text-center text-muted-foreground">{ui.tip}</p>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button size="lg" disabled={loading} onClick={handleBuy} className="w-full">
        {loading
          ? 'Matching you with a surprise...'
          : isFree
            ? `Get your surprise free →`
            : `Buy blind for $${amountDollars} →`}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        {isFree
          ? 'No card, no payment. Just chaos. 🎲'
          : 'Powered by Stripe. Your payment is secure. If no offers match your amount, you won\'t be charged.'}
      </p>
    </div>
  )
}
