import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { ALLOWED_TAGS } from '@/lib/constants'

const UpdateOfferSchema = z.object({
  title: z.string().min(5).max(100).optional(),
  description: z.string().min(10).max(1000).optional(),
  price: z.number().int().min(100).max(500000).optional(),
  tags: z.array(z.enum(ALLOWED_TAGS)).min(1).max(5).optional(),
  contactInfo: z.string().min(2).max(500).optional(),
  isActive: z.boolean().optional(),
})

type RouteParams = { params: Promise<{ offerId: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { offerId } = await params
  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      tags: true,
      isActive: true,
      createdAt: true,
      seller: { select: { id: true, name: true } },
    },
  })

  if (!offer) {
    return NextResponse.json({ error: 'Offer not found' }, { status: 404 })
  }

  return NextResponse.json(offer)
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { offerId } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const result = UpdateOfferSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const offer = await prisma.offer.findUnique({ where: { id: offerId } })
  if (!offer) {
    return NextResponse.json({ error: 'Offer not found' }, { status: 404 })
  }
  if (offer.sellerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const updated = await prisma.offer.update({
    where: { id: offerId },
    data: result.data,
  })

  return NextResponse.json(updated)
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { offerId } = await params

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const offer = await prisma.offer.findUnique({ where: { id: offerId } })
  if (!offer) {
    return NextResponse.json({ error: 'Offer not found' }, { status: 404 })
  }
  if (offer.sellerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await prisma.offer.delete({ where: { id: offerId } })

  return NextResponse.json({ success: true })
}
