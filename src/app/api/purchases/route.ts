import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const { searchParams } = new URL(request.url)
  const stripeSessionId = searchParams.get('stripeSessionId')

  if (stripeSessionId) {
    const purchase = await prisma.purchase.findUnique({
      where: { stripeSessionId },
      select: {
        id: true,
        status: true,
        amountPaid: true,
        budgetMin: true,
        budgetMax: true,
        buyerId: true,
        createdAt: true,
        offer: {
          select: {
            id: true,
            title: true,
            description: true,
            tags: true,
            contactInfo: true,
            seller: { select: { name: true } },
          },
        },
      },
    })

    if (!purchase) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
    }

    // Strip contactInfo unless paid
    if (purchase.status !== 'PAID' && purchase.offer) {
      return NextResponse.json({ ...purchase, offer: { ...purchase.offer, contactInfo: null } })
    }

    return NextResponse.json(purchase)
  }

  const purchases = await prisma.purchase.findMany({
    where: { buyerId: user.id },
    select: {
      id: true,
      status: true,
      amountPaid: true,
      budgetMin: true,
      budgetMax: true,
      createdAt: true,
      offer: {
        select: {
          id: true,
          title: true,
          description: true,
          tags: true,
          seller: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(purchases)
}
