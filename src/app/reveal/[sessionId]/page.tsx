import { RevealCard } from '@/components/reveal-card'

export const metadata = { title: 'Your Reveal — Blind I Will' }

type PageParams = { params: Promise<{ sessionId: string }> }

export default async function RevealPage({ params }: PageParams) {
  const { sessionId } = await params

  return (
    <div className="max-w-2xl mx-auto">
      <RevealCard stripeSessionId={sessionId} />
    </div>
  )
}
