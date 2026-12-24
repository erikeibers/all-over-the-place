import { it, expect } from 'vitest'
import type { Forecast } from '../weather/api'
import { snapshot } from './normalize'
const now = Date.parse('2026-12-25T01:00Z')
const data: Forecast = {
  timezone: 'America/Sao_Paulo',
  current: {
    temperature_2m: 0,
    apparent_temperature: -2.5,
    relative_humidity_2m: 0,
    wind_speed_10m: 0,
    weather_code: 0,
    is_day: 0,
  },
  daily: {
    time: [
      Date.parse('2026-12-24T03:00Z') / 1000,
      Date.parse('2026-12-25T03:00Z') / 1000,
    ],
    temperature_2m_min: [-3, 5],
    precipitation_probability_max: [0, 60],
  },
}
it('identifica dia local, unidades e zero sem preencher dados ausentes', () => {
  const view = snapshot(data, now, 'pt-BR')
  expect(view.clock).toContain('22:00')
  expect(view.temperature).toBe('0°C')
  expect(view.metrics).toEqual({
    feels: '-2,5°C',
    low: '-3°C',
    high: '—',
    humidity: '0%',
    wind: '0 km/h',
    rainChance: '0%',
    uv: '—',
    pressure: '—',
  })
})
it('escolhe o dia correto no outro fuso e preserva dados ausentes', () => {
  const tokyo = {
    ...data,
    timezone: 'Asia/Tokyo',
    daily: {
      ...data.daily,
      time: [
        Date.parse('2026-12-23T15:00Z') / 1000,
        Date.parse('2026-12-24T15:00Z') / 1000,
      ],
    },
  }
  const view = snapshot(tokyo, now, 'en')
  expect(view.clock).toContain('10:00')
  expect(view.metrics.low).toBe('5°C')
  expect(view.metrics.feels).toBe('-2.5°C')
  expect(snapshot(tokyo, now - 3 * 86400000, 'en').metrics.low).toBe('—')
})
