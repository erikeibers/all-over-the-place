import { expect, it } from 'vitest'
import type { Forecast } from '../weather/api'
import { travelCoverage } from './coverage'

const now = Date.parse('2026-12-31T12:00Z')
const today = '2026-12-31'
const times = Array.from(
  { length: 8 },
  (_, i) => Date.parse(today) / 1000 + i * 86400,
)

function forecast(daily?: Forecast['daily'], timezone = 'UTC'): Forecast {
  return {
    timezone,
    current: {
      temperature_2m: 20,
      apparent_temperature: 20,
      weather_code: 0,
      is_day: 1,
    },
    daily,
  }
}

it.each([
  ['America/Sao_Paulo', '2026-12-31', '2026-12-31T03:00Z'],
  ['Asia/Tokyo', '2027-01-01', '2026-12-31T15:00Z'],
])(
  'aceita um dia no calendário de %s no mesmo instante',
  (zone, key, midnight) => {
    const data = forecast(
      {
        time: [Date.parse(midnight) / 1000],
        temperature_2m_min: [0],
        temperature_2m_max: [0],
      },
      zone,
    )
    expect(
      travelCoverage(key, key, data, Date.parse('2027-01-01T01:00Z')),
    ).toEqual({
      ok: true,
      total: 1,
      covered: [key],
      gaps: [],
      summary: { min: 0, max: 0, rainChance: null },
    })
  },
)

it('conta dias civis durante a mudança de horário em Nova York', () => {
  const midnight = Date.parse('2026-11-01T04:00Z')
  const data = forecast(
    {
      time: [midnight / 1000, midnight / 1000 + 86400],
      temperature_2m_min: [-3, 1],
      temperature_2m_max: [2, 4],
    },
    'America/New_York',
  )
  expect(
    travelCoverage('2026-11-01', '2026-11-02', data, midnight),
  ).toMatchObject({
    total: 2,
    covered: ['2026-11-01', '2026-11-02'],
    gaps: [],
  })
})

it.each([
  ['', today, 'start', 'invalidDate'],
  [today, '', 'end', 'invalidDate'],
  ['2027-2-01', '2027-02-10', 'start', 'invalidDate'],
  [today, '2027-02-29', 'end', 'invalidDate'],
  ['2026-12-30', today, 'start', 'past'],
  ['2027-01-01', today, 'end', 'beforeStart'],
])('rejeita "%s" até "%s" e identifica o campo', (start, end, field, error) => {
  expect(travelCoverage(start, end, forecast(), now)).toEqual({
    ok: false,
    field,
    error,
  })
})

it('resume só o intervalo solicitado, em ordem e sem repetir uma data', () => {
  const data = forecast({
    time: [times[2], times[0], times[1], times[1], times[3]],
    temperature_2m_min: [8, 0, 4, -50, -60],
    temperature_2m_max: [15, 1, 12, 50, 60],
    precipitation_probability_max: [30, 0, null, 90, 100],
  })
  expect(travelCoverage(today, '2027-01-02', data, now)).toEqual({
    ok: true,
    total: 3,
    covered: [today, '2027-01-01', '2027-01-02'],
    gaps: [],
    summary: { min: 0, max: 15, rainChance: 30 },
  })
  expect(travelCoverage(today, today, data, now)).toMatchObject({
    summary: { rainChance: 0 },
  })
  expect(travelCoverage('2027-01-01', '2027-01-01', data, now)).toMatchObject({
    summary: { min: 4, max: 12, rainChance: null },
  })
})

it('separa a lacuna interna dos dias além da janela de sete dias', () => {
  const data = forecast({
    time: times,
    temperature_2m_min: [0, null, 2, 3, 4, 5, 6, -20],
    temperature_2m_max: [1, 90, 3, 4, 5, 6, 7, 80],
    precipitation_probability_max: [null, 80, -1, 101],
  })
  expect(travelCoverage(today, '2027-01-08', data, now)).toEqual({
    ok: true,
    total: 9,
    covered: [
      today,
      '2027-01-02',
      '2027-01-03',
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
    ],
    gaps: [
      { start: '2027-01-01', end: '2027-01-01' },
      { start: '2027-01-07', end: '2027-01-08' },
    ],
    summary: { min: 0, max: 7, rainChance: null },
  })
})

it('preserva o sétimo dia após duplicata e ignora temperaturas incoerentes ou incompletas', () => {
  const data = forecast({
    time: [times[0], ...times.slice(0, 7)],
    temperature_2m_min: [2, 1, 2, 3, 4, 5, 6, 7],
    temperature_2m_max: [1, 1, 1, null, 4, 5, 6, 7],
  })
  expect(travelCoverage(today, '2027-01-06', data, now)).toMatchObject({
    covered: [today, '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06'],
    gaps: [{ start: '2027-01-01', end: '2027-01-02' }],
  })
})

it('sem série diária, inclui o dia bissexto e retorna uma única lacuna', () => {
  const start = '2028-02-28',
    end = '2028-03-01'
  expect(travelCoverage(start, end, forecast(), now)).toEqual({
    ok: true,
    total: 3,
    covered: [],
    gaps: [{ start, end }],
    summary: null,
  })
})

it('não extrapola uma previsão para uma viagem longa após o horizonte', () => {
  const start = '2027-01-07',
    end = '9999-12-31'
  const data = forecast({
    time: [times[7]],
    temperature_2m_min: [1],
    temperature_2m_max: [2],
  })
  expect(travelCoverage(start, end, data, now)).toMatchObject({
    ok: true,
    covered: [],
    gaps: [{ start, end }],
    summary: null,
  })
})
