import { auth } from '@clerk/nextjs/server'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { OfferCard } from '@/components/offer-card'
import { Button } from '@/components/ui/button'
import { DashboardOfferActions } from './offer-actions'

export const metadata = { title: 'My Offers — Dashboard' }

export default async function MyOffersPage() {
  const { userId } = await auth()
  const user = await prisma.user.findUnique({ where: { clerkId: userId! } })

  const offers = user
    ? await prisma.offer.findMany({
        where: { sellerId: user.id },
        orderBy: { createdAt: 'desc' },
      })
    : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Offers</h1>
        <Button asChild>
          <Link href="/dashboard/offers/new">+ New offer</Link>
        </Button>
      </div>

      {offers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg">
          <p>You haven't posted any offers yet.</p>
          <Button className="mt-4" asChild>
            <Link href="/dashboard/offers/new">Post your first offer</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              actions={<DashboardOfferActions offerId={offer.id} isActive={offer.isActive} />}
            />
          ))}
        </div>
      )}
    </div>
  )
}
