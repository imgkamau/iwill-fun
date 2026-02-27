'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { OfferCard } from '@/components/offer-card'
import { TagBadge } from '@/components/tag-badge'
import { Button } from '@/components/ui/button'
import { ALLOWED_TAGS, BUDGET_RANGES, TAG_META } from '@/lib/constants'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Offer {
  id: string
  title: string
  description: string
  price: number
  tags: string[]
  seller: { name: string | null }
}

export function OfferFeed() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)

  const tag = searchParams.get('tag') ?? ''
  const budget = searchParams.get('budget') ?? ''
  const selectedRange = BUDGET_RANGES.find((r) => r.label === budget)

  const fetchOffers = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (tag) params.set('tag', tag)
    if (selectedRange) {
      params.set('minPrice', String(selectedRange.min))
      params.set('maxPrice', String(selectedRange.max))
    }
    const res = await fetch(`/api/offers?${params}`)
    const data = await res.json()
    setOffers(data)
    setLoading(false)
  }, [tag, selectedRange])

  useEffect(() => { fetchOffers() }, [fetchOffers])

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) { params.set(key, value) } else { params.delete(key) }
    router.push(`${pathname}?${params}`)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Tag filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={() => setFilter('tag', '')}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            tag === ''
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background hover:bg-muted border-border'
          }`}
        >
          🎲 All
        </button>
        {ALLOWED_TAGS.map((t) => {
          const meta = TAG_META[t] ?? { emoji: '🎲', color: '' }
          const isActive = tag === t
          return (
            <button
              key={t}
              onClick={() => setFilter('tag', t)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted border-border'
              }`}
            >
              {meta.emoji} {t}
            </button>
          )
        })}
        <div className="ml-auto">
          <Select value={budget} onValueChange={(v) => setFilter('budget', v === 'all' ? '' : v)}>
            <SelectTrigger className="w-[140px] text-xs h-8">
              <SelectValue placeholder="Any price" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any price</SelectItem>
              {BUDGET_RANGES.map((r) => (
                <SelectItem key={r.label} value={r.label}>{r.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No offers found</p>
          <p className="text-sm mt-1">Try a different filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} showShare />
          ))}
        </div>
      )}

      <div className="text-center">
        <Button variant="outline" asChild>
          <a href="/buy">Buy a random one blindly →</a>
        </Button>
      </div>
    </div>
  )
}
