import {
  formatAddress,
  formatNumber,
  formatPercent,
  formatDate,
  formatTime,
  isValidAddress,
  sleep,
  retry,
} from '@/lib/utils'

describe('Utils', () => {
  describe('formatAddress', () => {
    it('formats full address to shortened format', () => {
      const address = '0x1234567890123456789012345678901234567890'
      const formatted = formatAddress(address)
      expect(formatted).toMatch(/0x1234...5678/)
    })

    it('handles lowercase addresses', () => {
      const address = '0xabcdefghijklmnopqrstuvwxyz0123456789abcd'
      const formatted = formatAddress(address)
      expect(formatted).toContain('0x')
      expect(formatted).toContain('...')
    })

    it('returns original if not valid format', () => {
      const invalid = 'not-an-address'
      const formatted = formatAddress(invalid)
      expect(formatted).toContain('not-an-address')
    })

    it('shows first 6 and last 4 characters', () => {
      const address = '0x1234567890123456789012345678901234567890'
      const formatted = formatAddress(address)
      expect(formatted).toMatch(/0x1234/)
      expect(formatted).toMatch(/5678/)
    })
  })

  describe('formatNumber', () => {
    it('formats large numbers with commas', () => {
      const number = 1000000
      const formatted = formatNumber(number)
      expect(formatted).toBe('1,000,000')
    })

    it('formats decimal numbers', () => {
      const number = 1234.56
      const formatted = formatNumber(number)
      expect(formatted).toContain('1,234')
    })

    it('handles zero', () => {
      const formatted = formatNumber(0)
      expect(formatted).toBe('0')
    })

    it('handles negative numbers', () => {
      const formatted = formatNumber(-1000)
      expect(formatted).toContain('1,000')
    })

    it('respects locale settings', () => {
      const number = 1234567.89
      const formatted = formatNumber(number)
      expect(formatted).toContain(',')
    })
  })

  describe('formatPercent', () => {
    it('formats percent with decimal places', () => {
      const percent = 12.345
      const formatted = formatPercent(percent)
      expect(formatted).toMatch(/12/)
      expect(formatted).toMatch(/%/)
    })

    it('formats zero percent', () => {
      const formatted = formatPercent(0)
      expect(formatted).toContain('0')
      expect(formatted).toContain('%')
    })

    it('formats 100 percent', () => {
      const formatted = formatPercent(100)
      expect(formatted).toContain('100')
      expect(formatted).toContain('%')
    })

    it('handles decimal percentages', () => {
      const formatted = formatPercent(33.33)
      expect(formatted).toContain('33')
      expect(formatted).toContain('%')
    })
  })

  describe('formatDate', () => {
    it('formats timestamp to date string', () => {
      const timestamp = 1609459200000 // 2021-01-01
      const formatted = formatDate(timestamp)
      expect(formatted).toMatch(/\d+\/\d+\/\d+/)
    })

    it('handles current date', () => {
      const now = Date.now()
      const formatted = formatDate(now)
      expect(formatted).toMatch(/\d+/)
    })

    it('formats past dates', () => {
      const pastDate = Date.now() - 86400000 // 1 day ago
      const formatted = formatDate(pastDate)
      expect(formatted).toMatch(/\d+/)
    })
  })

  describe('formatTime', () => {
    it('formats timestamp to time string', () => {
      const timestamp = 1609459200000 // 2021-01-01 00:00:00
      const formatted = formatTime(timestamp)
      expect(formatted).toMatch(/\d+:\d+/)
    })

    it('returns valid time format', () => {
      const now = Date.now()
      const formatted = formatTime(now)
      expect(formatted).toMatch(/\d+:\d+:\d+/)
    })
  })

  describe('isValidAddress', () => {
    it('validates correct Ethereum address', () => {
      const validAddress = '0x1234567890123456789012345678901234567890'
      expect(isValidAddress(validAddress)).toBe(true)
    })

    it('rejects invalid addresses', () => {
      expect(isValidAddress('not-an-address')).toBe(false)
    })

    it('rejects addresses without 0x prefix', () => {
      expect(isValidAddress('1234567890123456789012345678901234567890')).toBe(
        false
      )
    })

    it('rejects addresses with incorrect length', () => {
      expect(isValidAddress('0x123')).toBe(false)
    })

    it('rejects empty string', () => {
      expect(isValidAddress('')).toBe(false)
    })

    it('handles lowercase addresses', () => {
      const address = '0xabcdefghijklmnopqrstuvwxyz0123456789abcd'
      expect(isValidAddress(address)).toBe(true)
    })

    it('handles mixed case addresses', () => {
      const address = '0xAbCdEf1234567890aBcDeF1234567890AbCdEf12'
      expect(isValidAddress(address)).toBe(true)
    })
  })

  describe('sleep', () => {
    it('returns promise', () => {
      const result = sleep(10)
      expect(result).toBeInstanceOf(Promise)
    })

    it('resolves after specified time', async () => {
      const start = Date.now()
      await sleep(100)
      const end = Date.now()
      expect(end - start).toBeGreaterThanOrEqual(90)
    })
  })

  describe('retry', () => {
    it('retries failed function', async () => {
      let attempts = 0
      const fn = jest.fn(async () => {
        attempts++
        if (attempts < 3) throw new Error('Failed')
        return 'success'
      })

      const result = await retry(fn, { maxAttempts: 3, delay: 10 })
      expect(result).toBe('success')
      expect(fn).toHaveBeenCalledTimes(3)
    })

    it('respects max attempts', async () => {
      const fn = jest.fn(async () => {
        throw new Error('Always fails')
      })

      await expect(
        retry(fn, { maxAttempts: 2, delay: 10 })
      ).rejects.toThrow()

      expect(fn).toHaveBeenCalledTimes(2)
    })

    it('waits between retries', async () => {
      const fn = jest.fn(async () => {
        throw new Error('Failed')
      })

      const start = Date.now()
      try {
        await retry(fn, { maxAttempts: 2, delay: 50 })
      } catch (e) {
        // Expected to fail
      }

      const end = Date.now()
      expect(end - start).toBeGreaterThanOrEqual(40)
    })

    it('succeeds on first try', async () => {
      const fn = jest.fn(async () => 'success')

      const result = await retry(fn, { maxAttempts: 3, delay: 10 })
      expect(result).toBe('success')
      expect(fn).toHaveBeenCalledTimes(1)
    })
  })
})
