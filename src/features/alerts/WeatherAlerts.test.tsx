import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it } from 'vitest'
import '../../i18n'
import type { Forecast } from '../weather/api'
import WeatherAlerts from './WeatherAlerts'

afterEach(cleanup)
const now = Date.parse('2026-12-25T02:30Z')
const time = Array.from(
  { length: 24 },
  (_, i) => Date.parse('2026-12-25T03:00Z') / 1000 + i * 3600,
)
const data: Forecast = {
  timezone: 'America/Sao_Paulo',
  current: {
    temperature_2m: 20,
    apparent_temperature: 20,
    weather_code: 0,
    is_day: 0,
  },
}
const clear = {
  time,
  weather_code: time.map(() => 0),
  precipitation_probability: time.map(() => 0),
}

it('distingue dados ausentes, parciais e cobertura completa sem avisos', () => {
  function panel(hourly?: Forecast['hourly']) {
    return <WeatherAlerts data={{ ...data, hourly }} now={now} stale={false} />
  }
  const { rerender } = render(panel())
  expect(screen.getByText(/Dados horários indisponíveis/)).toBeVisible()
  rerender(panel({ ...clear, weather_code: [999, null] }))
  expect(screen.getByText(/Dados parciais/)).toBeVisible()
  expect(screen.queryByText(/Nenhuma condição/)).toBeNull()
  rerender(panel(clear))
  expect(screen.getByText(/Nenhuma condição/)).toBeVisible()
  expect(screen.queryByRole('list')).toBeNull()
})

it('mantém avisos válidos na falha, retira os vencidos e sinaliza recuperação', () => {
  const forecast = {
    ...data,
    hourly: { time: time.slice(0, 3), weather_code: [95, null, 71] },
  }
  const { rerender } = render(<WeatherAlerts data={forecast} now={now} stale />)
  expect(screen.getByText(/Falha na atualização/)).toBeVisible()
  expect(screen.getByText(/Dados parciais/)).toBeVisible()
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
  expect(screen.getByText('Tempestade')).toBeVisible()
  rerender(<WeatherAlerts data={forecast} now={time[0] * 1000} stale={false} />)
  expect(screen.queryByText(/Falha na atualização/)).toBeNull()
  expect(screen.queryByText('Tempestade')).toBeNull()
  expect(screen.getByText('Neve')).toBeVisible()
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})
