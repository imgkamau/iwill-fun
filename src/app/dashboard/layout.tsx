import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = await auth()
  if (!userId) {
    redirect('/sign-in')
  }

  // Ensure user exists in DB (upsert on first visit)
  const clerkUser = await auth()
  const { sessionClaims } = clerkUser
  await prisma.user.upsert({
    where: { clerkId: userId },
    update: {},
    create: {
      clerkId: userId,
      email: (sessionClaims?.email as string) ?? '',
      name: (sessionClaims?.name as string) ?? null,
    },
  })

  return (
    <div className="flex flex-col gap-6">
      <nav className="flex gap-4 border-b pb-3">
        <Link
          href="/dashboard/offers"
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          My Offers
        </Link>
        <Link
          href="/dashboard/purchases"
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          My Purchases
        </Link>
      </nav>
      {children}
    </div>
  )
}
