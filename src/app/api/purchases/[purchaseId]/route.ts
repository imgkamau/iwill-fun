import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

type RouteParams = { params: Promise<{ purchaseId: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { purchaseId } = await params

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const purchase = await prisma.purchase.findUnique({
    where: { id: purchaseId },
    include: {
      offer: {
        select: {
          id: true,
          title: true,
          description: true,
          tags: true,
          // Only include contactInfo - will be conditionally exposed below
          contactInfo: true,
          seller: { select: { name: true, email: true } },
        },
      },
    },
  })

  if (!purchase) {
    return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
  }

  if (purchase.buyerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Only expose contactInfo when purchase is PAID
  const response = {
    id: purchase.id,
    status: purchase.status,
    amountPaid: purchase.amountPaid,
    budgetMin: purchase.budgetMin,
    budgetMax: purchase.budgetMax,
    createdAt: purchase.createdAt,
    offer: purchase.offer
      ? {
          id: purchase.offer.id,
          title: purchase.offer.title,
          description: purchase.offer.description,
          tags: purchase.offer.tags,
          seller: purchase.offer.seller,
          contactInfo: purchase.status === 'PAID' ? purchase.offer.contactInfo : undefined,
        }
      : null,
  }

  return NextResponse.json(response)
}
