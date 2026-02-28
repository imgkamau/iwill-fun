import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TagBadge } from '@/components/tag-badge'
import { ChaosFeed } from '@/components/chaos-feed'

const EXAMPLE_OFFERS = [
  {
    title: 'I will roast your LinkedIn bio',
    description: 'Send me your LinkedIn URL and I will write a savage, yet constructive roast of your professional self-presentation.',
    tags: ['roast', 'writing'],
    price: '$5–$15',
  },
  {
    title: 'I will name your startup',
    description: "Give me 3 adjectives that describe your startup and I'll come up with 10 name ideas that don't end in -ly.",
    tags: ['writing', 'advice'],
    price: '$1–$5',
  },
  {
    title: 'I will draw your pet as a medieval knight',
    description: 'Send me a photo of your pet and receive a charming digital illustration of them clad in shining armor.',
    tags: ['art', 'pet'],
    price: '$15–$30',
  },
  {
    title: 'I will review your code and be brutally honest',
    description: "Share a GitHub repo or paste code. I'll tell you what's actually wrong, not just what style guide says.",
    tags: ['code', 'nerdy'],
    price: '$5–$15',
  },
]

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16">
      {/* Hero */}
      <section className="flex flex-col items-center text-center gap-6 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight max-w-2xl">
          Buy a random micro-favor.{' '}
          <span className="text-primary">Blindly.</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-xl">
          Sellers post "I will..." offers. You pick a budget range and pay. We
          match you to a random surprise. No peeking until you pay.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <Button size="lg" asChild>
            <Link href="/buy">Buy a Blind Favor</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/browse">Browse Offers</Link>
          </Button>
        </div>
      </section>

      {/* How it works */}
      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-bold text-center">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="text-3xl font-black text-primary">1</div>
              <CardTitle>Pick your budget</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Slide to pick any amount from $1 to $15. That's exactly what you'll pay.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="text-3xl font-black text-primary">2</div>
              <CardTitle>We match you blindly</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Our algorithm picks a random offer in your price range. You have no
              idea what you&apos;re getting. That&apos;s the point.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="text-3xl font-black text-primary">3</div>
              <CardTitle>Reveal your surprise</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              After payment, see what you got and contact your seller. Delight
              (or chaos) ensues.
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Example offers */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">What people are selling</h2>
          <Button variant="ghost" asChild>
            <Link href="/browse">See all →</Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXAMPLE_OFFERS.map((offer) => (
            <Card key={offer.title} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-base">{offer.title}</CardTitle>
                <div className="flex gap-1 flex-wrap">
                  {offer.tags.map((tag) => (
                    <TagBadge key={tag} tag={tag} />
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{offer.description}</p>
                <p className="mt-2 text-sm font-medium">{offer.price}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent chaos feed */}
      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-bold">Recent chaos 🎲</h2>
        <ChaosFeed />
      </section>

      {/* CTA for sellers */}
      <section className="text-center py-12 border rounded-xl bg-muted/50">
        <h2 className="text-2xl font-bold mb-3">Got a silly skill? Sell it.</h2>
        <p className="text-muted-foreground mb-6">
          Post your "I will..." offer in seconds. Buyers find you through the
          blind match system.
        </p>
        <Button size="lg" asChild>
          <Link href="/dashboard/offers/new">Post an Offer</Link>
        </Button>
      </section>
    </div>
  )
}
