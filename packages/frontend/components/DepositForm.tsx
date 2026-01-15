'use client'

import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { parseEther, Address } from 'viem'
import toast from 'react-hot-toast'
import { CONTRACTS, METH_ABI, VAULT_ABI } from '@/lib/contracts'

interface DepositFormProps {
  onSuccess?: () => void
}

export default function DepositForm({ onSuccess }: DepositFormProps) {
  const { address, isConnected } = useAccount()
  const [amount, setAmount] = useState('')
  const [step, setStep] = useState<'input' | 'approve' | 'deposit'>('input')
  const [isApproving, setIsApproving] = useState(false)
  const [isDepositing, setIsDepositing] = useState(false)
  const [txHash, setTxHash] = useState<string>()

  const { writeContractAsync: approve } = useWriteContract()
  const { writeContractAsync: deposit } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}`,
  })

  // Check current allowance
  const { data: currentAllowance } = useReadContract({
    address: CONTRACTS.METH as Address,
    abi: METH_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACTS.VAULT as Address] : undefined,
    query: {
      enabled: !!address,
    },
  })

  const handleApprove = async () => {
    if (!amount || !address) {
      toast.error('Please enter an amount')
      return
    }

    try {
      setIsApproving(true)
      const amountWei = parseEther(amount)

      const hash = await approve({
        address: CONTRACTS.METH as Address,
        abi: METH_ABI,
        functionName: 'approve',
        args: [CONTRACTS.VAULT as Address, amountWei]

      })

      setTxHash(hash)
      toast.success('Approval submitted!')
      setStep('deposit')
    } catch (error) {
      toast.error('Approval failed')
      console.error(error)
    } finally {
      setIsApproving(false)
    }
  }

  const handleContinue = () => {
    if (!amount || !address) {
      toast.error('Please enter an amount')
      return
    }

    const amountWei = parseEther(amount)
    const allowance = currentAllowance ? BigInt(currentAllowance.toString()) : 0n

    // Check if we already have sufficient allowance
    if (allowance >= amountWei) {
      setStep('deposit')
    } else {
      handleApprove()
    }
  }

  const handleDeposit = async () => {
    if (!amount || !address) {
      toast.error('Please enter an amount')
      return
    }

    try {
      setIsDepositing(true)
      const amountWei = parseEther(amount)

      const hash = await deposit({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'deposit',
        args: [amountWei, address],
        // gas: BigInt(400000)
      })

      setTxHash(hash)
      toast.success('Deposit submitted!')

      // Reset form
      setTimeout(() => {
        setAmount('')
        setStep('input')
        onSuccess?.()
      }, 2000)
    } catch (error) {
      toast.error('Deposit failed')
      console.error(error)
    } finally {
      setIsDepositing(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="card text-center">
        <p className="text-gray-600">Please connect your wallet to deposit</p>
      </div>
    )
  }

  return (
    <div className="py-6 md:py-12 animate-fadeIn">
      <div className="card max-w-lg mx-auto p-6 md:p-8 border border-gray-200">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">Deposit mETH</h2>

        {step === 'input' && (
          <div className="space-y-5">
            {/* Warning if no mETH balance */}
            {!isConnected && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md animate-fadeIn">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      <strong>No wallet connected!</strong>
                    </p>
                    <p className="text-xs text-yellow-600 mt-1">
                      Please connect your wallet to deposit mETH.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="label">Amount (mETH)</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="input text-lg py-3"
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum: 0.001 mETH
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 animate-fadeIn">
              <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V9l-4 4m4 4l4-4m-4 4v2m-6-4H4a2 2 0 01-2-2V6a2 2 0 012-2h16a2 2 0 012 2v8a2 2 0 01-2 2h-4" />
                </svg>
                How deposits work:
              </h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>You approve the vault to spend your mETH.</li>
                <li>You deposit mETH and receive yMETH shares.</li>
                <li>Your shares earn yield continuously.</li>
                <li>Withdraw anytime to recover mETH + yield.</li>
              </ul>
            </div>

            <button
              onClick={handleContinue}
              disabled={!amount || isApproving || !isConnected}
              className="btn-primary w-full py-3 text-lg transform hover:scale-105 transition-all duration-300"
            >
              {isApproving ? 'Approving...' : 'Continue'}
            </button>
          </div>
        )}

        {step === 'approve' && (
          <div className="space-y-5 text-center animate-fadeIn">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5">
              <p className="text-lg text-yellow-800 font-medium flex items-center justify-center gap-2">
                <span className="loading"></span> Waiting for approval confirmation...
              </p>
              <p className="text-sm text-yellow-700 mt-2">Please confirm the transaction in your wallet.</p>
            </div>
            <button disabled className="btn-secondary w-full py-3 text-lg opacity-60 cursor-not-allowed">
              Processing...
            </button>
          </div>
        )}

        {step === 'deposit' && (
          <div className="space-y-5 text-center animate-fadeIn">
            <div className="bg-green-50 border border-green-200 rounded-lg p-5">
              <p className="text-lg text-green-800 font-medium flex items-center justify-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Approval confirmed! Ready to deposit {amount} mETH
              </p>
            </div>

            <button
              onClick={handleDeposit}
              disabled={isDepositing || isConfirming}
              className="btn-primary w-full py-3 text-lg transform hover:scale-105 transition-all duration-300"
            >
              {isDepositing || isConfirming ? 'Depositing...' : 'Confirm Deposit'}
            </button>

            <button
              onClick={() => setStep('input')}
              disabled={isDepositing || isConfirming}
              className="btn-secondary w-full py-3 text-lg mt-3"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
