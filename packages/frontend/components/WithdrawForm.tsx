'use client'

import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract } from 'wagmi'
import { parseEther, formatEther, Address } from 'viem'
import toast from 'react-hot-toast'
import { CONTRACTS, VAULT_ABI } from '@/lib/contracts'

interface WithdrawFormProps {
  onSuccess?: () => void
}

export default function WithdrawForm({ onSuccess }: WithdrawFormProps) {
  const { address, isConnected } = useAccount()
  const [amount, setAmount] = useState('')
  const [isWithdrawing, setIsWithdrawing] = useState(false)

  const { data: balance } = useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'balanceOf',
    args: [address || '0x'],
    query: {
      enabled: !!address && isConnected,
    },
  })

  const { data: accruedYield } = useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'getAccruedYield',
    args: [address || '0x'],
    query: {
      enabled: !!address && isConnected,
    },
  })

  const { writeContractAsync: withdraw } = useWriteContract()
  const { writeContractAsync: withdrawAll } = useWriteContract()

  const handleWithdraw = async () => {
    if (!amount || !address) {
      toast.error('Please enter an amount')
      return
    }

    try {
      setIsWithdrawing(true)
      const amountWei = parseEther(amount)

      const hash = await withdraw({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'withdraw',
        args: [amountWei, address, address],
      })

      toast.success('Withdrawal submitted!')

      setTimeout(() => {
        setAmount('')
        onSuccess?.()
      }, 2000)
    } catch (error) {
      toast.error('Withdrawal failed')
      console.error(error)
    } finally {
      setIsWithdrawing(false)
    }
  }

  const handleWithdrawAll = async () => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    try {
      setIsWithdrawing(true)

      const hash = await withdrawAll({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'withdrawAll',
        args: [address],
      })

      toast.success('Withdraw All submitted! This will claim all yield and withdraw everything.')

      setTimeout(() => {
        setAmount('')
        onSuccess?.()
      }, 2000)
    } catch (error) {
      toast.error('Withdraw All failed')
      console.error(error)
    } finally {
      setIsWithdrawing(false)
    }
  }

  const balanceFormatted = balance ? formatEther(balance as bigint) : '0'
  const yieldFormatted = accruedYield ? formatEther(accruedYield as bigint) : '0'
  const maxAmount = parseFloat(balanceFormatted)
  const hasYield = parseFloat(yieldFormatted) > 0

  if (!isConnected) {
    return (
      <div className="card text-center">
        <p className="text-gray-600">Please connect your wallet</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">Withdraw</h1>
          <p className="text-sm text-slate-600 mt-1">Withdraw your yMETH shares from the vault</p>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-700">Amount (yMETH)</label>
              <button
                onClick={() => setAmount(balanceFormatted)}
                className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
              >
                Max: {parseFloat(balanceFormatted).toFixed(4)}
              </button>
            </div>
            <input
              type="number"
              min="0"
              max={maxAmount}
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors"
            />
          </div>

          {hasYield && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-amber-800">Yield Warning</p>
                  <p className="text-sm text-amber-700 mt-1">
                    You have <span className="font-semibold">{parseFloat(yieldFormatted).toFixed(4)} mETH</span> in accrued yield.
                    Regular withdrawal will NOT include this yield.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-700">
              <p className="mb-1">You will receive approximately:</p>
              <p className="font-semibold text-slate-900">
                {parseFloat(amount || '0').toFixed(4)} mETH
              </p>
              <p className="text-xs text-slate-500 mt-1">Does NOT include accrued yield</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleWithdraw}
              disabled={!amount || isWithdrawing || maxAmount === 0}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isWithdrawing ? 'Withdrawing...' : 'Withdraw Amount'}
            </button>

            <button
              onClick={handleWithdrawAll}
              disabled={isWithdrawing || maxAmount === 0}
              className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isWithdrawing ? 'Withdrawing...' : `Withdraw All${hasYield ? ` (${(parseFloat(balanceFormatted) + parseFloat(yieldFormatted)).toFixed(4)})` : ''}`}
            </button>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-emerald-800">Pro Tip</p>
                <p className="text-sm text-emerald-700 mt-1">
                  "Withdraw All" automatically claims your accrued yield and withdraws everything in one transaction.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
