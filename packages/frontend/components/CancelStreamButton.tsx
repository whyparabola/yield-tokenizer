'use client'

import { useState } from 'react'
import { useCancelStream } from '@/hooks/useStreamer'
import toast from 'react-hot-toast'

interface CancelStreamButtonProps {
  streamId: bigint
  onSuccess?: () => void
  variant?: 'primary' | 'danger'
}

export default function CancelStreamButton({
  streamId,
  onSuccess,
  variant = 'danger',
}: CancelStreamButtonProps) {
  const { cancelStream } = useCancelStream()
  const [isLoading, setIsLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleCancel = async () => {
    setIsLoading(true)

    try {
      const hash = await cancelStream(streamId)
      toast.success(`Stream canceled! TX: ${hash}`)
      setShowConfirm(false)
      onSuccess?.()
    } catch (error) {
      console.error('Error canceling stream:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to cancel stream')
    } finally {
      setIsLoading(false)
    }
  }

  if (showConfirm) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-3">
        <p className="text-sm text-red-900 font-semibold">
          Are you sure? This action cannot be undone.
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setShowConfirm(false)}
            disabled={isLoading}
            className="btn border border-gray-300 text-gray-700 hover:bg-gray-50 flex-1 text-sm"
          >
            Keep Stream
          </button>
          <button
            onClick={handleCancel}
            disabled={isLoading}
            className="btn bg-red-600 hover:bg-red-700 text-white flex-1 text-sm"
          >
            {isLoading ? 'Canceling...' : 'Cancel Stream'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      disabled={isLoading}
      className={`btn w-full text-sm ${
        variant === 'danger'
          ? 'bg-red-600 hover:bg-red-700 text-white'
          : 'btn-primary'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {isLoading ? 'Processing...' : 'Cancel Stream'}
    </button>
  )
}
