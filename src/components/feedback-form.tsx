'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface FeedbackFormProps {
  purchaseId: string
  offerTitle: string
}

export function FeedbackForm({ purchaseId, offerTitle }: FeedbackFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const [thumbsUp, setThumbsUp] = useState<boolean | null>(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (thumbsUp === null) return
    setLoading(true)
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purchaseId, thumbsUp, comment: comment.trim() || undefined }),
      })
      setSubmitted(true)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-4 text-muted-foreground text-sm">
        {thumbsUp ? '🙏 Thanks! Your chaos has been logged.' : '😬 Noted. The chaos gods hear you.'}
      </div>
    )
  }

  return (
    <div className="border rounded-lg p-4 flex flex-col gap-3 bg-muted/30">
      <p className="text-sm font-medium">How was it? Rate your chaos:</p>
      <div className="flex gap-3">
        <button
          onClick={() => setThumbsUp(true)}
          className={`text-2xl transition-transform hover:scale-125 ${thumbsUp === true ? 'scale-125' : 'opacity-50'}`}
        >
          👍
        </button>
        <button
          onClick={() => setThumbsUp(false)}
          className={`text-2xl transition-transform hover:scale-125 ${thumbsUp === false ? 'scale-125' : 'opacity-50'}`}
        >
          👎
        </button>
      </div>
      {thumbsUp !== null && (
        <>
          <Textarea
            placeholder={thumbsUp
              ? `Tell us what happened with "${offerTitle}" (optional, shown anonymously on the homepage)`
              : 'What went wrong? (optional)'}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={280}
            rows={2}
            className="text-sm resize-none"
          />
          <Button size="sm" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit'}
          </Button>
        </>
      )}
    </div>
  )
}
