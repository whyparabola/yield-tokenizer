'use client'

interface NoYieldFallbackProps {
  onDepositClick?: () => void
}

export default function NoYieldFallback({ onDepositClick }: NoYieldFallbackProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
      <div className="mb-8">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-8 h-8 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-slate-900 mb-3">No Accrued Yield Yet</h2>
        <p className="text-slate-600 max-w-md mx-auto">
          You need accrued yield to create streams. Deposit mETH to start earning yield automatically.
        </p>
      </div>

      {/* How it works */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 mb-8 max-w-lg mx-auto">
        <h3 className="text-sm font-medium text-slate-900 mb-4">How it works:</h3>
        <div className="space-y-3 text-sm text-slate-600">
          <div className="flex gap-3">
            <span className="text-slate-400 font-medium">1.</span>
            <span>Deposit mETH to receive yMETH shares</span>
          </div>
          <div className="flex gap-3">
            <span className="text-slate-400 font-medium">2.</span>
            <span>Your mETH earns staking rewards (~6.84% APY)</span>
          </div>
          <div className="flex gap-3">
            <span className="text-slate-400 font-medium">3.</span>
            <span>Yield accrues automatically over time</span>
          </div>
          <div className="flex gap-3">
            <span className="text-slate-400 font-medium">4.</span>
            <span>Create streams to distribute yield to recipients</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={onDepositClick}
        className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-6 rounded-md transition-colors flex items-center gap-2 mx-auto"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
        </svg>
        Go to Deposit
      </button>
    </div>
  )
}
