import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import CancelStreamButton from '@/components/CancelStreamButton'
import * as streamerHooks from '@/hooks/useStreamer'

jest.mock('@/hooks/useStreamer', () => ({
  useCancelStream: jest.fn(),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe('CancelStreamButton', () => {
  const mockCancelStream = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(streamerHooks.useCancelStream as jest.Mock).mockReturnValue({
      cancelStream: mockCancelStream,
    })
  })

  it('renders cancel button initially', () => {
    render(<CancelStreamButton streamId={BigInt(1)} />)

    expect(screen.getByText(/Cancel Stream/i)).toBeInTheDocument()
  })

  it('shows confirmation dialog when clicked', async () => {
    render(<CancelStreamButton streamId={BigInt(1)} />)

    const button = screen.getByText('Cancel Stream')
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(/Are you sure/i)).toBeInTheDocument()
    })
  })

  it('allows canceling the confirmation', async () => {
    render(<CancelStreamButton streamId={BigInt(1)} />)

    const button = screen.getByText('Cancel Stream')
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(/Keep Stream/i)).toBeInTheDocument()
    })

    const keepButton = screen.getByText(/Keep Stream/i)
    fireEvent.click(keepButton)

    await waitFor(() => {
      expect(screen.queryByText(/Are you sure/i)).not.toBeInTheDocument()
    })
  })

  it('calls cancelStream when confirmed', async () => {
    mockCancelStream.mockResolvedValue('0x123hash')

    render(<CancelStreamButton streamId={BigInt(1)} />)

    const button = screen.getByText('Cancel Stream')
    fireEvent.click(button)

    await waitFor(() => {
      const confirmButton = screen.getByText(/Cancel Stream/, {
        selector: 'button',
      })
      fireEvent.click(confirmButton)
    })

    await waitFor(() => {
      expect(mockCancelStream).toHaveBeenCalledWith(BigInt(1))
    })
  })

  it('shows loading state during cancellation', async () => {
    mockCancelStream.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve('0x123'), 1000))
    )

    render(<CancelStreamButton streamId={BigInt(1)} />)

    const button = screen.getByText('Cancel Stream')
    fireEvent.click(button)

    await waitFor(() => {
      const confirmButton = screen.getByText(/Cancel Stream/, {
        selector: 'button',
      })
      fireEvent.click(confirmButton)
    })

    await waitFor(() => {
      expect(screen.getByText(/Processing/i)).toBeInTheDocument()
    })
  })

  it('calls onSuccess callback after cancellation', async () => {
    const onSuccess = jest.fn()
    mockCancelStream.mockResolvedValue('0x123hash')

    render(
      <CancelStreamButton streamId={BigInt(1)} onSuccess={onSuccess} />
    )

    const button = screen.getByText('Cancel Stream')
    fireEvent.click(button)

    await waitFor(() => {
      const confirmButton = screen.getByText(/Cancel Stream/, {
        selector: 'button',
      })
      fireEvent.click(confirmButton)
    })

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled()
    })
  })

  it('handles errors during cancellation', async () => {
    const error = new Error('Cancellation failed')
    mockCancelStream.mockRejectedValue(error)

    render(<CancelStreamButton streamId={BigInt(1)} />)

    const button = screen.getByText('Cancel Stream')
    fireEvent.click(button)

    await waitFor(() => {
      const confirmButton = screen.getByText(/Cancel Stream/, {
        selector: 'button',
      })
      fireEvent.click(confirmButton)
    })

    await waitFor(() => {
      expect(mockCancelStream).toHaveBeenCalled()
    })
  })

  it('applies danger styling by default', () => {
    const { container } = render(<CancelStreamButton streamId={BigInt(1)} />)

    const button = container.querySelector('button')
    expect(button).toHaveClass('bg-red-600')
  })
})
