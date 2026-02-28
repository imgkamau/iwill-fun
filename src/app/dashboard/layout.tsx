import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getOrCreateUser } from '@/lib/get-or-create-user'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = await auth()
  if (!userId) {
    redirect('/sign-in')
  }

  const clerkUser = await currentUser()
  if (clerkUser) {
    await getOrCreateUser({
      clerkId: userId,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? '',
      name: clerkUser.fullName ?? clerkUser.firstName ?? null,
    })
  }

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
          href="/dashboard/sales"
          className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          My Sales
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
