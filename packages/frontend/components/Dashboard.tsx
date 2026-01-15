'use client'

import React, { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { formatEther, parseEther, Address } from 'viem'
import { Modal } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { CONTRACTS, VAULT_ABI, METH_ABI, ORACLE_ABI } from '@/lib/contracts'

export default function Dashboard() {
  const { address, isConnected } = useAccount()
  const [depositModalOpen, setDepositModalOpen] = useState(false)
  const [streamModalOpen, setStreamModalOpen] = useState(false)
  const [depositAmount, setDepositAmount] = useState('')
  const [streamRecipient, setStreamRecipient] = useState('')
  const [streamRate, setStreamRate] = useState('')
  const [depositStep, setDepositStep] = useState<'input' | 'approve' | 'deposit'>('input')
  const [streamAmount, setStreamAmount] = useState('')

  // Read contract data with polling and refetch capabilities
  const { data: mETHBalance, refetch: refetchMETHBalance } = useReadContract({
    address: CONTRACTS.METH as Address,
    abi: METH_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 10000, // Refetch every 10 seconds
    }
  })

  const { data: yMETHBalance, refetch: refetchYMETHBalance } = useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 10000,
    }
  })

  const { data: accruedYield, refetch: refetchYield } = useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'getAccruedYield',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 10000,
    }
  })

  const { data: exchangeRate, refetch: refetchExchangeRate } = useReadContract({
    address: CONTRACTS.ORACLE as Address,
    abi: ORACLE_ABI,
    functionName: 'getExchangeRate',
    query: {
      refetchInterval: 30000, // Refetch every 30 seconds (exchange rate changes less frequently)
    }
  })

  const { data: totalAssets, refetch: refetchTotalAssets } = useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'totalAssets',
    query: {
      refetchInterval: 15000, // Refetch every 15 seconds
    }
  })

  // Helper function to refetch all data
  const refetchAllData = () => {
    refetchMETHBalance()
    refetchYMETHBalance()
    refetchYield()
    refetchExchangeRate()
    refetchTotalAssets()
  }

  // Write contract functions
  const { writeContractAsync: approveAsync } = useWriteContract()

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
  const { writeContractAsync: depositAsync } = useWriteContract()
  const { writeContractAsync: claimAsync } = useWriteContract()
  const { writeContractAsync: startStreamAsync } = useWriteContract()
  const { writeContractAsync: withdrawAllAsync } = useWriteContract()

  const [txHash, setTxHash] = useState<`0x${string}` | undefined>()
  const { isLoading: isConfirming, isSuccess: txSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  })

  // Refetch all data when transaction is confirmed
  useEffect(() => {
    if (txSuccess) {
      // Wait a bit for blockchain state to update, then refetch
      setTimeout(() => {
        refetchAllData()
        notifications.show({
          title: 'Transaction Confirmed',
          message: 'Your transaction has been confirmed and data has been updated',
          color: 'green'
        })
      }, 2000)
    }
  }, [txSuccess])

  // Handle claim yield
  const handleClaimYield = async () => {
    if (!address) return

    try {
      const hash = await claimAsync({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'claimAccruedYield',
      })
      setTxHash(hash)
      notifications.show({
        title: 'Success',
        message: 'Claim transaction submitted! Waiting for confirmation...',
        color: 'blue'
      })
    } catch (error: any) {
      console.error('Claim error:', error)
      notifications.show({
        title: 'Error',
        message: error?.message || 'Failed to claim yield',
        color: 'red'
      })
    }
  }

  // Handle withdraw all
  const handleWithdrawAll = async () => {
    if (!address) return

    try {
      const hash = await withdrawAllAsync({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'withdrawAll',
        args: [address],
      })
      setTxHash(hash)
      notifications.show({
        title: 'Success',
        message: 'Withdraw All submitted! This will claim all yield and withdraw everything.',
        color: 'blue'
      })
    } catch (error: any) {
      console.error('Withdraw all error:', error)
      notifications.show({
        title: 'Error',
        message: error?.message || 'Withdraw All failed',
        color: 'red'
      })
    }
  }

  // Handle deposit - Step 1: Approve
  const handleApprove = async () => {
    if (!depositAmount || !address) {
      notifications.show({ title: 'Error', color: 'red', message: 'Please enter an amount' })
      return
    }

    // Validate amount
    const amountNum = parseFloat(depositAmount)
    if (amountNum <= 0) {
      notifications.show({ title: 'Error', color: 'red', message: 'Amount must be greater than 0' })
      return
    }

    if (amountNum < 0.001) {
      notifications.show({ title: 'Error', color: 'red', message: 'Minimum deposit is 0.001 mETH' })
      return
    }

    // Check if user has enough mETH balance
    if (mETHBalance) {
      const balanceNum = parseFloat(formatEther(mETHBalance))
      if (amountNum > balanceNum) {
        notifications.show({ title: 'Error', color: 'red', message: `Insufficient mETH balance. You have ${balanceNum.toFixed(4)} mETH` })
        return
      }
    }

    try {
      const amountWei = parseEther(depositAmount)

      // Log for debugging
      console.log('Approving:', {
        mETH: CONTRACTS.METH,
        vault: CONTRACTS.VAULT,
        amount: amountWei.toString(),
        from: address
      })

      const hash = await approveAsync({
        address: CONTRACTS.METH as Address,
        abi: METH_ABI,
        functionName: 'approve',
        args: [CONTRACTS.VAULT as Address, amountWei],
      })

      setTxHash(hash)
      notifications.show({ title: 'Success', color: 'green', message: 'Approval submitted! Waiting for confirmation...' })
      setDepositStep('deposit')
    } catch (error: any) {
      console.error('Approve error:', error)

      // Provide more helpful error messages
      let errorMessage = 'Approval failed'
      if (error.message?.includes('User rejected') || error.message?.includes('User denied')) {
        errorMessage = 'Transaction rejected by user'
      } else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient MNT for gas fees'
      } else if (error.message?.includes('Error processing the transaction')) {
        errorMessage = 'Transaction failed. Please check if you have mETH tokens on Mantle Sepolia testnet.'
      } else if (error.shortMessage) {
        errorMessage = error.shortMessage
      } else if (error.details) {
        errorMessage = error.details
      }

      notifications.show({ title: 'Error', color: 'red', message: errorMessage })
      setDepositStep('input') // Reset to input on error
    }
  }

  // Handle deposit - Step 2: Deposit
  const handleDeposit = async () => {
    if (!depositAmount || !address) {
      notifications.show({ title: 'Error', color: 'red', message: 'Please enter an amount' })
      return
    }

    try {
      const amountWei = parseEther(depositAmount)
      const hash = await depositAsync({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'deposit',
        args: [amountWei, address],
      })
      setTxHash(hash)
      notifications.show({ title: 'Success', color: 'blue', message: 'Deposit submitted! Waiting for confirmation...' })

      // Reset and close modal after a delay
      setTimeout(() => {
        setDepositAmount('')
        setDepositStep('input')
        setDepositModalOpen(false)
      }, 3000)
    } catch (error: any) {
      console.error('Deposit error:', error)
      notifications.show({ title: 'Error', color: 'red', message: error?.message || 'Deposit failed' })
    }
  }

  // Handle create stream
  const handleCreateStream = async () => {
    if (!streamRecipient || !streamRate || !streamAmount || !address) {
      notifications.show({ title: 'Error', color: 'red', message: 'Please fill all fields' })
      return
    }

    // Validate stream amount against accrued yield
    if (accruedYield && parseFloat(streamAmount) > parseFloat(formatEther(accruedYield))) {
      notifications.show({ title: 'Error', color: 'red', message: 'Stream amount exceeds accrued yield' })
      return
    }

    try {
      const amountWei = parseEther(streamAmount)
      const rateWei = parseEther(streamRate)
      const hash = await startStreamAsync({
        address: CONTRACTS.VAULT as Address,
        abi: VAULT_ABI,
        functionName: 'startYieldStream',
        args: [amountWei, rateWei],
      })
      setTxHash(hash)
      notifications.show({ title: 'Success', color: 'blue', message: 'Stream creation submitted! Waiting for confirmation...' })

      // Reset and close modal after a delay
      setTimeout(() => {
        setStreamRecipient('')
        setStreamAmount('')
        setStreamRate('')
        setStreamModalOpen(false)
      }, 3000)
    } catch (error: any) {
      console.error('Stream error:', error)
      notifications.show({ title: 'Error', color: 'red', message: error?.message || 'Stream creation failed' })
    }
  }

  if (!isConnected) {
    return null
  }

  const formatValue = (val: bigint | undefined) => {
    if (!val) return '0.00'
    return parseFloat(formatEther(val)).toFixed(4)
  }

  const formatRate = (rate: bigint | undefined) => {
    if (!rate) return '1.0000'
    return (Number(rate) / 1e18).toFixed(4)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Section */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 tracking-tight">mETH Vault</h1>
              <p className="text-lg text-slate-600 mt-1">Yield Tokenization & Streaming Platform</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-slate-500">Total Value Locked</div>
                <div className="text-2xl font-bold text-slate-900">{formatValue(totalAssets)} mETH</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* mETH Balance */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium text-slate-500">mETH Balance</div>
              <div className="w-8 h-8 text-slate-400">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900">{formatValue(mETHBalance)}</div>
            <div className="text-sm text-slate-500 mt-1">Available to deposit</div>
          </div>

          {/* yMETH Shares */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium text-slate-500">yMETH Shares</div>
              <div className="w-8 h-8 text-slate-400">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900">{formatValue(yMETHBalance)}</div>
            <div className="text-sm text-slate-500 mt-1">Vault shares owned</div>
          </div>

          {/* Accrued Yield */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium text-slate-500">Accrued Yield</div>
              <div className="w-8 h-8 text-emerald-500">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-emerald-600">{formatValue(accruedYield)}</div>
            <div className="text-sm text-slate-500 mt-1">Ready to claim or stream</div>
          </div>

          {/* Exchange Rate */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium text-slate-500">Exchange Rate</div>
              <div className="w-8 h-8 text-slate-400">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900">{formatRate(exchangeRate)}</div>
            <div className="text-sm text-slate-500 mt-1">mETH per ETH</div>
          </div>
        </div>

        {/* Actions Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Primary Actions */}
          <div className="bg-white border border-slate-200 rounded-lg p-8">
            <h2 className="text-xl font-semibold text-slate-900 mb-6">Actions</h2>
            <div className="space-y-4">
              <button
                onClick={() => setDepositModalOpen(true)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-4 px-6 rounded-md transition-colors duration-200 flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
                Deposit mETH
              </button>

              {accruedYield && accruedYield > 0n ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleClaimYield}
                    disabled={isConfirming}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-4 px-6 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isConfirming ? 'Claiming...' : 'Claim Yield'}
                  </button>

                  <button
                    onClick={() => setStreamModalOpen(true)}
                    className="bg-slate-600 hover:bg-slate-700 text-white font-medium py-4 px-6 rounded-md transition-colors duration-200"
                  >
                    Create Stream
                  </button>
                </div>
              ) : null}

              {(yMETHBalance && yMETHBalance > 0n) ? (
                <button
                  onClick={handleWithdrawAll}
                  disabled={isConfirming}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-4 px-6 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isConfirming ? 'Withdrawing...' : 'Withdraw All'}
                </button>
              ) : null}
            </div>
          </div>

          {/* Portfolio Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-8">
            <h2 className="text-xl font-semibold text-slate-900 mb-6">Portfolio Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-600">Deposited Amount</span>
                <span className="font-semibold text-slate-900">{formatValue(yMETHBalance)} mETH</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-100">
                <span className="text-slate-600">Accrued Yield</span>
                <span className="font-semibold text-emerald-600">{formatValue(accruedYield)} mETH</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-slate-600">Total Value</span>
                <span className="font-semibold text-slate-900">
                  {formatValue((yMETHBalance || 0n) + (accruedYield || 0n))} mETH
                </span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200">
              <div className="text-sm text-slate-500 mb-1">Estimated Annual Yield</div>
              <div className="text-2xl font-bold text-slate-900">~6.84%</div>
              <div className="text-xs text-slate-500 mt-1">Based on current mETH staking rewards</div>
            </div>
          </div>
        </div>

      {/* Deposit Modal */}
      <Modal
        opened={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        title=""
        centered
        size="md"
        classNames={{
          content: "bg-white border border-slate-200",
          header: "border-b border-slate-200 px-6 py-4",
          body: "p-0"
        }}
      >
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900">Deposit mETH</h2>
            <p className="text-sm text-slate-600 mt-1">Deposit mETH to receive yMETH shares and earn yield</p>
          </div>

          {depositStep === 'input' && (
            <div className="space-y-6">
              {/* Warning if no mETH balance */}
              {mETHBalance === 0n && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-amber-800">No mETH balance detected</p>
                      <p className="text-xs text-amber-700 mt-1">
                        You need mETH tokens on Mantle Sepolia to use this app.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Amount (mETH)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0.0"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors"
                />
                <p className="text-xs text-slate-500 mt-2">
                  Minimum: 0.001 mETH | Available: {formatValue(mETHBalance)} mETH
                </p>
              </div>

              <button
                onClick={handleApprove}
                disabled={!depositAmount || isConfirming || mETHBalance === 0n}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConfirming ? 'Approving...' : 'Approve & Deposit'}
              </button>

              {/* Info box */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                <div className="text-sm text-slate-700">
                  <p className="font-medium mb-2">How it works:</p>
                  <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
                    <li>Approve the vault to spend your mETH</li>
                    <li>Deposit mETH and receive yMETH shares</li>
                    <li>Earn yield automatically based on mETH staking</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {depositStep === 'deposit' && (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <p className="text-sm text-emerald-800 font-medium">
                    Approval confirmed! Ready to deposit {depositAmount} mETH
                  </p>
                </div>
              </div>

              <button
                onClick={handleDeposit}
                disabled={isConfirming}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50"
              >
                {isConfirming ? 'Depositing...' : 'Confirm Deposit'}
              </button>

              <button
                onClick={() => setDepositStep('input')}
                disabled={isConfirming}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-md transition-colors"
              >
                Back
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Stream Modal */}
      <Modal
        opened={streamModalOpen}
        onClose={() => setStreamModalOpen(false)}
        title=""
        centered
        size="md"
        classNames={{
          content: "bg-white border border-slate-200",
          header: "border-b border-slate-200 px-6 py-4",
          body: "p-0"
        }}
      >
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900">Create Yield Stream</h2>
            <p className="text-sm text-slate-600 mt-1">Stream your accrued yield continuously to any address</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Recipient Address
              </label>
              <input
                type="text"
                value={streamRecipient}
                onChange={(e) => setStreamRecipient(e.target.value)}
                placeholder="0x..."
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Stream Amount (mETH)
              </label>
              <input
                type="number"
                value={streamAmount}
                onChange={(e) => setStreamAmount(e.target.value)}
                placeholder="0.1"
                step="0.001"
                min="0"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors"
              />
              <p className="text-xs text-slate-500 mt-2">
                Available yield: {formatValue(accruedYield)} mETH | Max: {formatValue(accruedYield)} mETH
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Rate Per Second (mETH/sec)
              </label>
              <input
                type="number"
                value={streamRate}
                onChange={(e) => setStreamRate(e.target.value)}
                placeholder="0.0001"
                step="0.0001"
                min="0"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-colors"
              />
              <p className="text-xs text-slate-500 mt-2">
                Duration: {(streamAmount && streamRate && parseFloat(streamRate) > 0) ? (parseFloat(streamAmount) / parseFloat(streamRate)).toFixed(1) : '0'} seconds
              </p>
            </div>

            <button
              onClick={handleCreateStream}
              disabled={!streamRecipient || !streamAmount || !streamRate || isConfirming}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isConfirming ? 'Creating Stream...' : 'Create Stream'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
    </div>
  )
}