import { condition, type Forecast } from '../weather/api'

export type Phase = 'dawn' | 'day' | 'dusk' | 'night'
export type Effect = 'stars' | 'rain' | 'snow'

export function phaseAt(
  now: number,
  day: boolean,
  rise?: number | null,
  set?: number | null,
): Phase {
  // Todos os instantes são absolutos. A data local já foi selecionada pelo dashboard.
  const seconds = now / 1000
  const twilight = 30 * 60
  if (rise && Math.abs(seconds - rise) <= twilight) return 'dawn'
  if (set && Math.abs(seconds - set) <= twilight) return 'dusk'
  if (rise && set && rise > 0 && set > rise)
    return seconds > rise && seconds < set ? 'day' : 'night'
  return day ? 'day' : 'night'
}

export function sceneFor(data: Forecast, now: number, index: number) {
  const { current, daily } = data
  const phase = phaseAt(
    now,
    !!current.is_day,
    daily?.sunrise?.[index],
    daily?.sunset?.[index],
  )
  const code = current.weather_code
  const sky = condition(code)
  const wet =
    sky === 'drizzle' || sky === 'freezing' || sky === 'rain' || sky === 'storm'
  const open = sky === 'clear' || sky === 'mostlyClear' || sky === 'partial'
  const effect: Effect | undefined = wet
    ? 'rain'
    : sky === 'snow'
      ? 'snow'
      : phase === 'night' && open
        ? 'stars'
        : undefined
  const density =
    sky === 'storm' || [65, 67, 75, 82, 86].includes(code)
      ? 1
      : sky === 'drizzle' || [61, 71, 77, 80].includes(code)
        ? 0.32
        : 0.62
  const speed = Math.min(Math.max(current.wind_speed_10m ?? 0, 0), 90)
  const bearing = current.wind_direction_10m
  const wind =
    bearing == null ? 0 : -Math.sin((bearing * Math.PI) / 180) * speed
  return { phase, sky, open, effect, density, wind }
}
export type Scene = ReturnType<typeof sceneFor>
