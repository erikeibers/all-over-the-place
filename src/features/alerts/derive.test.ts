import { expect, it } from 'vitest'
import { deriveAlerts } from './derive'

const now = Date.parse('2026-11-01T04:00:00Z')
const at = (hours: number) => now / 1000 + hours * 3600
const time = Array.from({ length: 24 }, (_, i) => at(i + 1))
const clear = {
  time,
  weather_code: time.map(() => 0),
  precipitation_probability: time.map(() => 0),
}

it('AC01 — respeita os dois limites inclusivos e não arredonda a chance', () => {
  const chances = [-1, 0, 49, 49.99, 50, 100, 101, NaN, Infinity]
  expect(
    deriveAlerts(
      {
        time: time.slice(0, chances.length),
        weather_code: clear.weather_code,
        precipitation_probability: chances,
      },
      now,
    ),
  ).toEqual({
    coverage: 'partial',
    periods: [{ type: 'precipitation', start: at(5), end: at(6) }],
  })
})

it.each([
  ['storm', [95, 96, 99]],
  ['snow', [71, 73, 75, 77, 85, 86]],
  ['freezing', [56, 57, 66, 67]],
] as const)('AC02 — prioriza %s mesmo com chance ausente', (type, codes) => {
  for (const code of codes) {
    for (const chance of [90, null]) {
      expect(
        deriveAlerts(
          {
            time: [at(1)],
            weather_code: [code],
            precipitation_probability: [chance],
          },
          now,
        ).periods,
      ).toEqual([{ type, start: at(1), end: at(1) }])
    }
  }
})

it('AC03 — exclui agora e o que passa de 24 h, preserva lacunas e o primeiro registro útil', () => {
  const times = [0, 1, 2, 2, 4, 24, 25].map(at)
  expect(
    deriveAlerts(
      { time: times, weather_code: [95, 95, 95, 71, 95, 95, 95] },
      now,
    ),
  ).toEqual({
    coverage: 'partial',
    periods: [
      { type: 'storm', start: at(1), end: at(2) },
      { type: 'storm', start: at(4), end: at(4) },
      { type: 'storm', start: at(24), end: at(24) },
    ],
  })
})

it('AC03 — ordena sem alterar a entrada, alinha sinais e separa mudanças de tipo', () => {
  const times = [at(4), NaN, at(1), at(3), at(2), at(1), at(5) + 0.5]
  const hourly = {
    time: [...times],
    weather_code: [71, 95, null, 95, 0, 56, 71],
    precipitation_probability: [null, null, null, 90, 50],
  }
  expect(deriveAlerts(hourly, now).periods).toEqual([
    { type: 'freezing', start: at(1), end: at(1) },
    { type: 'precipitation', start: at(2), end: at(2) },
    { type: 'storm', start: at(3), end: at(3) },
    { type: 'snow', start: at(4), end: at(4) },
  ])
  expect(hourly.time).toEqual(times)
})

it('AC03 — duplicata não desloca a última hora, inclusive na virada do horário de verão', () => {
  const times = [at(1), ...time]
  expect(
    deriveAlerts(
      {
        time: times,
        weather_code: times.map(() => 71),
        precipitation_probability: times.map(() => 0),
      },
      now,
    ),
  ).toEqual({
    coverage: 'complete',
    periods: [{ type: 'snow', start: at(1), end: at(24) }],
  })
})

it('AC04 — distingue ausência de dados de 24 horas completas sem critérios atingidos', () => {
  expect(deriveAlerts(clear, now + 12345)).toEqual({
    coverage: 'complete',
    periods: [],
  })
  for (const hourly of [
    undefined,
    { time: [] },
    { time },
    { time: [at(0), at(25)], weather_code: [95, 71] },
    {
      time,
      weather_code: [999, null],
      precipitation_probability: [null, 101, -1],
    },
  ]) {
    expect(deriveAlerts(hourly, now)).toEqual({
      coverage: 'unavailable',
      periods: [],
    })
  }
})

it('AC04 — preserva sinais isolados e distingue zero de ausência', () => {
  expect(deriveAlerts({ time, weather_code: [0] }, now)).toEqual({
    coverage: 'partial',
    periods: [],
  })
  expect(deriveAlerts({ time, precipitation_probability: [0] }, now)).toEqual({
    coverage: 'partial',
    periods: [],
  })
  expect(
    deriveAlerts(
      {
        ...clear,
        weather_code: [999, ...clear.weather_code.slice(1)],
        precipitation_probability: [
          60,
          ...clear.precipitation_probability.slice(1),
        ],
      },
      now,
    ),
  ).toEqual({
    coverage: 'partial',
    periods: [{ type: 'precipitation', start: at(1), end: at(1) }],
  })
  expect(
    deriveAlerts(
      {
        ...clear,
        precipitation_probability: [
          ...clear.precipitation_probability.slice(1),
          null,
        ],
      },
      now,
    ).coverage,
  ).toBe('partial')
  expect(
    deriveAlerts({ ...clear, time: [at(0.5), ...time.slice(1)] }, now).coverage,
  ).toBe('partial')
})
