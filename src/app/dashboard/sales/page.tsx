import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SaleThread } from '@/components/sale-thread'

export const metadata = { title: 'My Sales — Dashboard' }

export default async function MySalesPage() {
  const { userId } = await auth()
  const user = await prisma.user.findUnique({ where: { clerkId: userId! } })

  const sales = user
    ? await prisma.purchase.findMany({
        where: {
          status: 'PAID',
          offer: { sellerId: user.id },
        },
        include: {
          offer: { select: { title: true } },
          buyer: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      })
    : []

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">My Sales</h1>

      {sales.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border rounded-lg">
          <p>No sales yet — your offers are waiting for buyers.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {sales.map((sale) => (
            <Card key={sale.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{sale.offer?.title}</CardTitle>
                  <span className="text-sm font-semibold text-primary shrink-0">
                    ${(sale.amountPaid / 100).toFixed(0)} earned
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Buyer: {sale.buyer.name ?? 'Anonymous'}
                </p>
              </CardHeader>
              <CardContent>
                <SaleThread purchaseId={sale.id} sellerId={user!.id} buyerName={sale.buyer.name} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
