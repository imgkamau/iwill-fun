import { OfferForm } from '@/components/offer-form'

export const metadata = { title: 'New Offer — Dashboard' }

export default function NewOfferPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Post a new offer</h1>
      <OfferForm mode="create" />
    </div>
  )
}
