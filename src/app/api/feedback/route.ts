import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const FeedbackSchema = z.object({
  purchaseId: z.string().min(1),
  thumbsUp: z.boolean(),
  comment: z.string().max(280).optional(),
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

  const result = FeedbackSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 })
  }

  const { purchaseId, thumbsUp, comment } = result.data

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const purchase = await prisma.purchase.findUnique({ where: { id: purchaseId } })
  if (!purchase) {
    return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
  }
  if (purchase.buyerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (purchase.status !== 'PAID') {
    return NextResponse.json({ error: 'Can only leave feedback on paid purchases' }, { status: 400 })
  }

  const feedback = await prisma.feedback.upsert({
    where: { purchaseId },
    create: { purchaseId, thumbsUp, comment },
    update: { thumbsUp, comment },
  })

  return NextResponse.json(feedback)
}
