'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface ShareButtonProps {
  offer: {
    title: string
    price: number
    tags: string[]
  }
  variant?: 'icon' | 'full'
}

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(0)}`
}

function buildCaption(offer: ShareButtonProps['offer'], appUrl: string) {
  const price = formatPrice(offer.price)
  return `Someone on I Will Fun will "${offer.title}" blind for ${price} 👀\n\nDare you? ${appUrl}/browse #BlindFavor #IWillFun`
}

export function ShareButton({ offer, variant = 'icon' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://iwill.fun'
  const caption = buildCaption(offer, appUrl)

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ text: caption, url: `${appUrl}/browse` })
        return
      } catch {
        // fall through to clipboard
      }
    }
    await navigator.clipboard.writeText(caption)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleShare}
        title="Share this offer"
        className="text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        {copied ? '✅' : '↗️'}
      </button>
    )
  }

  return (
    <Button size="sm" variant="outline" onClick={handleShare}>
      {copied ? 'Copied!' : '↗ Share'}
    </Button>
  )
}
