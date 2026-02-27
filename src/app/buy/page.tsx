import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { BudgetPicker } from '@/components/budget-picker'

export const metadata = {
  title: 'Buy Blind — I Will Fun',
}

export default async function BuyPage() {
  const { userId } = await auth()
  if (!userId) {
    redirect('/sign-in')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Buy a Blind Favor</h1>
        <p className="text-muted-foreground mt-1">
          Pay first, reveal later. Pick your budget range and trust the algorithm.
        </p>
      </div>
      <BudgetPicker />
    </div>
  )
}
