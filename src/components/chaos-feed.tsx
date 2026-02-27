'use client'

import { useEffect, useState } from 'react'
import { CHAOS_SEEDS } from '@/lib/constants'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ChaosEntry {
  emoji?: string
  paid: number
  outcome: string
  tags?: string[]
}

export function ChaosFeed() {
  const [entries, setEntries] = useState<ChaosEntry[]>([])

  useEffect(() => {
    fetch('/api/chaos')
      .then((r) => r.json())
      .then((real: ChaosEntry[]) => {
        // Merge real entries with seeds, real ones first
        const merged = [...real, ...CHAOS_SEEDS].slice(0, 5)
        setEntries(merged)
      })
      .catch(() => setEntries(CHAOS_SEEDS.slice(0, 5)))
  }, [])

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://iwill.fun'

  function shareEntry(entry: ChaosEntry) {
    const text = `Paid $${(entry.paid / 100).toFixed(0)} blind on I Will Fun and ${entry.outcome} 💀\n\nTry it: ${appUrl}/buy #BlindFavor #IWillFun`
    if (navigator.share) {
      navigator.share({ text, url: `${appUrl}/buy` }).catch(() => null)
    } else {
      navigator.clipboard.writeText(text).catch(() => null)
    }
  }

  if (entries.length === 0) return null

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-2xl font-bold">💀 Recent Chaos</h2>
        <span className="text-xs text-muted-foreground">(anonymized)</span>
      </div>
      <div className="flex flex-col gap-3">
        {entries.map((entry, i) => (
          <Card key={i} className="bg-muted/40">
            <CardContent className="py-3 px-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{entry.emoji ?? '🎁'}</span>
                <p className="text-sm">
                  <span className="font-semibold">
                    Paid ${(entry.paid / 100).toFixed(0)} blind
                  </span>{' '}
                  → {entry.outcome}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="text-xs shrink-0"
                onClick={() => shareEntry(entry)}
              >
                share ↗
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
