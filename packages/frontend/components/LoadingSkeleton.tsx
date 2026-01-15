'use client'

export function CardSkeleton() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded mb-4 w-3/4" />
      <div className="space-y-3">
        <div className="h-4 bg-gray-100 rounded" />
        <div className="h-4 bg-gray-100 rounded w-5/6" />
      </div>
    </div>
  )
}

export function FormSkeleton() {
  return (
    <div className="card animate-pulse space-y-6">
      <div className="h-8 bg-gray-200 rounded w-1/2" />

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-10 bg-gray-100 rounded" />
        </div>

        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-10 bg-gray-100 rounded" />
        </div>

        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-10 bg-gray-100 rounded" />
        </div>
      </div>

      <div className="pt-4">
        <div className="h-10 bg-gray-200 rounded" />
      </div>
    </div>
  )
}

export function StatsGridSkeleton({ columns = 3 }) {
  return (
    <div className={`grid grid-cols-1 ${columns > 1 ? 'md:grid-cols-2' : ''} ${columns > 2 ? 'lg:grid-cols-3' : ''} gap-4 animate-pulse`}>
      {Array.from({ length: columns }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-8 bg-gray-100 rounded mb-2" />
          <div className="h-3 bg-gray-100 rounded w-1/2" />
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton({ items = 3 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="h-4 bg-gray-200 rounded mb-3 w-1/2" />
          <div className="flex gap-3">
            <div className="flex-1 h-12 bg-gray-100 rounded" />
            <div className="flex-1 h-12 bg-gray-100 rounded" />
            <div className="flex-1 h-12 bg-gray-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
            <div className="h-8 bg-gray-100 rounded mb-2" />
            <div className="h-3 bg-gray-100 rounded w-1/3" />
          </div>
        ))}
      </div>

      <div className="card">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-4 bg-gray-100 rounded" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function TransactionSkeleton() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="w-12 h-12 bg-gray-200 rounded-full" />
        <div className="flex-1 ml-4">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
          <div className="h-3 bg-gray-100 rounded w-1/3" />
        </div>
        <div className="text-right">
          <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
          <div className="h-3 bg-gray-100 rounded w-16" />
        </div>
      </div>
    </div>
  )
}

export function ModalSkeleton() {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full animate-pulse">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="w-6 h-6 bg-gray-200 rounded" />
        </div>

        <div className="p-6 space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              <div className="h-12 bg-gray-100 rounded" />
            </div>
          ))}
        </div>

        <div className="flex gap-3 p-6 border-t border-gray-200">
          <div className="flex-1 h-10 bg-gray-200 rounded" />
          <div className="flex-1 h-10 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  )
}
