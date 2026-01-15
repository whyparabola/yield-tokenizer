import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import ClaimStreamButton from '@/components/ClaimStreamButton'
import * as streamerHooks from '@/hooks/useStreamer'

// Mock the useClaimStream hook
jest.mock('@/hooks/useStreamer', () => ({
  useClaimStream: jest.fn(),
}))

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe('ClaimStreamButton', () => {
  const mockClaimStream = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(streamerHooks.useClaimStream as jest.Mock).mockReturnValue({
      claimStream: mockClaimStream,
    })
  })

  it('renders button with claimable amount', () => {
    render(
      <ClaimStreamButton
        streamId={BigInt(1)}
        claimableAmount="1.5000"
      />
    )

    const button = screen.getByText(/Claim 1\.5000 mETH/i)
    expect(button).toBeInTheDocument()
  })

  it('disables button when claimable amount is zero', () => {
    render(
      <ClaimStreamButton
        streamId={BigInt(1)}
        claimableAmount="0"
      />
    )

    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })

  it('calls claimStream on button click', async () => {
    mockClaimStream.mockResolvedValue('0x123hash')

    render(
      <ClaimStreamButton
        streamId={BigInt(1)}
        claimableAmount="1.5000"
      />
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)

    await waitFor(() => {
      expect(mockClaimStream).toHaveBeenCalledWith(BigInt(1))
    })
  })

  it('shows loading state during transaction', async () => {
    mockClaimStream.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve('0x123'), 1000))
    )

    render(
      <ClaimStreamButton
        streamId={BigInt(1)}
        claimableAmount="1.5000"
      />
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)

    // Button should show loading text
    await waitFor(() => {
      expect(screen.getByText(/Claiming/i)).toBeInTheDocument()
    })
  })

  it('calls onSuccess callback after successful claim', async () => {
    const onSuccess = jest.fn()
    mockClaimStream.mockResolvedValue('0x123hash')

    render(
      <ClaimStreamButton
        streamId={BigInt(1)}
        claimableAmount="1.5000"
        onSuccess={onSuccess}
      />
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled()
    })
  })

  it('handles errors gracefully', async () => {
    const error = new Error('Transaction failed')
    mockClaimStream.mockRejectedValue(error)

    render(
      <ClaimStreamButton
        streamId={BigInt(1)}
        claimableAmount="1.5000"
      />
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)

    await waitFor(() => {
      expect(mockClaimStream).toHaveBeenCalled()
    })
  })

  it('formats claimable amount correctly', () => {
    render(
      <ClaimStreamButton
        streamId={BigInt(42)}
        claimableAmount="0.0001"
      />
    )

    expect(screen.getByText(/Claim 0\.0001 mETH/i)).toBeInTheDocument()
  })
})
