'use client'

import { useState } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import Dashboard from '@/components/Dashboard'
import Header from '@/components/Header'
import CreateStreamForm from '@/components/CreateStreamForm'
import StreamsList from '@/components/StreamsList'
import DepositForm from '@/components/DepositForm'
import WithdrawForm from '@/components/WithdrawForm'
import ErrorBoundary from '@/components/ErrorBoundary'
import NoYieldFallback from '@/components/NoYieldFallback'
import { useAccruedYield } from '@/hooks/useVault'

export default function Home() {
  const { isConnected } = useAccount()
  const [currentView, setCurrentView] = useState<'dashboard' | 'deposit' | 'withdraw' | 'streams'>('dashboard')
  const { data: accruedYield } = useAccruedYield()

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center">
            <div className="mb-8">
              <div className="w-16 h-16 bg-slate-900 rounded-lg flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h1 className="text-4xl font-bold text-slate-900 mb-4">mETH Yield Vault</h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                Deposit mETH to earn yield and create continuous payment streams.
                Institutional-grade DeFi infrastructure.
              </p>
            </div>
            <div className="flex justify-center">
              <ConnectButton />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
              { id: 'deposit', label: 'Deposit', icon: 'M12 4v16m8-8H4' },
              { id: 'withdraw', label: 'Withdraw', icon: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' },
              { id: 'streams', label: 'Streams', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                className={`flex items-center gap-2 px-4 py-4 border-b-2 font-medium text-sm transition-colors ${
                  currentView === item.id
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <ErrorBoundary>
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'deposit' && <DepositForm />}
          {currentView === 'withdraw' && <WithdrawForm />}
          {currentView === 'streams' && (
            <div className="space-y-8">
              {(!accruedYield || accruedYield === 0n) ? (
                <NoYieldFallback onDepositClick={() => setCurrentView('deposit')} />
              ) : (
                <>
                  <CreateStreamForm />
                  <StreamsList />
                </>
              )}
            </div>
          )}
        </ErrorBoundary>
      </main>
    </div>
  )
}
