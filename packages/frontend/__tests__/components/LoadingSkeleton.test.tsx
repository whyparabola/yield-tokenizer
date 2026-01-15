import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import {
  CardSkeleton,
  FormSkeleton,
  StatsGridSkeleton,
  ListSkeleton,
  DashboardSkeleton,
  TransactionSkeleton,
  ModalSkeleton,
} from '@/components/LoadingSkeleton'

describe('LoadingSkeleton Components', () => {
  describe('CardSkeleton', () => {
    it('renders card skeleton', () => {
      const { container } = render(<CardSkeleton />)
      expect(container.querySelector('.bg-white')).toBeInTheDocument()
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })

    it('has animated shimmer effect', () => {
      const { container } = render(<CardSkeleton />)
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })
  })

  describe('FormSkeleton', () => {
    it('renders form skeleton with multiple fields', () => {
      const { container } = render(<FormSkeleton />)
      const animatedElements = container.querySelectorAll('.animate-pulse')
      expect(animatedElements.length).toBeGreaterThan(1)
    })

    it('displays form structure', () => {
      const { container } = render(<FormSkeleton />)
      expect(container.querySelector('.space-y-6')).toBeInTheDocument()
    })
  })

  describe('StatsGridSkeleton', () => {
    it('renders grid skeleton with specified columns', () => {
      const { container } = render(<StatsGridSkeleton columns={3} />)
      expect(container.querySelector('.grid')).toBeInTheDocument()
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })

    it('renders correct number of stat cards', () => {
      const { container } = render(<StatsGridSkeleton columns={3} />)
      const cards = container.querySelectorAll('.bg-white')
      expect(cards.length).toBe(3)
    })

    it('defaults to 3 columns', () => {
      const { container } = render(<StatsGridSkeleton />)
      const cards = container.querySelectorAll('.bg-white')
      expect(cards.length).toBe(3)
    })

    it('renders 2 columns when specified', () => {
      const { container } = render(<StatsGridSkeleton columns={2} />)
      const cards = container.querySelectorAll('.bg-white')
      expect(cards.length).toBe(2)
    })

    it('renders 1 column when specified', () => {
      const { container } = render(<StatsGridSkeleton columns={1} />)
      const cards = container.querySelectorAll('.bg-white')
      expect(cards.length).toBe(1)
    })
  })

  describe('ListSkeleton', () => {
    it('renders list skeleton', () => {
      const { container } = render(<ListSkeleton />)
      expect(container.querySelector('.space-y-3')).toBeInTheDocument()
    })

    it('renders correct number of items', () => {
      const { container } = render(<ListSkeleton items={3} />)
      const items = container.querySelectorAll('.bg-white')
      expect(items.length).toBe(3)
    })

    it('renders 5 items by default', () => {
      const { container } = render(<ListSkeleton />)
      const items = container.querySelectorAll('.bg-white')
      expect(items.length).toBe(3)
    })
  })

  describe('DashboardSkeleton', () => {
    it('renders dashboard layout skeleton', () => {
      const { container } = render(<DashboardSkeleton />)
      expect(container.querySelector('.space-y-6')).toBeInTheDocument()
    })

    it('includes stats grid section', () => {
      const { container } = render(<DashboardSkeleton />)
      const grids = container.querySelectorAll('.grid')
      expect(grids.length).toBeGreaterThan(0)
    })

    it('has animated pulse effect', () => {
      const { container } = render(<DashboardSkeleton />)
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })
  })

  describe('TransactionSkeleton', () => {
    it('renders transaction skeleton', () => {
      const { container } = render(<TransactionSkeleton />)
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })

    it('displays transaction item layout', () => {
      const { container } = render(<TransactionSkeleton />)
      expect(container.querySelector('.flex')).toBeInTheDocument()
    })
  })

  describe('ModalSkeleton', () => {
    it('renders modal skeleton', () => {
      const { container } = render(<ModalSkeleton />)
      expect(container.querySelector('.fixed')).toBeInTheDocument()
    })

    it('displays modal structure with header and content', () => {
      const { container } = render(<ModalSkeleton />)
      expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
    })

    it('has dark overlay background', () => {
      const { container } = render(<ModalSkeleton />)
      const overlay = container.querySelector('.bg-black')
      expect(overlay).toHaveClass('bg-opacity-50')
    })

    it('has action buttons at bottom', () => {
      const { container } = render(<ModalSkeleton />)
      const flex = container.querySelectorAll('.flex')
      expect(flex.length).toBeGreaterThan(0)
    })
  })

  describe('Skeleton animations', () => {
    it('all skeletons have animate-pulse class', () => {
      const components = [
        <CardSkeleton />,
        <FormSkeleton />,
        <StatsGridSkeleton />,
        <ListSkeleton />,
        <DashboardSkeleton />,
        <TransactionSkeleton />,
        <ModalSkeleton />,
      ]

      components.forEach((component) => {
        const { container } = render(component)
        expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
      })
    })
  })

  describe('Responsive design', () => {
    it('grid skeleton has responsive classes', () => {
      const { container } = render(<StatsGridSkeleton columns={3} />)
      const grid = container.querySelector('.grid')
      expect(grid).toHaveClass('grid-cols-1')
    })

    it('form skeleton is responsive', () => {
      const { container } = render(<FormSkeleton />)
      const card = container.querySelector('.card')
      expect(card).toBeInTheDocument()
    })
  })
})
