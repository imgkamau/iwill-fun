'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Message {
  id: string
  content: string
  createdAt: string
  sender: { id: string; name: string | null }
}

interface MessageThreadProps {
  purchaseId: string
  currentUserId: string
  otherPartyLabel?: string
}

export function MessageThread({ purchaseId, currentUserId, otherPartyLabel = 'Seller' }: MessageThreadProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const fetchMessages = useCallback(async () => {
    const res = await fetch(`/api/messages?purchaseId=${purchaseId}`)
    if (res.ok) setMessages(await res.json())
  }, [purchaseId])

  useEffect(() => {
    fetchMessages()
    const interval = setInterval(fetchMessages, 5000)
    return () => clearInterval(interval)
  }, [fetchMessages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text) return
    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purchaseId, content: text }),
      })
      if (res.ok) {
        setInput('')
        await fetchMessages()
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold">Messages</p>
      <div className="flex flex-col gap-2 min-h-[120px] max-h-72 overflow-y-auto border rounded-xl p-3 bg-muted/20">
        {messages.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center m-auto">
            No messages yet — kick things off!
          </p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender.id === currentUserId
            return (
              <div key={msg.id} className={`flex flex-col gap-0.5 ${isMe ? 'items-end' : 'items-start'}`}>
                <span className="text-xs text-muted-foreground px-1">
                  {isMe ? 'You' : (msg.sender.name ?? otherPartyLabel)}
                </span>
                <div className={`px-3 py-2 rounded-2xl text-sm max-w-[80%] break-words ${
                  isMe
                    ? 'bg-primary text-primary-foreground rounded-tr-sm'
                    : 'bg-muted rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="Type a message..."
          disabled={sending}
          className="text-sm"
        />
        <Button size="sm" onClick={send} disabled={sending || !input.trim()}>
          Send
        </Button>
      </div>
    </div>
  )
}
