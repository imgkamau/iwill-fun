import { Suspense } from 'react'
import { OfferFeed } from '@/components/offer-feed'

export const metadata = {
  title: 'Browse Offers — I Will Fun',
}

export default function BrowsePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Browse Offers</h1>
        <p className="text-muted-foreground mt-1">
          See what people are willing to do for you. Or just buy blindly.
        </p>
      </div>
      <Suspense fallback={<div className="h-64 bg-muted animate-pulse rounded-lg" />}>
        <OfferFeed />
      </Suspense>
    </div>
  )
}
