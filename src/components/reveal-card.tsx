'use client'

import { useEffect, useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TagBadge } from '@/components/tag-badge'
import { FeedbackForm } from '@/components/feedback-form'
import { ShareButton } from '@/components/share-button'
import Link from 'next/link'
import { LOADING_MESSAGES } from '@/lib/constants'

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
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0])
  const pollCount = useRef(0)
  const confettiRef = useRef(false)

  // Cycle through funny loading messages
  useEffect(() => {
    if (!polling) return
    const interval = setInterval(() => {
      setLoadingMsg(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)])
    }, 1800)
    return () => clearInterval(interval)
  }, [polling])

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
            import('canvas-confetti').then(({ default: confetti }) => {
              confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } })
              setTimeout(() => confetti({ particleCount: 80, spread: 60, origin: { y: 0.6, x: 0.2 } }), 400)
              setTimeout(() => confetti({ particleCount: 80, spread: 60, origin: { y: 0.6, x: 0.8 } }), 600)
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
      if (pollCount.current >= MAX_POLLS) { clearInterval(interval); return }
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
        <p className="text-muted-foreground text-center max-w-sm italic">{loadingMsg}</p>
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
        <Button className="mt-6" asChild><Link href="/buy">Try again</Link></Button>
      </div>
    )
  }

  const { offer, amountPaid, id: purchaseId } = purchase

  if (!offer) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🤷</div>
        <h2 className="text-xl font-bold">No offers matched your budget</h2>
        <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
          No active offers were available in your price range. You will be refunded automatically.
        </p>
        <Button className="mt-6" variant="outline" asChild>
          <Link href="/buy">Try a different range</Link>
        </Button>
      </div>
    )
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const shareText = `I paid $${(amountPaid / 100).toFixed(0)} blind and got: "${offer.title}" 😂 Try it: ${appUrl}/buy #BlindFavor #IWillFun`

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
            {offer.tags.map((tag) => <TagBadge key={tag} tag={tag} />)}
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

          <FeedbackForm purchaseId={purchaseId} offerTitle={offer.title} />
        </CardContent>
      </Card>

      <div className="flex gap-3 flex-wrap justify-center">
        <Button
          variant="outline"
          onClick={() => {
            if (navigator.share) {
              navigator.share({ text: shareText, url: `${appUrl}/buy` }).catch(() => null)
            } else {
              navigator.clipboard.writeText(shareText).catch(() => null)
            }
          }}
        >
          ↗ Share your chaos
        </Button>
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
