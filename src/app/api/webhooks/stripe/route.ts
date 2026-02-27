import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: ReturnType<typeof stripe.webhooks.constructEvent>
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object

    const purchase = await prisma.purchase.findUnique({
      where: { stripeSessionId: session.id },
    })

    if (!purchase) {
      console.error('Purchase not found for session:', session.id)
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
    }

    // Find all matching active offers, excluding buyer's own
    const matchingOffers = await prisma.offer.findMany({
      where: {
        isActive: true,
        price: { gte: purchase.budgetMin, lte: purchase.budgetMax },
        sellerId: { not: purchase.buyerId },
      },
      select: { id: true },
    })

    let offerId: string | null = null
    if (matchingOffers.length > 0) {
      const randomIndex = Math.floor(Math.random() * matchingOffers.length)
      offerId = matchingOffers[randomIndex].id
    }

    await prisma.purchase.update({
      where: { id: purchase.id },
      data: {
        status: 'PAID',
        stripePaymentIntentId: typeof session.payment_intent === 'string'
          ? session.payment_intent
          : null,
        offerId,
      },
    })
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object
    await prisma.purchase.updateMany({
      where: { stripeSessionId: session.id, status: 'PENDING' },
      data: { status: 'FAILED' },
    })
  }

  return NextResponse.json({ received: true })
}
