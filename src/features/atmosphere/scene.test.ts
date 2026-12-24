import { describe, expect, it } from 'vitest'
import { phaseAt, sceneFor } from './scene'
import type { Forecast } from '../weather/api'

const rise = Date.parse('2026-12-24T09:00Z') / 1000
const set = rise + 12 * 3600
function data(code: number, day: 0 | 1 = 1): Forecast {
  return {
    timezone: 'America/Sao_Paulo',
    current: {
      temperature_2m: 15,
      apparent_temperature: 15,
      weather_code: code,
      is_day: day,
      wind_speed_10m: 22,
      wind_direction_10m: 90,
    },
  }
}
describe('fase solar', () => {
  it('usa os instantes locais mesmo com is_day defasado', () => {
    expect(phaseAt((rise - 1801) * 1000, true, rise, set)).toBe('night')
    expect(phaseAt((rise - 1800) * 1000, false, rise, set)).toBe('dawn')
    expect(phaseAt((rise + 1801) * 1000, false, rise, set)).toBe('day')
    expect(phaseAt(set * 1000, true, rise, set)).toBe('dusk')
    expect(phaseAt((set + 1801) * 1000, true, rise, set)).toBe('night')
  })
  it('preserva dia e noite polares sem horários válidos', () => {
    expect(phaseAt(1000, true, null, null)).toBe('day')
    expect(phaseAt(1000, false, 0, 0)).toBe('night')
  })
})
it.each([
  [0, 'clear', undefined],
  [1, 'mostlyClear', undefined],
  [2, 'partial', undefined],
  [3, 'cloudy', undefined],
  [48, 'fog', undefined],
  [51, 'drizzle', 'rain'],
  [57, 'freezing', 'rain'],
  [63, 'rain', 'rain'],
  [86, 'snow', 'snow'],
  [99, 'storm', 'rain'],
  [100, 'unknown', undefined],
] as const)('mapeia código %i', (code, sky, effect) => {
  const actual = sceneFor(data(code), 0, -1)
  expect(actual.sky).toBe(sky)
  expect(actual.effect).toBe(effect)
})
it('mostra estrelas à noite somente com céu aberto', () => {
  expect(sceneFor(data(0, 0), 0, -1).effect).toBe('stars')
  expect(sceneFor(data(3, 0), 0, -1).effect).toBeUndefined()
})
it('distingue intensidade e limita deriva com vento forte', () => {
  const heavy = data(65)
  heavy.current.wind_direction_10m = 270
  heavy.current.wind_speed_10m = 200
  const light = sceneFor(data(61), 0, -1)
  expect(light.wind).toBe(-22)
  expect(sceneFor(heavy, 0, -1).wind).toBe(90)
  expect(sceneFor(heavy, 0, -1).density).toBeGreaterThan(light.density)
})
