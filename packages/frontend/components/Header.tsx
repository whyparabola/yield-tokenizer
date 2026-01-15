'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { Address, parseEther } from 'viem'
import toast from 'react-hot-toast'
import { CONTRACTS, METH_ABI } from '@/lib/contracts'

export default function Header() {
  const { address, isConnected } = useAccount()
  const [isMinting, setIsMinting] = useState(false)
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>()

  const { writeContractAsync: mintMETH } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: txHash,
  })

  const handleMintMETH = async () => {
    if (!address || !isConnected) {
      toast.error('Please connect your wallet first')
      return
    }

    try {
      setIsMinting(true)

      const hash = await mintMETH({
        address: CONTRACTS.METH as Address,
        abi: METH_ABI,
        functionName: 'mint',
        args: [address, parseEther('100')], // Mint 100 METH
      })

      setTxHash(hash)
      toast.success('METH faucet request submitted!')

      // Reset after success
      setTimeout(() => {
        setTxHash(undefined)
      }, 5000)

    } catch (error: any) {
      console.error('Mint error:', error)
      toast.error('Failed to mint METH')
    } finally {
      setIsMinting(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-decoration-none">
            <div className="w-8 h-8 bg-slate-900 rounded-md flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900">mETH Vault</div>
              <div className="text-xs text-slate-500 hidden sm:block">Yield Tokenization Platform</div>
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-6">
              <a href="#" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                Documentation
              </a>
              <a href="#" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                GitHub
              </a>
            </nav>

            {/* Mint METH Button */}
            {isConnected && (
              <button
                onClick={handleMintMETH}
                disabled={isMinting || isConfirming}
                className="hidden sm:flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium px-3 py-2 rounded-md transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                {isMinting || isConfirming ? 'Minting...' : 'Mint METH'}
              </button>
            )}

            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  )
}
