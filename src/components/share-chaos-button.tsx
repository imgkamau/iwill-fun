'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'

interface ShareChaosButtonProps {
  offerTitle: string
  amountPaid: number
  tags: string[]
  description: string
  sellerName: string
}

type Status = 'idle' | 'generating' | 'ready' | 'error'

const SHARE_LOADING = [
  'Summoning chaos clip...',
  'Rendering maximum drama...',
  "Praying this doesn't summon lawsuits...",
  'Applying meme filters...',
  'Bottling your chaos...',
  'Manifesting your legacy...',
]

const CONFETTI_COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bef', '#ff9a3c']

const TAG_BG: Record<string, string> = {
  comedy: '#f59e0b',
  tech: '#3b82f6',
  art: '#ec4899',
  music: '#a78bfa',
  food: '#f97316',
  writing: '#10b981',
  design: '#06b6d4',
  fitness: '#ef4444',
  business: '#8b5cf6',
  other: '#6b7280',
}

function tagColor(tag: string): string {
  if (TAG_BG[tag.toLowerCase()]) return TAG_BG[tag.toLowerCase()]
  let h = 0
  for (const c of tag) h = (h * 31 + c.charCodeAt(0)) & 0xffffffff
  return `hsl(${Math.abs(h) % 360}, 65%, 50%)`
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) {
      current = test
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function buildCanvas(
  offerTitle: string,
  amountPaid: number,
  tags: string[],
  description: string,
  sellerName: string,
): HTMLCanvasElement {
  const W = 1080
  const H = 1920
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // 1. Dark background
  ctx.fillStyle = '#09090b'
  ctx.fillRect(0, 0, W, H)

  // 2. Purple-pink radial glow
  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, W * 0.72)
  glow.addColorStop(0, 'rgba(139,92,246,0.28)')
  glow.addColorStop(0.55, 'rgba(236,72,153,0.12)')
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // 3. Confetti (fixed seed so it's stable across regenerates)
  let seed = 98765
  const rng = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let i = 0; i < 130; i++) {
    ctx.save()
    ctx.translate(rng() * W, rng() * H)
    ctx.rotate(rng() * Math.PI * 2)
    ctx.fillStyle = CONFETTI_COLORS[Math.floor(rng() * CONFETTI_COLORS.length)]
    ctx.globalAlpha = 0.55 + rng() * 0.45
    ctx.fillRect(-(4 + rng() * 12), -(3 + rng() * 7), 8 + rng() * 24, 6 + rng() * 14)
    ctx.restore()
  }
  ctx.globalAlpha = 1

  // 4. Hook text
  const free = amountPaid === 0
  const dollars = free ? 'FREE' : `$${(amountPaid / 100).toFixed(0)}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  ctx.font = '96px Arial, sans-serif'
  ctx.fillText('🎉', W / 2, 230)

  ctx.fillStyle = '#ffd93d'
  ctx.font = 'bold 128px Arial, sans-serif'
  ctx.fillText(dollars, W / 2, 380)

  ctx.fillStyle = '#ffffff'
  ctx.font = '64px Arial, sans-serif'
  ctx.fillText(free ? 'I went in completely blind' : `I paid ${dollars} blind`, W / 2, 476)

  ctx.font = 'bold 70px Arial, sans-serif'
  ctx.fillText('and got THIS \u{1F602}\u{1F3F4}\u{200D}\u{2620}\u{FE0F}', W / 2, 572)

  // 5. White card — measure content first to size it correctly
  const cX = 80
  const cPad = 58
  const cW = W - cX * 2
  const innerW = cW - cPad * 2

  ctx.font = 'bold 56px Arial, sans-serif'
  const titleLines = wrapText(ctx, offerTitle, innerW).slice(0, 3)
  const titleH = titleLines.length * 68

  ctx.font = '36px Arial, sans-serif'
  const descLines = description ? wrapText(ctx, description, innerW).slice(0, 4) : []
  const descH = descLines.length * 50

  const tagRowH = tags.length > 0 ? 52 + 18 : 0
  const sellerH = 44 + 16

  const cH = cPad + titleH + 24 + tagRowH + sellerH + (descH > 0 ? 12 + descH : 0) + cPad

  const cY = 626

  // Card shadow
  ctx.save()
  ctx.shadowColor = 'rgba(139,92,246,0.45)'
  ctx.shadowBlur = 48
  ctx.shadowOffsetY = 12
  pill(ctx, cX, cY, cW, cH, 32)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()

  // Title
  let cy = cY + cPad
  ctx.fillStyle = '#0d0d0d'
  ctx.font = 'bold 56px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (let i = 0; i < titleLines.length; i++) {
    let line = titleLines[i]
    if (i === 2 && titleLines.length === 3 && wrapText(ctx, offerTitle, innerW).length > 3) {
      line = line.replace(/\W*\w*$/, '…')
    }
    ctx.fillText(line, W / 2, cy)
    cy += 68
  }
  cy += 24

  // Tags
  if (tags.length > 0) {
    ctx.font = 'bold 28px Arial, sans-serif'
    ctx.textBaseline = 'middle'
    const pillH = 52
    const pillGap = 10
    const pillWidths = tags.map(t => ctx.measureText(t).width + 36)
    const totalW = pillWidths.reduce((a, b) => a + b, 0) + pillGap * (tags.length - 1)
    let tx = W / 2 - totalW / 2
    for (let i = 0; i < tags.length; i++) {
      const pw = pillWidths[i]
      pill(ctx, tx, cy, pw, pillH, pillH / 2)
      ctx.fillStyle = tagColor(tags[i])
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.textAlign = 'center'
      ctx.fillText(tags[i], tx + pw / 2, cy + pillH / 2)
      tx += pw + pillGap
    }
    cy += pillH + 18
    ctx.textBaseline = 'top'
  }

  // Seller
  ctx.fillStyle = '#9ca3af'
  ctx.font = '36px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText(`by ${sellerName}`, W / 2, cy)
  cy += sellerH

  // Description
  if (descLines.length > 0) {
    cy += 12
    ctx.fillStyle = '#374151'
    ctx.font = '36px Arial, sans-serif'
    for (let i = 0; i < descLines.length; i++) {
      let line = descLines[i]
      if (i === 3 && descLines.length > 4) line = line.replace(/\W*\w*$/, '…')
      ctx.fillText(line, W / 2, cy)
      cy += 50
    }
  }

  // 6. Vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.26, W / 2, H / 2, H * 0.78)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(0,0,0,0.52)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, W, H)

  // 7. Watermark
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = 'bold 42px Arial, sans-serif'
  ctx.fillText('Blind I Will Fun', W / 2, H - 108)
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '36px Arial, sans-serif'
  ctx.fillText('snowrequest.com', W / 2, H - 58)

  return canvas
}

export function ShareChaosButton({
  offerTitle,
  amountPaid,
  tags,
  description,
  sellerName,
}: ShareChaosButtonProps) {
  const [status, setStatus] = useState<Status>('idle')
  const [assetUrl, setAssetUrl] = useState<string | null>(null)
  const [loadingMsg, setLoadingMsg] = useState(SHARE_LOADING[0])
  const [canShare, setCanShare] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const handleGenerate = useCallback(async () => {
    if (assetUrl) {
      URL.revokeObjectURL(assetUrl)
      setAssetUrl(null)
    }

    setStatus('generating')
    setLoadingMsg(SHARE_LOADING[0])

    let msgIdx = 0
    intervalRef.current = setInterval(() => {
      msgIdx = (msgIdx + 1) % SHARE_LOADING.length
      setLoadingMsg(SHARE_LOADING[msgIdx])
    }, 700)

    try {
      const canvas = buildCanvas(offerTitle, amountPaid, tags, description, sellerName)

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
      })

      const url = URL.createObjectURL(blob)
      setAssetUrl(url)

      const file = new File([blob], `chaos-reveal-${Date.now()}.png`, { type: 'image/png' })
      setCanShare(!!navigator.canShare?.({ files: [file] }))
      setStatus('ready')
    } catch (err) {
      console.error('Share chaos error:', err)
      setStatus('error')
    } finally {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [offerTitle, amountPaid, tags, description, sellerName, assetUrl])

  const handleShare = useCallback(async () => {
    if (!assetUrl) return
    try {
      const res = await fetch(assetUrl)
      const blob = await res.blob()
      const file = new File([blob], `chaos-reveal-${Date.now()}.png`, { type: 'image/png' })
      await navigator.share({
        files: [file],
        text: amountPaid === 0
          ? `I got a free blind surprise on snowrequest.com and it was THIS 😂 #IWillFun`
          : `I paid $${(amountPaid / 100).toFixed(0)} blind on snowrequest.com and got THIS 😂 #IWillFun`,
      })
    } catch {
      // user cancelled or not supported
    }
  }, [assetUrl, amountPaid])

  if (status === 'idle') {
    return (
      <Button variant="outline" onClick={handleGenerate}>
        🎬 Share your chaos
      </Button>
    )
  }

  if (status === 'generating') {
    return (
      <Button variant="outline" disabled>
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
        {loadingMsg}
      </Button>
    )
  }

  if (status === 'ready' && assetUrl) {
    return (
      <div className="flex flex-col items-center gap-3">
        <img src={assetUrl} className="rounded-lg w-48 border border-border" alt="Your chaos" />
        <p className="text-sm text-green-500 font-semibold">
          Chaos ready! Post it and tag @IWillFunApp 🔥
        </p>
        <div className="flex gap-2 flex-wrap justify-center">
          <a href={assetUrl} download={`chaos-reveal-${Date.now()}.png`}>
            <Button>Download image</Button>
          </a>
          {canShare && (
            <Button variant="outline" onClick={handleShare}>
              Share now
            </Button>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={handleGenerate}>
          Regenerate
        </Button>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <p className="text-destructive text-sm">
        Couldn&apos;t generate image. Try screenshotting manually.
      </p>
    )
  }

  return null
}
