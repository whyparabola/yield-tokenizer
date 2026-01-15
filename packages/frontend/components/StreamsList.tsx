'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useUserStreams, useStreamDetails, useClaimableAmount } from '@/hooks/useStreamer'
import { formatAddress, formatDate } from '@/lib/utils'
import { formatEther } from 'viem'
import ClaimStreamButton from './ClaimStreamButton'
import CancelStreamButton from './CancelStreamButton'
import { ListSkeleton } from './LoadingSkeleton'

interface StreamCardProps {
  streamId: bigint
  onViewDetails: (streamId: bigint) => void
}

function StreamCard({ streamId, onViewDetails }: StreamCardProps) {
  const { data: stream } = useStreamDetails(streamId)
  const { data: claimable } = useClaimableAmount(streamId)

  if (!stream) {
    return (
      <div className="bg-gray-100 rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-4 w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
      </div>
    )
  }

  const [sender, recipient, ratePerSecond, startTime, lastClaimTime, balance, active] = stream as [string, string, bigint, bigint, bigint, bigint, boolean]
  const claimableAmount = claimable ? formatEther(claimable) : '0'

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
            <span className={`text-xs font-medium ${active ? 'text-emerald-700' : 'text-red-700'}`}>
              {active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <p className="text-sm text-slate-500 mb-1">Recipient</p>
          <p className="font-mono font-medium text-slate-900 break-all text-sm">{formatAddress(recipient)}</p>
        </div>
        <button
          onClick={() => onViewDetails(streamId)}
          className="text-slate-500 hover:text-slate-700 font-medium text-sm flex-shrink-0 ml-4"
        >
          Details →
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Total Amount</p>
          <p className="font-semibold text-slate-900">{formatEther(balance)}</p>
          <p className="text-xs text-slate-400">mETH</p>
        </div>

        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Claimable</p>
          <p className="font-semibold text-emerald-600">{parseFloat(claimableAmount).toFixed(4)}</p>
          <p className="text-xs text-slate-400">mETH</p>
        </div>

        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Rate</p>
          <p className="font-semibold text-slate-900">{formatEther(ratePerSecond)}</p>
          <p className="text-xs text-slate-400">mETH/sec</p>
        </div>
      </div>

      <div className="text-xs text-slate-500">
        Started {formatDate(Number(startTime) * 1000)}
      </div>
    </div>
  )
}

export default function StreamsList() {
  const { data: streamIds, isLoading } = useUserStreams()
  const [selectedStreamId, setSelectedStreamId] = useState<bigint | null>(null)

  console.log({streamIds})

  if (isLoading) {
    return (
      <div className="card p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6">My Yield Streams</h2>
        <ListSkeleton items={3} />
      </div>
    )
  }

  const streams = streamIds as bigint[] | undefined

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Yield Streams</h1>
            <p className="text-sm text-slate-600 mt-1">
              {streams && streams.length > 0
                ? `${streams.length} active stream${streams.length === 1 ? '' : 's'}`
                : 'No active streams yet'}
            </p>
          </div>
          <Link
            href="/create-stream"
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-4 rounded-md transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            Create Stream
          </Link>
        </div>

        {!streams || streams.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-12 text-center">
            <div className="mb-6">
              <svg className="w-16 h-16 text-slate-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <h3 className="text-lg font-medium text-slate-900 mb-2">No active streams</h3>
              <p className="text-slate-600 max-w-sm mx-auto">
                Create a stream to continuously distribute your accrued yield to any address.
              </p>
            </div>
            <Link
              href="/create-stream"
              className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-6 rounded-md transition-colors inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
              Create Your First Stream
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {streams.map((streamId) => (
              <StreamCard
                key={streamId.toString()}
                streamId={streamId}
                onViewDetails={setSelectedStreamId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedStreamId !== null && (
        <StreamDetailsModal
          streamId={selectedStreamId}
          onClose={() => setSelectedStreamId(null)}
        />
      )}
    </div>
  )
}

function StreamDetailsModal({
  streamId,
  onClose,
}: {
  streamId: bigint
  onClose: () => void
}) {
  const { data: stream } = useStreamDetails(streamId)
  const { data: claimable } = useClaimableAmount(streamId)

  if (!stream) {
    return null
  }

  const [sender, recipient, ratePerSecond, startTime, lastClaimTime, balance, active] = stream as [string, string, bigint, bigint, bigint, bigint, boolean]
  const claimableAmount = claimable ? formatEther(claimable) : '0'
  const durationSeconds = balance && ratePerSecond
    ? Number(balance) / Number(ratePerSecond)
    : 0

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
      <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Stream Details</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Stream ID */}
          <div>
            <p className="text-sm text-slate-500 mb-2">Stream ID</p>
            <p className="font-mono bg-slate-50 border border-slate-200 px-3 py-2 rounded-md text-sm break-all select-all">
              {streamId.toString()}
            </p>
          </div>

          {/* Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-500 mb-2">Sender</p>
              <p className="font-mono bg-slate-50 border border-slate-200 px-3 py-2 rounded-md text-sm break-all select-all">
                {sender}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-2">Recipient</p>
              <p className="font-mono bg-slate-50 border border-slate-200 px-3 py-2 rounded-md text-sm break-all select-all">
                {recipient}
              </p>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
            <span className={`text-sm font-medium ${active ? 'text-emerald-700' : 'text-red-700'}`}>
              {active ? 'Active' : 'Inactive'}
            </span>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm text-slate-500">Total Amount</p>
                  <p className="font-semibold text-slate-900">{formatEther(balance)} mETH</p>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <div>
                  <p className="text-sm text-slate-500">Claimable Now</p>
                  <p className="font-semibold text-emerald-700">{parseFloat(claimableAmount).toFixed(4)} mETH</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <div>
                  <p className="text-sm text-slate-500">Rate per Second</p>
                  <p className="font-semibold text-slate-900">{formatEther(ratePerSecond)} mETH/sec</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm text-slate-500">Duration</p>
                  <p className="font-semibold text-slate-900">{(durationSeconds / 86400).toFixed(2)} days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-medium text-slate-900">Timeline</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Started</span>
                <span className="text-sm font-mono text-slate-900 font-medium">
                  {formatDate(Number(startTime) * 1000)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Last Claim</span>
                <span className="text-sm font-mono text-slate-900 font-medium">
                  {formatDate(Number(lastClaimTime) * 1000)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                <span className="text-sm text-slate-600">Estimated End</span>
                <span className="text-sm font-mono text-slate-900 font-medium">
                  {formatDate((Number(startTime) + durationSeconds) * 1000)}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-6 border-t border-slate-200">
            <ClaimStreamButton
              streamId={streamId}
              claimableAmount={claimableAmount}
              onSuccess={onClose}
            />
            <CancelStreamButton streamId={streamId} onSuccess={onClose} variant="danger" />
          </div>
        </div>
      </div>
    </div>
  )
}