'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface DashboardOfferActionsProps {
  offerId: string
  isActive: boolean
}

export function DashboardOfferActions({ offerId, isActive }: DashboardOfferActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggleActive() {
    setLoading(true)
    await fetch(`/api/offers/${offerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !isActive }),
    })
    router.refresh()
    setLoading(false)
  }

  async function handleDelete() {
    if (!confirm('Delete this offer? This cannot be undone.')) return
    setLoading(true)
    await fetch(`/api/offers/${offerId}`, { method: 'DELETE' })
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant="outline" asChild>
        <Link href={`/dashboard/offers/${offerId}/edit`}>Edit</Link>
      </Button>
      <Button size="sm" variant="outline" onClick={toggleActive} disabled={loading}>
        {isActive ? 'Deactivate' : 'Activate'}
      </Button>
      <Button size="sm" variant="destructive" onClick={handleDelete} disabled={loading}>
        Delete
      </Button>
    </div>
  )
}
