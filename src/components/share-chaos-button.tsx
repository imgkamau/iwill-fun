'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'

interface ShareChaosButtonProps {
  captureRef: React.RefObject<HTMLDivElement | null>
  offerTitle: string
  amountPaid: number // cents
  tags: string[]
}

type Status = 'idle' | 'generating' | 'ready' | 'error'

const SHARE_LOADING = [
  'Summoning chaos clip...',
  'Rendering maximum drama...',
  'Praying this doesn\'t summon lawsuits...',
  'Applying meme filters...',
  'Bottling your chaos...',
  'Manifesting your legacy...',
]

const CONFETTI_COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bef', '#ff9a3c']

function createCompositeCanvas(
  cardCanvas: HTMLCanvasElement,
  amountPaid: number,
  _tags: string[]
): HTMLCanvasElement {
  const W = 1080
  const H = 1920
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // 1. Background
  ctx.fillStyle = '#09090b'
  ctx.fillRect(0, 0, W, H)

  // 2. Gradient overlay
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, 'rgba(139,92,246,0.2)')
  grad.addColorStop(1, 'rgba(236,72,153,0.2)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // 3. Confetti particles
  const rng = (() => {
    let seed = Date.now() % 2147483647
    return () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
  })()

  for (let i = 0; i < 100; i++) {
    const x = rng() * W
    const y = rng() * H
    const w = 8 + rng() * 24
    const h = 8 + rng() * 16
    const angle = rng() * Math.PI * 2
    const color = CONFETTI_COLORS[Math.floor(rng() * CONFETTI_COLORS.length)]

    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.fillStyle = color
    ctx.globalAlpha = 0.7 + rng() * 0.3
    ctx.fillRect(-w / 2, -h / 2, w, h)
    ctx.restore()
  }
  ctx.globalAlpha = 1

  // 4. Hook text (upper third)
  const dollars = (amountPaid / 100).toFixed(0)
  ctx.textAlign = 'center'

  // "$X" in gold
  ctx.fillStyle = '#ffd93d'
  ctx.font = 'bold 110px Arial, sans-serif'
  ctx.fillText(`$${dollars}`, W / 2, 320)

  // "I paid ___ blind"
  ctx.fillStyle = '#ffffff'
  ctx.font = '72px Arial, sans-serif'
  ctx.fillText(`I paid $${dollars} blind`, W / 2, 430)

  // "and got THIS 😂🏴"
  ctx.font = 'bold 80px Arial, sans-serif'
  ctx.fillText('and got THIS \u{1F602}\u{1F3F4}\u{200D}\u{2620}\u{FE0F}', W / 2, 540)

  // 5. Captured card — scale to fit ~880px wide, center at ~45% down
  const cardW = 880
  const cardH = (cardCanvas.height / cardCanvas.width) * cardW
  const cardX = (W - cardW) / 2
  const cardY = H * 0.32
  ctx.drawImage(cardCanvas, cardX, cardY, cardW, cardH)

  // 6. Vignette
  const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, W, H)

  // 7. Watermark
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = 'bold 42px Arial, sans-serif'
  ctx.fillText('Blind I Will Fun', W / 2, H - 110)

  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '36px Arial, sans-serif'
  ctx.fillText('snowrequest.com', W / 2, H - 60)

  return canvas
}

export function ShareChaosButton({ captureRef, offerTitle: _offerTitle, amountPaid, tags }: ShareChaosButtonProps) {
  const [status, setStatus] = useState<Status>('idle')
  const [assetUrl, setAssetUrl] = useState<string | null>(null)
  const [loadingMsg, setLoadingMsg] = useState(SHARE_LOADING[0])
  const [canShare, setCanShare] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const handleGenerate = useCallback(async () => {
    if (!captureRef.current) return

    // Clean up previous URL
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
      const html2canvas = (await import('html2canvas')).default
      const cardCanvas = await html2canvas(captureRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      })

      const compositeCanvas = createCompositeCanvas(cardCanvas, amountPaid, tags)

      const blob = await new Promise<Blob>((resolve, reject) => {
        compositeCanvas.toBlob((b) => {
          if (b) resolve(b)
          else reject(new Error('toBlob failed'))
        }, 'image/png')
      })

      const url = URL.createObjectURL(blob)
      setAssetUrl(url)

      // Check if native share with files is supported
      const file = new File([blob], `chaos-reveal-${Date.now()}.png`, { type: 'image/png' })
      const shareSupported = !!navigator.canShare?.({ files: [file] })
      setCanShare(shareSupported)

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
  }, [captureRef, amountPaid, tags, assetUrl])

  const handleShare = useCallback(async () => {
    if (!assetUrl) return
    try {
      const res = await fetch(assetUrl)
      const blob = await res.blob()
      const file = new File([blob], `chaos-reveal-${Date.now()}.png`, { type: 'image/png' })
      await navigator.share({
        files: [file],
        text: `I paid $${(amountPaid / 100).toFixed(0)} blind on snowrequest.com and got THIS 😂 #IWillFun`,
      })
    } catch {
      // user cancelled or not supported — no-op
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
        <img
          src={assetUrl}
          className="rounded-lg w-48 border border-border"
          alt="Your chaos"
        />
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
