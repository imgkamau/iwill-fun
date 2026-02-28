import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { BUDGET_RANGES } from '@/lib/constants'

const CheckoutSchema = z.object({
  budgetMin: z.number().int().positive(),
  budgetMax: z.number().int().positive(),
  amount: z.number().int().positive(),
})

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

  // Validate this is a real budget range and the amount falls within it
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

  const user = await prisma.user.upsert({
    where: { clerkId: userId },
    update: {},
    create: {
      clerkId: userId,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? '',
      name: clerkUser.fullName ?? clerkUser.firstName ?? null,
    },
  })

  // Check that at least one matching offer exists (excluding buyer's own offers)
  const matchingOfferCount = await prisma.offer.count({
    where: {
      isActive: true,
      price: { gte: budgetMin, lte: amount },
      sellerId: { not: user.id },
    },
  })

  if (matchingOfferCount === 0) {
    return NextResponse.json(
      { error: 'No offers available in this price range right now. Try a different range!' },
      { status: 422 }
    )
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  // Create Stripe Checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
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

  // Create pending purchase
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
