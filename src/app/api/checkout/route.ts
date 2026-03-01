import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { randomUUID } from 'crypto'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { BUDGET_RANGES, FREE_UNTIL } from '@/lib/constants'
import { getOrCreateUser } from '@/lib/get-or-create-user'

const CheckoutSchema = z.object({
  budgetMin: z.number().int().positive(),
  budgetMax: z.number().int().positive(),
  amount: z.number().int().positive(),
})

// Shared matching logic used by both free and paid flows
async function pickOffer(budgetMin: number, amount: number, buyerId: string) {
  const offers = await prisma.offer.findMany({
    where: {
      isActive: true,
      price: { gte: budgetMin, lte: amount },
      sellerId: { not: buyerId },
    },
    select: {
      id: true,
      purchases: {
        where: { status: 'PAID' },
        select: { feedback: { select: { thumbsUp: true } } },
      },
    },
  })

  if (offers.length === 0) return null

  const weighted = offers.flatMap((offer) => {
    const feedbacks = offer.purchases.map((p) => p.feedback).filter((f) => f !== null)
    if (feedbacks.length < 3) return [offer.id]
    const ratio = feedbacks.filter((f) => f.thumbsUp).length / feedbacks.length
    return ratio >= 0.8 ? [offer.id, offer.id] : [offer.id]
  })

  return weighted[Math.floor(Math.random() * weighted.length)]
}

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const result = CheckoutSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 })
  }

  const { budgetMin, budgetMax, amount } = result.data

  const validRange = BUDGET_RANGES.find((r) => r.min === budgetMin && r.max === budgetMax)
  if (!validRange) {
    return NextResponse.json({ error: 'Invalid budget range' }, { status: 400 })
  }
  if (amount < budgetMin || amount > budgetMax) {
    return NextResponse.json({ error: 'Amount must be within the selected range' }, { status: 400 })
  }

  const clerkUser = await currentUser()
  if (!clerkUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = await getOrCreateUser({
    clerkId: userId,
    email: clerkUser.emailAddresses[0]?.emailAddress ?? '',
    name: clerkUser.fullName ?? clerkUser.firstName ?? null,
  })

  // Check at least one matching offer exists
  const matchingOfferCount = await prisma.offer.count({
    where: {
      isActive: true,
      price: { gte: budgetMin, lte: amount },
      sellerId: { not: user.id },
    },
  })

  if (matchingOfferCount === 0) {
    return NextResponse.json(
      { error: 'No offers available in this tier right now. Try a different range!' },
      { status: 422 }
    )
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const isFree = new Date() < new Date(FREE_UNTIL)

  // ── FREE PERIOD: skip Stripe, match and reveal instantly ──────────────────
  if (isFree) {
    const offerId = await pickOffer(budgetMin, amount, user.id)
    const fakeSessionId = `free_${randomUUID()}`

    await prisma.purchase.create({
      data: {
        budgetMin,
        budgetMax: amount,
        stripeSessionId: fakeSessionId,
        amountPaid: 0,
        buyerId: user.id,
        status: 'PAID',
        offerId,
      },
    })

    return NextResponse.json({ sessionUrl: `${appUrl}/reveal/${fakeSessionId}` })
  }

  // ── PAID FLOW: Stripe Checkout ────────────────────────────────────────────
  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: amount,
          product_data: {
            name: `Blind Micro-Favor (${validRange.label})`,
            description: 'A random "I will..." favor matched to your budget. Surprise awaits!',
          },
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${appUrl}/reveal/{CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/buy?cancelled=1`,
    metadata: {
      buyerId: user.id,
      budgetMin: String(budgetMin),
      budgetMax: String(amount),
    },
  })

  await prisma.purchase.create({
    data: {
      budgetMin,
      budgetMax: amount,
      stripeSessionId: session.id,
      amountPaid: amount,
      buyerId: user.id,
    },
  })

  return NextResponse.json({ sessionUrl: session.url })
}
