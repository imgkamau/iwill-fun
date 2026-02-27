import { auth } from '@clerk/nextjs/server'
import { notFound, redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { OfferForm } from '@/components/offer-form'

export const metadata = { title: 'Edit Offer — Dashboard' }

type PageParams = { params: Promise<{ offerId: string }> }

export default async function EditOfferPage({ params }: PageParams) {
  const { offerId } = await params
  const { userId } = await auth()

  const user = await prisma.user.findUnique({ where: { clerkId: userId! } })
  if (!user) redirect('/sign-in')

  const offer = await prisma.offer.findUnique({ where: { id: offerId } })
  if (!offer) notFound()
  if (offer.sellerId !== user.id) notFound()

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Edit offer</h1>
      <OfferForm
        mode="edit"
        initialValues={{
          id: offer.id,
          title: offer.title,
          description: offer.description,
          price: offer.price,
          tags: offer.tags,
          contactInfo: offer.contactInfo,
        }}
      />
    </div>
  )
}
