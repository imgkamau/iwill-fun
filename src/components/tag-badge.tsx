import { TAG_META } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface TagBadgeProps {
  tag: string
  className?: string
}

export function TagBadge({ tag, className }: TagBadgeProps) {
  const meta = TAG_META[tag] ?? { emoji: '🎲', color: 'bg-gray-100 text-gray-800' }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium px-2 py-0.5 rounded-full',
        meta.color,
        className
      )}
    >
      {meta.emoji} {tag}
    </span>
  )
}
