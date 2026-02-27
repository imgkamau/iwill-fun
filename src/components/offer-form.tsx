'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ALLOWED_TAGS, BUDGET_RANGES, TAG_META } from '@/lib/constants'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { OfferIdeaGenerator } from '@/components/offer-idea-generator'

interface OfferFormProps {
  initialValues?: {
    id?: string
    title?: string
    description?: string
    price?: number
    tags?: string[]
    contactInfo?: string
  }
  mode: 'create' | 'edit'
}

export function OfferForm({ initialValues, mode }: OfferFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [priceRange, setPriceRange] = useState<string>(() => {
    if (!initialValues?.price) return ''
    const match = BUDGET_RANGES.find(
      (r) => initialValues.price! >= r.min && initialValues.price! <= r.max
    )
    return match?.label ?? ''
  })
  const [tags, setTags] = useState<string[]>(initialValues?.tags ?? [])
  const [contactInfo, setContactInfo] = useState(initialValues?.contactInfo ?? '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 5)
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const range = BUDGET_RANGES.find((r) => r.label === priceRange)
    if (!range) {
      setError('Please select a price range')
      return
    }

    setLoading(true)
    try {
      const url = mode === 'edit' && initialValues?.id
        ? `/api/offers/${initialValues.id}`
        : '/api/offers'
      const method = mode === 'edit' ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          price: range.max,
          tags,
          contactInfo,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error?.formErrors?.[0] ?? data.error ?? 'Something went wrong')
        return
      }

      router.push('/dashboard/offers')
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === 'create' ? 'Post a new offer' : 'Edit offer'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="I will roast your LinkedIn bio..."
              required
              minLength={5}
              maxLength={100}
            />
            <p className="text-xs text-muted-foreground">Start with "I will..."</p>
            <OfferIdeaGenerator budgetLabel={priceRange} onSelect={setTitle} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you'll do in detail..."
              required
              minLength={10}
              maxLength={1000}
              rows={4}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Price range</label>
            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger>
                <SelectValue placeholder="Select a price range" />
              </SelectTrigger>
              <SelectContent>
                {BUDGET_RANGES.map((r) => (
                  <SelectItem key={r.label} value={r.label}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Buyers pay the max of your range. You get matched to buyers in this range.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Tags (pick 1–5)</label>
            <div className="flex flex-wrap gap-1.5">
              {ALLOWED_TAGS.map((tag) => {
                const meta = TAG_META[tag] ?? { emoji: '🎲' }
                return (
                  <Badge
                    key={tag}
                    variant={tags.includes(tag) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleTag(tag)}
                  >
                    {meta.emoji} {tag}
                  </Badge>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Contact info</label>
            <Input
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="Email, Twitter handle, Discord tag..."
              required
              minLength={2}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">
              This is revealed to buyers only after they pay. Do not include sensitive personal info.
            </p>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={loading || tags.length === 0}>
              {loading ? 'Saving...' : mode === 'create' ? 'Post offer' : 'Save changes'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/dashboard/offers')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
