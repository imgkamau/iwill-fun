import { prisma } from '@/lib/prisma'

/**
 * Finds or creates a User row, handling clerkId changes gracefully.
 * Necessary when switching between Clerk dev and prod instances where the
 * clerkId changes but the email stays the same.
 */
export async function getOrCreateUser({
  clerkId,
  email,
  name,
}: {
  clerkId: string
  email: string
  name: string | null
}) {
  // Happy path: user exists with this clerkId
  const byClerkId = await prisma.user.findUnique({ where: { clerkId } })
  if (byClerkId) return byClerkId

  // Fallback: user exists with this email but a different clerkId (e.g. dev→prod migration)
  const byEmail = await prisma.user.findUnique({ where: { email } })
  if (byEmail) {
    return prisma.user.update({
      where: { id: byEmail.id },
      data: { clerkId, name: name ?? byEmail.name },
    })
  }

  // New user
  return prisma.user.create({ data: { clerkId, email, name } })
}
