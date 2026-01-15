import { useAccount, useReadContract, useWriteContract } from 'wagmi'
import { parseEther, Address } from 'viem'
import { CONTRACTS, VAULT_ABI } from '@/lib/contracts'

export function useVaultBalance() {
  const { address } = useAccount()

  return useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'balanceOf',
    args: [address || '0x'],
    query: {
      enabled: !!address,
      refetchInterval: 10000, // Refetch every 10 seconds
    },
  })
}

export function useVaultTotalAssets() {
  return useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'totalAssets',
    args: [],
    query: {
      refetchInterval: 15000, // Refetch every 15 seconds
    },
  })
}

export function useAccruedYield() {
  const { address } = useAccount()

  return useReadContract({
    address: CONTRACTS.VAULT as Address,
    abi: VAULT_ABI,
    functionName: 'getAccruedYield',
    args: [address || '0x'],
    query: {
      enabled: !!address,
      refetchInterval: 10000, // Refetch every 10 seconds
    },
  })
}

export function useDeposit() {
  const { writeContractAsync } = useWriteContract()
  const { address } = useAccount()

  const deposit = async (amount: string) => {
    const amountWei = parseEther(amount)

    return writeContractAsync({
      address: CONTRACTS.VAULT as Address,
      abi: VAULT_ABI,
      functionName: 'deposit',
      args: [amountWei, address || '0x'],
    })
  }

  return { deposit }
}

export function useWithdraw() {
  const { writeContractAsync } = useWriteContract()
  const { address } = useAccount()

  const withdraw = async (amount: string) => {
    const amountWei = parseEther(amount)

    return writeContractAsync({
      address: CONTRACTS.VAULT as Address,
      abi: VAULT_ABI,
      functionName: 'withdraw',
      args: [amountWei, address || '0x'],
    })
  }

  return { withdraw }
}

export function useClaimYield() {
  const { writeContractAsync } = useWriteContract()

  const claimYield = async () => {
    return writeContractAsync({
      address: CONTRACTS.VAULT as Address,
      abi: VAULT_ABI,
      functionName: 'claimAccruedYield',
      args: [],
    })
  }

  return { claimYield }
}
