import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata = { title: 'My Purchases — Dashboard' }

function statusBadge(status: string) {
  if (status === 'PAID') return <Badge variant="default">Paid</Badge>
  if (status === 'FAILED') return <Badge variant="destructive">Failed</Badge>
  return <Badge variant="secondary">Pending</Badge>
}

export default async function MyPurchasesPage() {
  const { userId } = await auth()
  const user = await prisma.user.findUnique({ where: { clerkId: userId! } })

  const purchases = user
    ? await prisma.purchase.findMany({
        where: { buyerId: user.id },
        include: {
          offer: { select: { id: true, title: true, tags: true } },
        },
        orderBy: { createdAt: 'desc' },
      })
    : []

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">My Purchases</h1>

      {purchases.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg">
          <p>No purchases yet.</p>
          <Button className="mt-4" asChild>
            <Link href="/buy">Buy a blind favor</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {purchases.map((purchase) => (
            <Card key={purchase.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="text-base">
                      {purchase.offer?.title ?? 'Awaiting match...'}
                    </CardTitle>
                    <div className="flex gap-1 flex-wrap">
                      {purchase.offer?.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {statusBadge(purchase.status)}
                    <span className="text-xs text-muted-foreground">
                      ${(purchase.amountPaid / 100).toFixed(2)} paid
                    </span>
                  </div>
                </div>
              </CardHeader>
              {purchase.status === 'PAID' && (
                <CardContent>
                  <Button size="sm" asChild>
                    <Link href={`/reveal/${purchase.stripeSessionId}`}>
                      View reveal →
                    </Link>
                  </Button>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
