'use client'

import { useState } from 'react'
import { useClaimStream } from '@/hooks/useStreamer'
import toast from 'react-hot-toast'

interface ClaimStreamButtonProps {
  streamId: bigint
  claimableAmount: string
  onSuccess?: () => void
}

export default function ClaimStreamButton({
  streamId,
  claimableAmount,
  onSuccess,
}: ClaimStreamButtonProps) {
  const { claimStream } = useClaimStream()
  const [isLoading, setIsLoading] = useState(false)

  const handleClaim = async () => {
    if (parseFloat(claimableAmount) <= 0) {
      toast.error('No claimable amount')
      return
    }

    setIsLoading(true)

    try {
      const hash = await claimStream(streamId)
      toast.success(`Claimed ${parseFloat(claimableAmount).toFixed(4)} mETH! TX: ${hash}`)
      onSuccess?.()
    } catch (error) {
      console.error('Error claiming stream:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to claim stream')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleClaim}
      disabled={isLoading || parseFloat(claimableAmount) <= 0}
      className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Claiming...' : `Claim ${parseFloat(claimableAmount).toFixed(4)} mETH`}
    </button>
  )
}
