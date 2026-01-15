import { useAccount, useReadContract, useWriteContract } from 'wagmi'
import { parseEther, Address } from 'viem'
import { CONTRACTS, STREAMER_ABI } from '@/lib/contracts'

export function useUserStreams() {
  const { address } = useAccount()

  return useReadContract({
    address: CONTRACTS.STREAMER as Address,
    abi: STREAMER_ABI,
    functionName: 'getUserStreams',
    args: [address || '0x'],
    query: {
      enabled: !!address,
      refetchInterval: 10000, // Refetch every 10 seconds
    },
  })
}

export function useStreamDetails(streamId: bigint) {
  return useReadContract({
    address: CONTRACTS.STREAMER as Address,
    abi: STREAMER_ABI,
    functionName: 'streams',
    args: [streamId],
    query: {
      refetchInterval: 10000, // Refetch every 10 seconds
    },
  })
}

export function useClaimableAmount(streamId: bigint) {
  return useReadContract({
    address: CONTRACTS.STREAMER as Address,
    abi: STREAMER_ABI,
    functionName: 'getStreamableAmount',
    args: [streamId],
    query: {
      refetchInterval: 5000, // Refetch every 5 seconds for real-time claimable updates
    },
  })
}

export function useCreateStream() {
  const { writeContractAsync } = useWriteContract()

  const createStream = async (recipient: string, amount: string, ratePerSecond: string) => {
    const amountWei = parseEther(amount)
    const rateBigInt = parseEther(ratePerSecond)

    return writeContractAsync({
      address: CONTRACTS.STREAMER as Address,
      abi: STREAMER_ABI,
      functionName: 'createStream',
      args: [recipient as Address, amountWei, rateBigInt],
    })
  }

  return { createStream }
}

export function useClaimStream() {
  const { writeContractAsync } = useWriteContract()

  const claimStream = async (streamId: bigint) => {
    return writeContractAsync({
      address: CONTRACTS.STREAMER as Address,
      abi: STREAMER_ABI,
      functionName: 'claimStream',
      args: [streamId],
    })
  }

  return { claimStream }
}

export function useCancelStream() {
  const { writeContractAsync } = useWriteContract()

  const cancelStream = async (streamId: bigint) => {
    return writeContractAsync({
      address: CONTRACTS.STREAMER as Address,
      abi: STREAMER_ABI,
      functionName: 'cancelStream',
      args: [streamId],
    })
  }

  return { cancelStream }
}
