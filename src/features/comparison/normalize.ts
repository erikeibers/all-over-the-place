import type { Forecast } from '../weather/api'
import { dayKey, localDays } from '../weather/time'

export function snapshot(data: Forecast, now: number, lang: string) {
  const { current, daily, timezone } = data
  const [today] = localDays(daily?.time ?? [], now, timezone)
  const index =
    today && dayKey(today.date, timezone) === dayKey(now, timezone)
      ? today.index
      : -1
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 })
  const metric = (value: number | null | undefined, unit = '') =>
    value == null ? '—' : number.format(value) + unit
  const clock = new Intl.DateTimeFormat(lang, {
    timeZone: timezone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'shortOffset',
  })
  return {
    clock: clock.format(now),
    temperature: metric(current.temperature_2m, '°C'),
    metrics: {
      feels: metric(current.apparent_temperature, '°C'),
      low: metric(daily?.temperature_2m_min?.[index], '°C'),
      high: metric(daily?.temperature_2m_max?.[index], '°C'),
      rainChance: metric(daily?.precipitation_probability_max?.[index], '%'),
      humidity: metric(current.relative_humidity_2m, '%'),
      wind: metric(current.wind_speed_10m, ' km/h'),
      uv: metric(current.uv_index),
      pressure: metric(current.pressure_msl, ' hPa'),
    },
  }
}
