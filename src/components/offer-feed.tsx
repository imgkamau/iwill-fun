'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { OfferCard } from '@/components/offer-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ALLOWED_TAGS, BUDGET_RANGES } from '@/lib/constants'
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

  useEffect(() => {
    fetchOffers()
  }, [fetchOffers])

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${pathname}?${params}`)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <span className="text-sm font-medium text-muted-foreground">Filter by tag:</span>
        <div className="flex flex-wrap gap-1">
          <Badge
            variant={tag === '' ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setFilter('tag', '')}
          >
            All
          </Badge>
          {ALLOWED_TAGS.map((t) => (
            <Badge
              key={t}
              variant={tag === t ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setFilter('tag', t)}
            >
              {t}
            </Badge>
          ))}
        </div>
        <div className="ml-auto">
          <Select value={budget} onValueChange={(v) => setFilter('budget', v === 'all' ? '' : v)}>
            <SelectTrigger className="w-[160px]">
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
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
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
