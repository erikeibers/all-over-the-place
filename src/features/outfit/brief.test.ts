import { it, expect } from 'vitest'
import { summarize } from './brief'
import {
  wardrobe,
  validateOutfit,
  type WeatherBrief,
} from '../../../shared/outfit'

const base: WeatherBrief = {
  purpose: 'outfit',
  language: 'pt-BR',
  feels: 26,
  wind: 0,
  uv: 0,
  sky: 'dry',
  rainChance: null,
}
const pieces = (b: Partial<WeatherBrief>) =>
  wardrobe({ ...base, ...b }).map((group) => group[0])
it('usa sensação, preserva zero e considera somente as próximas três horas', () => {
  const brief = summarize(
    {
      timezone: 'UTC',
      current: {
        temperature_2m: 4,
        apparent_temperature: 0,
        wind_speed_10m: 0,
        uv_index: 0,
        is_day: 1,
        weather_code: 0,
      },
      hourly: {
        time: [1, 2, 3, 4, 5],
        precipitation_probability: [100, 0, 52, null, 90],
      },
    },
    1000,
    'en',
  )
  expect(brief).toEqual({ ...base, feels: 0, language: 'en', rainChance: 52 })
})
it('ajusta peças nas fronteiras térmicas', () => {
  expect(pieces({ feels: 5 })).toContain('thermal')
  expect(pieces({ feels: 6 })).toContain('coat')
  expect(pieces({ feels: 21 })).not.toContain('cardigan')
  expect(pieces({ feels: 26, uv: 3 })).toEqual([
    'tee',
    'shorts',
    'sneakers',
    'hat',
  ])
})
it('evita guarda-chuva em vento forte ou tempestade e mantém proteção contra chuva e neve', () => {
  expect(pieces({ rainChance: 50 })).toContain('umbrella')
  expect(pieces({ sky: 'storm' })).not.toContain('umbrella')
  expect(pieces({ sky: 'rain', wind: 25 })).toEqual([
    'tee',
    'shorts',
    'raincoat',
    'boots',
  ])
  expect(pieces({ sky: 'snow', feels: -3 })).toEqual([
    'thermal',
    'lined',
    'parka',
    'boots',
    'scarf',
  ])
})
it('não permite que o modelo retire a camada de proteção', () => {
  expect(
    validateOutfit(
      { items: ['tee', 'shorts', 'sneakers'], text: 'Use uma camiseta leve.' },
      { ...base, sky: 'rain' },
    ),
  ).toBeUndefined()
})
