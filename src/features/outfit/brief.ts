import { condition, type Forecast } from '../weather/api'
import { nextHours } from '../weather/time'
import type { WeatherBrief } from '../../../shared/outfit'

export function summarize(
  data: Forecast,
  now: number,
  language: string,
): WeatherBrief {
  const { current, hourly } = data
  const sky = condition(current.weather_code)
  const chances = nextHours(hourly?.time ?? [], now)
    .slice(0, 3)
    .map(({ index }) => hourly?.precipitation_probability?.[index])
    .filter((v): v is number => v != null)
  return {
    purpose: 'outfit',
    language: language === 'en' ? 'en' : 'pt-BR',
    feels: current.apparent_temperature,
    wind: current.wind_speed_10m ?? null,
    uv: current.uv_index ?? null,
    sky:
      sky === 'storm' || sky === 'snow' || sky === 'unknown'
        ? sky
        : ['rain', 'freezing', 'drizzle'].includes(sky)
          ? 'rain'
          : 'dry',
    rainChance: chances.length ? Math.max(...chances) : null,
  }
}
