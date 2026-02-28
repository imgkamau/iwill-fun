import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const purchaseId = request.nextUrl.searchParams.get('purchaseId')
  if (!purchaseId) return NextResponse.json({ error: 'purchaseId required' }, { status: 400 })

  const purchase = await prisma.purchase.findUnique({
    where: { id: purchaseId },
    include: { offer: { select: { sellerId: true } } },
  })
  if (!purchase) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (purchase.buyerId !== user.id && purchase.offer?.sellerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const messages = await prisma.message.findMany({
    where: { purchaseId },
    include: { sender: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json(messages)
}

const SendSchema = z.object({
  purchaseId: z.string(),
  content: z.string().min(1).max(2000),
})

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await request.json()
  const result = SendSchema.safeParse(body)
  if (!result.success) return NextResponse.json({ error: result.error.flatten() }, { status: 400 })

  const { purchaseId, content } = result.data

  const purchase = await prisma.purchase.findUnique({
    where: { id: purchaseId, status: 'PAID' },
    include: { offer: { select: { sellerId: true } } },
  })
  if (!purchase) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (purchase.buyerId !== user.id && purchase.offer?.sellerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const message = await prisma.message.create({
    data: { purchaseId, senderId: user.id, content },
    include: { sender: { select: { id: true, name: true } } },
  })

  return NextResponse.json(message, { status: 201 })
}
