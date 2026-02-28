'use client'

import { MessageThread } from '@/components/message-thread'

interface SaleThreadProps {
  purchaseId: string
  sellerId: string
  buyerName: string | null
}

export function SaleThread({ purchaseId, sellerId, buyerName }: SaleThreadProps) {
  return (
    <MessageThread
      purchaseId={purchaseId}
      currentUserId={sellerId}
      otherPartyLabel={buyerName ?? 'Buyer'}
    />
  )
}
