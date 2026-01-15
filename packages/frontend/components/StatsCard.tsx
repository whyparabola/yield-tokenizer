'use client'

import { Card, Group, Text, Skeleton } from '@mantine/core'

interface StatsCardProps {
  label: string
  value: string
  symbol: string
  loading?: boolean
}

export default function StatsCard({
  label,
  value,
  symbol,
  loading = false,
}: StatsCardProps) {
  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Text size="sm" c="gray.7" mb="xs">
        {label}
      </Text>
      {loading ? (
        <Skeleton height={32} />
      ) : (
        <Group gap="xs" align="baseline">
          <Text size="xl" fw={700} c="gray.9">
            {value}
          </Text>
          <Text size="sm" c="gray.6">
            {symbol}
          </Text>
        </Group>
      )}
    </Card>
  )
}
