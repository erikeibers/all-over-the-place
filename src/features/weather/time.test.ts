import { it, expect } from 'vitest'
import { dayKey, nextHours, localDays } from './time'
it('usa a data no destino e atravessa a meia-noite sem repetir horas', () => {
  const now = Date.parse('2026-12-25T02:45Z')
  const times = Array.from(
    { length: 48 },
    (_, i) => Date.parse('2026-12-24T03:00Z') / 1000 + 3600 * i,
  )
  expect(dayKey(now, 'America/Sao_Paulo')).toBe('2026-12-24')
  expect(dayKey(now, 'Asia/Tokyo')).toBe('2026-12-25')
  const hours = nextHours(times, now)
  expect(hours).toHaveLength(24)
  expect(hours[0].index).toBe(24)
  expect(nextHours(times, now + 24 * 3600000)).toEqual([])
})
it('preserva os sete dias da API quando o fuso muda para o horário de inverno', () => {
  const midnight = Date.parse('2026-11-01T04:00Z')
  const days = localDays(
    Array.from({ length: 7 }, (_, i) => midnight / 1000 + i * 86400),
    midnight,
    'America/New_York',
  )
  expect(days).toHaveLength(7)
  expect(dayKey(days[1].date, 'America/New_York')).toBe('2026-11-02')
})
