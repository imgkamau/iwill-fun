import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { ALLOWED_TAGS } from '@/lib/constants'

const CreateOfferSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  price: z.number().int().min(100, 'Price must be at least $1').max(500000, 'Price must be under $5000'),
  tags: z.array(z.enum(ALLOWED_TAGS)).min(1, 'Add at least one tag').max(5),
  contactInfo: z.string().min(2, 'Contact info required').max(500),
})

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const tag = searchParams.get('tag')
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')

  const where: Record<string, unknown> = { isActive: true }
  if (tag) where.tags = { has: tag }
  if (minPrice) where.price = { ...((where.price as object) ?? {}), gte: parseInt(minPrice) }
  if (maxPrice) where.price = { ...((where.price as object) ?? {}), lte: parseInt(maxPrice) }

  const offers = await prisma.offer.findMany({
    where,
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
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(offers)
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

  const result = CreateOfferSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) {
    return NextResponse.json({ error: 'User not found. Please sign in again.' }, { status: 404 })
  }

  const offer = await prisma.offer.create({
    data: {
      ...result.data,
      sellerId: user.id,
    },
  })

  return NextResponse.json(offer, { status: 201 })
}
