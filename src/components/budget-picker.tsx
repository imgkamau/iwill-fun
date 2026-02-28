'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { BUDGET_RANGES } from '@/lib/constants'

const RANGE = BUDGET_RANGES[0]

export function BudgetPicker() {
  const router = useRouter()
  const [amount, setAmount] = useState<number>(RANGE.max) // in cents, default to max
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleBuy() {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetMin: RANGE.min, budgetMax: RANGE.max, amount }),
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

  const amountDollars = amount / 100

  return (
    <div className="flex flex-col gap-8 max-w-lg">
      <p className="text-muted-foreground">
        Slide to pick exactly how much you want to spend — anywhere from $1 to $15.
        Pay that amount. Get a random surprise. You won&apos;t know what you&apos;re
        buying until after payment — that&apos;s the whole point.
      </p>

      <div className="flex flex-col gap-6 p-6 rounded-xl border bg-muted/30">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">How much do you want to spend?</p>
          <span className="text-4xl font-black text-primary">
            ${amountDollars.toFixed(0)}
          </span>
        </div>
        <Slider
          min={RANGE.min}
          max={RANGE.max}
          step={100}
          value={[amount]}
          onValueChange={([val]) => setAmount(val)}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>$1</span>
          <span>$15</span>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button size="lg" disabled={loading} onClick={handleBuy} className="w-full">
        {loading ? 'Creating your mystery...' : `Buy blind for $${amountDollars.toFixed(0)} →`}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Powered by Stripe. Your payment is secure. If no offers match your amount,
        you won&apos;t be charged.
      </p>
    </div>
  )
}
