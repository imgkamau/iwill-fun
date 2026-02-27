'use client'

import { useEffect, useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface PurchaseData {
  id: string
  status: 'PENDING' | 'PAID' | 'FAILED'
  amountPaid: number
  budgetMin: number
  budgetMax: number
  offer?: {
    id: string
    title: string
    description: string
    tags: string[]
    contactInfo?: string
    seller: { name: string | null }
  } | null
}

interface RevealCardProps {
  stripeSessionId: string
}

const MAX_POLLS = 8
const POLL_INTERVAL_MS = 2000

export function RevealCard({ stripeSessionId }: RevealCardProps) {
  const [purchase, setPurchase] = useState<PurchaseData | null>(null)
  const [polling, setPolling] = useState(true)
  const [error, setError] = useState('')
  const pollCount = useRef(0)
  const confettiRef = useRef(false)

  useEffect(() => {
    async function poll() {
      try {
        const res = await fetch(`/api/purchases?stripeSessionId=${stripeSessionId}`)
        if (!res.ok) {
          setError('Could not load your purchase. Please check your dashboard.')
          setPolling(false)
          return
        }
        const data: PurchaseData = await res.json()
        setPurchase(data)

        if (data.status === 'PAID' || data.status === 'FAILED') {
          setPolling(false)
          if (data.status === 'PAID' && !confettiRef.current) {
            confettiRef.current = true
            // Lazy-load canvas-confetti to keep bundle small
            import('canvas-confetti').then(({ default: confetti }) => {
              confetti({
                particleCount: 150,
                spread: 90,
                origin: { y: 0.5 },
              })
            })
          }
          return
        }

        pollCount.current += 1
        if (pollCount.current >= MAX_POLLS) {
          setPolling(false)
          setError('This is taking longer than usual. Please refresh or check your dashboard.')
        }
      } catch {
        setError('Network error. Please refresh the page.')
        setPolling(false)
      }
    }

    poll()
    if (!polling) return

    const interval = setInterval(() => {
      if (pollCount.current >= MAX_POLLS) {
        clearInterval(interval)
        return
      }
      poll()
    }, POLL_INTERVAL_MS)

    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stripeSessionId])

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-destructive">{error}</p>
        <Button className="mt-4" asChild>
          <Link href="/dashboard/purchases">Go to Dashboard</Link>
        </Button>
      </div>
    )
  }

  if (polling || !purchase || purchase.status === 'PENDING') {
    return (
      <div className="flex flex-col items-center gap-6 py-16">
        <div className="text-6xl animate-bounce">🎁</div>
        <h2 className="text-2xl font-bold">Matching you with a surprise...</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          Your payment went through! We&apos;re finding the perfect random favor for you.
          This takes just a moment.
        </p>
        <div className="flex gap-1">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (purchase.status === 'FAILED') {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">😬</div>
        <h2 className="text-xl font-bold text-destructive">Payment failed or expired</h2>
        <p className="text-muted-foreground mt-2">You were not charged.</p>
        <Button className="mt-6" asChild>
          <Link href="/buy">Try again</Link>
        </Button>
      </div>
    )
  }

  const { offer, amountPaid } = purchase

  if (!offer) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🤷</div>
        <h2 className="text-xl font-bold">No offers matched your budget</h2>
        <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
          Unfortunately no active offers were available in your price range at the time of
          purchase. You will be refunded automatically.
        </p>
        <Button className="mt-6" variant="outline" asChild>
          <Link href="/buy">Try a different range</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="text-6xl">🎉</div>
      <div className="text-center">
        <h2 className="text-3xl font-extrabold">Your surprise is revealed!</h2>
        <p className="text-muted-foreground mt-1">
          You paid ${(amountPaid / 100).toFixed(2)}
        </p>
      </div>

      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-xl">{offer.title}</CardTitle>
          <div className="flex gap-1 flex-wrap">
            {offer.tags.map((tag) => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">by {offer.seller.name ?? 'Anonymous'}</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm">{offer.description}</p>

          {offer.contactInfo && (
            <div className="bg-muted rounded-lg p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                Contact your seller
              </p>
              <p className="font-medium">{offer.contactInfo}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button asChild>
          <Link href="/dashboard/purchases">View all purchases</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/buy">Buy another</Link>
        </Button>
      </div>
    </div>
  )
}
