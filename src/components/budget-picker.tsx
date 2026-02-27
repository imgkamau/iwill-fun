'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BUDGET_RANGES } from '@/lib/constants'
import type { BudgetRange } from '@/lib/constants'

export function BudgetPicker() {
  const router = useRouter()
  const [selected, setSelected] = useState<BudgetRange | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleBuy() {
    if (!selected) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetMin: selected.min, budgetMax: selected.max }),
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

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <p className="text-muted-foreground">
        Pick a budget. Pay that much. Get a random surprise. You won&apos;t know
        what you&apos;re buying until after payment — that&apos;s the whole point.
      </p>

      <div className="grid grid-cols-2 gap-3">
        {BUDGET_RANGES.map((range) => (
          <Card
            key={range.label}
            className={`cursor-pointer transition-all ${
              selected?.label === range.label
                ? 'ring-2 ring-primary bg-primary/5'
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelected(range)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-black">{range.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                You pay ${(range.max / 100).toFixed(0)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        size="lg"
        disabled={!selected || loading}
        onClick={handleBuy}
        className="w-full"
      >
        {loading
          ? 'Creating your mystery...'
          : selected
          ? `Buy blind for ${selected.label} →`
          : 'Select a budget range'}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Powered by Stripe. Your payment is secure. Refunds are not available for completed matches
        (but if there are no offers available, you won&apos;t be charged).
      </p>
    </div>
  )
}
