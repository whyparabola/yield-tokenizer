import { useReadContract } from 'wagmi'
import { Address } from 'viem'
import { CONTRACTS, ORACLE_ABI } from '@/lib/contracts'

export function useExchangeRate() {
  return useReadContract({
    address: CONTRACTS.ORACLE as Address,
    abi: ORACLE_ABI,
    functionName: 'getExchangeRate',
    args: [],
    query: {
      refetchInterval: 30000, // Refetch every 30 seconds (exchange rate changes less frequently)
    },
  })
}

export function useTimeWeightedRate(period: bigint) {
  return useReadContract({
    address: CONTRACTS.ORACLE as Address,
    abi: ORACLE_ABI,
    functionName: 'getTimeWeightedRate',
    args: [period],
    query: {
      refetchInterval: 30000, // Refetch every 30 seconds
    },
  })
}

export function useRateHistory() {
  return useReadContract({
    address: CONTRACTS.ORACLE as Address,
    abi: ORACLE_ABI,
    functionName: 'rateHistory',
    args: [0n],
    query: {
      refetchInterval: 60000, // Refetch every 60 seconds (history changes slowly)
    },
  })
}
