'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { BUDGET_RANGES } from '@/lib/constants'

interface OfferIdeaGeneratorProps {
  budgetLabel: string
  onSelect: (idea: string) => void
}

export function OfferIdeaGenerator({ budgetLabel, onSelect }: OfferIdeaGeneratorProps) {
  const [ideas, setIdeas] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const validBudget = BUDGET_RANGES.find((r) => r.label === budgetLabel)

  async function generate() {
    if (!validBudget) {
      setError('Pick a price range first')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budgetLabel }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      setIdeas(data.ideas ?? [])
    } catch {
      setError('Idea generator is taking a nap. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={generate}
          disabled={loading || !validBudget}
          className="text-xs"
        >
          {loading ? '🤔 Thinking...' : '✨ Give me 3 silly ideas'}
        </Button>
        {!validBudget && (
          <span className="text-xs text-muted-foreground">pick a price range first</span>
        )}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {ideas.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {ideas.map((idea, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(idea)}
              className="text-left text-xs px-3 py-2 rounded-md bg-muted hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20"
            >
              {idea} <span className="text-muted-foreground">← use this</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
