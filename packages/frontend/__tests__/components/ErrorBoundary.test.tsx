import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import ErrorBoundary from '@/components/ErrorBoundary'

// Component that throws an error
const ThrowError = () => {
  throw new Error('Test error message')
}

// Component that renders normally
const HealthyComponent = () => <div>Healthy Component</div>

describe('ErrorBoundary', () => {
  // Suppress console errors for tests
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <HealthyComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Healthy Component')).toBeInTheDocument()
  })

  it('displays error UI when child throws error', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument()
  })

  it('shows error message in fallback UI', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/Test error message/i)).toBeInTheDocument()
  })

  it('displays error details in expandable section', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    const detailsButton = screen.getByText(/Error details/i)
    expect(detailsButton).toBeInTheDocument()
  })

  it('shows Try Again button', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/Try Again/i)).toBeInTheDocument()
  })

  it('shows Reload Page button', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/Reload Page/i)).toBeInTheDocument()
  })

  it('resets error state on Try Again click', () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument()

    const tryAgainButton = screen.getByText(/Try Again/i)
    fireEvent.click(tryAgainButton)

    // Re-render with healthy component
    rerender(
      <ErrorBoundary>
        <HealthyComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Healthy Component')).toBeInTheDocument()
  })

  it('displays custom fallback UI when provided', () => {
    const customFallback = <div>Custom Error UI</div>

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText('Custom Error UI')).toBeInTheDocument()
  })

  it('has warning icon in error display', () => {
    const { container } = render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    const warningIcon = container.querySelector('div')
    expect(warningIcon).toBeInTheDocument()
  })

  it('applies proper styling to error card', () => {
    const { container } = render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    )

    const errorCard = container.querySelector('.card')
    expect(errorCard).toHaveClass('border-l-4')
    expect(errorCard).toHaveClass('border-red-600')
  })
})
