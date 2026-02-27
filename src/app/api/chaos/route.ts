import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const recentPaid = await prisma.purchase.findMany({
    where: { status: 'PAID', offer: { isNot: null }, feedback: { isNot: null } },
    select: {
      amountPaid: true,
      offer: { select: { tags: true } },
      feedback: { select: { comment: true, thumbsUp: true } },
    },
    orderBy: { updatedAt: 'desc' },
    take: 10,
  })

  const entries = recentPaid
    .filter((p) => p.feedback?.comment && p.feedback.thumbsUp)
    .slice(0, 5)
    .map((p) => ({
      paid: p.amountPaid,
      outcome: p.feedback!.comment!,
      tags: p.offer?.tags ?? [],
    }))

  return NextResponse.json(entries)
}
