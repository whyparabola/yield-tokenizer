import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import CreateStreamForm from '@/components/CreateStreamForm'
import * as streamerHooks from '@/hooks/useStreamer'

jest.mock('@/hooks/useStreamer', () => ({
  useCreateStream: jest.fn(),
}))

jest.mock('wagmi', () => ({
  ...jest.requireActual('wagmi'),
  useAccount: jest.fn(() => ({
    address: '0x1234567890123456789012345678901234567890',
    isConnected: true,
  })),
}))

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe('CreateStreamForm', () => {
  const mockCreateStream = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(streamerHooks.useCreateStream as jest.Mock).mockReturnValue({
      createStream: mockCreateStream,
    })
  })

  it('renders form with title', () => {
    render(<CreateStreamForm />)
    expect(screen.getByText('Create Yield Stream')).toBeInTheDocument()
  })

  it('displays all input fields', () => {
    render(<CreateStreamForm />)

    expect(screen.getByPlaceholderText('0x...')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('0.0')).toBeInTheDocument()
  })

  it('validates recipient address', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    await user.type(recipientInput, 'invalid-address')

    await waitFor(() => {
      expect(screen.getByText(/Invalid address/i)).toBeInTheDocument()
    })
  })

  it('shows success message for valid address', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')

    await waitFor(() => {
      expect(screen.getByText(/0x1234\.{4}5678/i)).toBeInTheDocument()
    })
  })

  it('disables submit button with invalid form', () => {
    render(<CreateStreamForm />)

    const submitButton = screen.getByText(/Next: Review/i)
    expect(submitButton).toBeDisabled()
  })

  it('enables submit button with valid form', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    await waitFor(() => {
      const submitButton = screen.getByText(/Next: Review/i)
      expect(submitButton).not.toBeDisabled()
    })
  })

  it('shows preview with amount and rate', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    await waitFor(() => {
      expect(screen.getByText(/10/)).toBeInTheDocument()
    })
  })

  it('moves to confirmation step on submit', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    const submitButton = screen.getByText(/Next: Review/i)
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/Create Stream/i)).toBeInTheDocument()
    })
  })

  it('shows confirmation details', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    const submitButton = screen.getByText(/Next: Review/i)
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/0x1234567890123456789012345678901234567890/)).toBeInTheDocument()
      expect(screen.getByText(/10/)).toBeInTheDocument()
    })
  })

  it('allows going back to input step', async () => {
    const user = userEvent.setup()
    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    const submitButton = screen.getByText(/Next: Review/i)
    fireEvent.click(submitButton)

    await waitFor(() => {
      const backButton = screen.getByText(/Back/i)
      fireEvent.click(backButton)
    })

    await waitFor(() => {
      expect(screen.getByText(/Next: Review/i)).toBeInTheDocument()
    })
  })

  it('calls createStream on confirmation', async () => {
    const user = userEvent.setup()
    mockCreateStream.mockResolvedValue('0x123hash')

    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    const submitButton = screen.getByText(/Next: Review/i)
    fireEvent.click(submitButton)

    await waitFor(() => {
      const createButton = screen.getByText(/^Create Stream$/i)
      fireEvent.click(createButton)
    })

    await waitFor(() => {
      expect(mockCreateStream).toHaveBeenCalled()
    })
  })

  it('resets form after successful creation', async () => {
    const user = userEvent.setup()
    mockCreateStream.mockResolvedValue('0x123hash')

    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    const submitButton = screen.getByText(/Next: Review/i)
    fireEvent.click(submitButton)

    await waitFor(() => {
      const createButton = screen.getByText(/^Create Stream$/i)
      fireEvent.click(createButton)
    })

    await waitFor(() => {
      expect(recipientInput).toHaveValue('')
    })
  })

  it('handles errors gracefully', async () => {
    const user = userEvent.setup()
    mockCreateStream.mockRejectedValue(new Error('Creation failed'))

    render(<CreateStreamForm />)

    const recipientInput = screen.getByPlaceholderText('0x...')
    const amountInputs = screen.getAllByPlaceholderText('0.0')

    await user.type(recipientInput, '0x1234567890123456789012345678901234567890')
    await user.type(amountInputs[0], '10')
    await user.type(amountInputs[1], '0.1')

    const submitButton = screen.getByText(/Next: Review/i)
    fireEvent.click(submitButton)

    await waitFor(() => {
      const createButton = screen.getByText(/^Create Stream$/i)
      fireEvent.click(createButton)
    })

    await waitFor(() => {
      expect(mockCreateStream).toHaveBeenCalled()
    })
  })
})
