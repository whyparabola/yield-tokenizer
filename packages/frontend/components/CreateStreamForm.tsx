'use client'

import{ useState } from 'react'
import { useAccount } from 'wagmi'
import { useCreateStream } from '@/hooks/useStreamer'
import { isValidAddress } from '@/lib/utils'
import toast from 'react-hot-toast'

type Step = 'input' | 'confirm' | 'pending'

export default function CreateStreamForm() {
  const {  isConnected } = useAccount()
  const { createStream } = useCreateStream()

  const [step, setStep] = useState<Step>('input')
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const [ratePerSecond, setRatePerSecond] = useState('')
  const [isSendingTx, setIsSendingTx] = useState(false)

  // Calculate annual yield for preview
  const annualYield = amount && ratePerSecond
    ? (parseFloat(ratePerSecond) * 365 * 24 * 60 * 60).toFixed(4)
    : '0'

  const isValidForm = () => {
    return (
      isConnected &&
      isValidAddress(recipient) &&
      parseFloat(amount) > 0 &&
      parseFloat(ratePerSecond) > 0
    )
  }

  const handleCreate = async () => {
    if (!isValidForm()) {
      toast.error('Please fill in all fields correctly')
      return
    }

    setStep('confirm')
  }

  const handleConfirm = async () => {
    setStep('pending')
    setIsSendingTx(true)

    try {
      const hash = await createStream(recipient, amount, ratePerSecond)
      toast.success(`Stream created! Transaction: ${hash}`)

      // Reset form
      setRecipient('')
      setAmount('')
      setRatePerSecond('')
      setStep('input')
    } catch (error) {
      console.error('Error creating stream:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create stream')
      setStep('confirm')
    } finally {
      setIsSendingTx(false)
    }
  }

  const handleCancel = () => {
    setStep('input')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <h1 className="text-2xl font-semibold text-slate-900">Create Yield Stream</h1>
          </div>
          <p className="text-sm text-slate-600">Stream your accrued yield continuously to any address</p>
        </div>

      {step === 'input' && (
        <div className="space-y-6">
          {!isConnected && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-amber-800">Wallet Not Connected</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Please connect your wallet to create a stream.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recipient Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Recipient Address
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors font-mono text-sm"
            />
            {recipient && !isValidAddress(recipient) && (
              <p className="text-red-500 text-sm mt-2">Invalid address</p>
            )}
            {recipient && isValidAddress(recipient) && (
              <p className="text-green-500 text-sm mt-2">✓ Valid address</p>
            )}
          </div>

          {/* Amount Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Stream Amount (mETH)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              step="0.001"
              min="0"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors"
            />
            <p className="text-sm text-slate-500 mt-2">
              Total amount to stream to recipient
            </p>
          </div>

          {/* Rate Per Second Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Rate Per Second (mETH/sec)
            </label>
            <input
              type="number"
              value={ratePerSecond}
              onChange={(e) => setRatePerSecond(e.target.value)}
              placeholder="0.0001"
              step="0.0001"
              min="0"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors"
            />
            <p className="text-sm text-slate-500 mt-2">
              Streaming rate per second
            </p>
          </div>

          {/* Preview Card */}
          {amount && ratePerSecond && parseFloat(amount) > 0 && parseFloat(ratePerSecond) > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <h3 className="text-lg font-medium text-slate-900">Stream Preview</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Total Amount</p>
                  <p className="font-semibold text-slate-900">{amount} mETH</p>
                </div>
                <div>
                  <p className="text-slate-500">Rate per Second</p>
                  <p className="font-semibold text-slate-900">{ratePerSecond} mETH/sec</p>
                </div>
                <div>
                  <p className="text-slate-500">Duration</p>
                  <p className="font-semibold text-slate-900">
                    {amount && ratePerSecond
                      ? `${(parseFloat(amount) / parseFloat(ratePerSecond) / 86400).toFixed(2)} days`
                      : '-'
                    }
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Annual Equivalent</p>
                  <p className="font-semibold text-slate-900">{annualYield} mETH</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={!isValidForm()}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Review Stream
          </button>

          {/* Info Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4 animate-fadeIn">
            <p className="text-sm text-amber-900 leading-relaxed">
              <strong>Note:</strong> You are the stream creator. The yield will be streamed to the recipient address at the specified rate per second. Ensure you have sufficient mETH balance for the total stream amount.
            </p>
          </div>
        </div>
      )}

      {step === 'confirm' && (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-xl font-semibold text-slate-900">Confirm Stream</h2>
            <p className="text-sm text-slate-600 mt-1">Review details before creating the stream</p>
          </div>

          {/* Confirmation Details */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Recipient Address</p>
                <p className="font-mono font-medium text-slate-900 break-all">{recipient}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                  <p className="text-xl font-semibold text-slate-900">{amount} mETH</p>
                </div>

                <div>
                  <p className="text-sm text-slate-500 mb-1">Rate per Second</p>
                  <p className="text-xl font-semibold text-slate-900">{ratePerSecond} mETH/sec</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-500 mb-1">Duration</p>
                <p className="text-lg font-semibold text-slate-900">
                  {amount && ratePerSecond
                    ? `${(parseFloat(amount) / parseFloat(ratePerSecond) / 86400).toFixed(2)} days`
                    : '-'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-red-800">Important Warning</p>
                <p className="text-sm text-red-700 mt-1">
                  Once created, this stream cannot be canceled. Please verify all details carefully.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCancel}
              disabled={isSendingTx}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back
            </button>
            <button
              onClick={handleConfirm}
              disabled={isSendingTx}
              className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSendingTx ? 'Creating...' : 'Create Stream'}
            </button>
          </div>
        </div>
      )}

      {step === 'pending' && (
        <div className="flex flex-col items-center justify-center py-12 gap-4 animate-fadeIn">
          <div className="animate-spin w-16 h-16 border-t-4 border-b-4 border-purple-500 rounded-full"></div>
          <p className="text-xl font-semibold text-gray-900">Creating Stream...</p>
          <p className="text-sm text-gray-600 text-center">Please confirm the transaction in your wallet. This may take a few moments.</p>
        </div>
      )}
      </div>
    </div>
    
  )
}