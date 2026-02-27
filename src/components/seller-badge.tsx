interface SellerBadgeProps {
  thumbsUpCount: number
  totalCount: number
}

function getBadge(thumbsUp: number, total: number) {
  if (total < 3) return null
  const ratio = thumbsUp / total
  if (ratio >= 0.9 && total >= 5) return { label: 'Chaos King', stars: 5, emoji: '👑' }
  if (ratio >= 0.8) return { label: 'Fan Fave', stars: 4, emoji: '⭐' }
  if (ratio >= 0.65) return { label: 'Reliable Chaos', stars: 3, emoji: '✅' }
  return null
}

export function SellerBadge({ thumbsUpCount, totalCount }: SellerBadgeProps) {
  const badge = getBadge(thumbsUpCount, totalCount)
  if (!badge) return null

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
      {badge.emoji} {badge.label} {'★'.repeat(badge.stars)}
    </span>
  )
}
