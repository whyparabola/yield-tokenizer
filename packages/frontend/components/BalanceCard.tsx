'use client'

import { Card, Group, Text, Skeleton, Stack } from '@mantine/core'

interface BalanceCardProps {
  label: string
  value: string
  symbol: string
  loading?: boolean
  icon: React.ReactNode
  backgroundColor?: string
}

export default function BalanceCard({
  label,
  value,
  symbol,
  loading = false,
  icon,
  backgroundColor = '#343a40',
}: BalanceCardProps) {
  return (
    <Card
      shadow="md"
      padding="lg"
      radius="md"
      style={{
        backgroundColor,
        color: 'white',
        transition: 'transform 0.2s ease',
        cursor: 'pointer'
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
    >
      <Group justify="space-between" mb="xs">
        <Text size="sm" fw={500} style={{ opacity: 0.9 }}>
          {label}
        </Text>
        <div style={{ width: 32, height: 32, opacity: 0.8 }}>
          {icon}
        </div>
      </Group>
      {loading ? (
        <Skeleton height={32} width="75%" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
      ) : (
        <Group gap="xs" align="baseline">
          <Text size="xl" fw={700} style={{ fontSize: '2rem' }}>
            {parseFloat(value).toFixed(4)}
          </Text>
          <Text size="md" style={{ opacity: 0.9 }}>
            {symbol}
          </Text>
        </Group>
      )}
    </Card>
  )
}
