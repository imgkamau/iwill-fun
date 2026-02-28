import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TagBadge } from '@/components/tag-badge'
import { ShareButton } from '@/components/share-button'
import { SellerBadge } from '@/components/seller-badge'

interface OfferCardProps {
  offer: {
    id: string
    title: string
    description: string
    price: number
    tags: string[]
    seller?: {
      name: string | null
      thumbsUpCount?: number
      totalFeedback?: number
    }
  }
  actions?: React.ReactNode
  showShare?: boolean
}

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(0)}`
}

export function OfferCard({ offer, actions, showShare = false }: OfferCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{offer.title}</CardTitle>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm font-semibold text-primary">
              {formatPrice(offer.price)}
            </span>
            {showShare && <ShareButton offer={offer} />}
          </div>
        </div>
        <div className="flex gap-1 flex-wrap">
          {offer.tags.map((tag) => (
            <TagBadge key={tag} tag={tag} />
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {offer.description}
        </p>
        {offer.seller && (
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs text-muted-foreground">
              by {offer.seller.name ? offer.seller.name.split(' ')[0] : 'Anonymous'}
            </p>
            {offer.seller.thumbsUpCount !== undefined && offer.seller.totalFeedback !== undefined && (
              <SellerBadge
                thumbsUpCount={offer.seller.thumbsUpCount}
                totalCount={offer.seller.totalFeedback}
              />
            )}
          </div>
        )}
        {actions && <div className="mt-auto pt-2">{actions}</div>}
      </CardContent>
    </Card>
  )
}
