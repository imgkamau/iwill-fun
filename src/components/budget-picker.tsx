'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { BUDGET_RANGES } from '@/lib/constants'
import type { BudgetRange } from '@/lib/constants'

export function BudgetPicker() {
  const router = useRouter()
  const [selected, setSelected] = useState<BudgetRange | null>(null)
  const [amount, setAmount] = useState<number>(0) // in cents
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleSelectRange(range: BudgetRange) {
    setSelected(range)
    setAmount(range.max) // default to max
    setError('')
  }

  async function handleBuy() {
    if (!selected || !amount) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetMin: selected.min, budgetMax: selected.max, amount }),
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
    <div className="flex flex-col gap-6 max-w-lg">
      <p className="text-muted-foreground">
        Pick a budget range, then dial in exactly how much you want to spend.
        Pay that amount. Get a random surprise. You won&apos;t know what you&apos;re
        buying until after payment — that&apos;s the whole point.
      </p>

      {/* Step 1: range selection */}
      <div className="grid grid-cols-2 gap-3">
        {BUDGET_RANGES.map((range) => (
          <Card
            key={range.label}
            className={`cursor-pointer transition-all ${
              selected?.label === range.label
                ? 'ring-2 ring-primary bg-primary/5'
                : 'hover:shadow-md'
            }`}
            onClick={() => handleSelectRange(range)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-black">{range.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Pick any amount within this range
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Step 2: exact amount slider */}
      {selected && (
        <div className="flex flex-col gap-4 p-5 rounded-xl border bg-muted/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">How much do you want to spend?</p>
            <span className="text-2xl font-black text-primary">
              ${amountDollars.toFixed(0)}
            </span>
          </div>
          <Slider
            min={selected.min}
            max={selected.max}
            step={100}
            value={[amount]}
            onValueChange={([val]) => setAmount(val)}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>${(selected.min / 100).toFixed(0)}</span>
            <span>${(selected.max / 100).toFixed(0)}</span>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        size="lg"
        disabled={!selected || !amount || loading}
        onClick={handleBuy}
        className="w-full"
      >
        {loading
          ? 'Creating your mystery...'
          : selected
          ? `Buy blind for $${amountDollars.toFixed(0)} →`
          : 'Select a budget range'}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Powered by Stripe. Your payment is secure. If no offers match your amount,
        you won&apos;t be charged.
      </p>
    </div>
  )
}
