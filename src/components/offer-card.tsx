import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface OfferCardProps {
  offer: {
    id: string
    title: string
    description: string
    price: number
    tags: string[]
    seller?: { name: string | null }
  }
  actions?: React.ReactNode
}

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(0)}`
}

export function OfferCard({ offer, actions }: OfferCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{offer.title}</CardTitle>
          <span className="text-sm font-semibold text-primary whitespace-nowrap">
            {formatPrice(offer.price)}
          </span>
        </div>
        <div className="flex gap-1 flex-wrap">
          {offer.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {offer.description}
        </p>
        {offer.seller && (
          <p className="text-xs text-muted-foreground">
            by {offer.seller.name ?? 'Anonymous'}
          </p>
        )}
        {actions && <div className="mt-auto pt-2">{actions}</div>}
      </CardContent>
    </Card>
  )
}
