import { condition, type Forecast } from '../weather/api'
import { nextHours } from '../weather/time'

const hour = 3600
type AlertType = 'storm' | 'snow' | 'freezing' | 'precipitation'
type Signal = { type?: AlertType; complete: boolean }
type Period = { type: AlertType; start: number; end: number }
export type Alerts = {
  coverage: 'complete' | 'partial' | 'unavailable'
  periods: Period[]
}

function signal(
  code?: number | null,
  chance?: number | null,
): Signal | undefined {
  const sky = code == null ? 'unknown' : condition(code)
  const validChance = chance != null && chance >= 0 && chance <= 100
  if (sky === 'unknown' && !validChance) return
  if (sky === 'storm' || sky === 'snow' || sky === 'freezing')
    return { type: sky, complete: validChance }
  return {
    type: validChance && chance >= 50 ? 'precipitation' : undefined,
    complete: sky !== 'unknown' && validChance,
  }
}

// now em milissegundos. Os limites dos períodos são amostras em segundos Unix.
export function deriveAlerts(hourly: Forecast['hourly'], now: number): Alerts {
  const periods: Period[] = []
  if (!hourly || !Number.isFinite(now))
    return { coverage: 'unavailable', periods }

  // Resolver os índices antes de ordenar e aplicar o limite de 24 amostras.
  const samples = new Map<number, Signal>()
  const until = now + 24 * hour * 1000
  for (const [index, time] of hourly.time.entries()) {
    if (
      !Number.isSafeInteger(time) ||
      time * 1000 <= now ||
      time * 1000 > until ||
      samples.has(time)
    )
      continue
    const value = signal(
      hourly.weather_code?.[index],
      hourly.precipitation_probability?.[index],
    )
    if (value) samples.set(time, value)
  }
  if (!samples.size) return { coverage: 'unavailable', periods }

  const times = [...samples.keys()].sort((a, b) => a - b)
  const hours = nextHours(times, now)
  let complete = times.length === 24
  for (const { time, index } of hours) {
    const value = samples.get(time)
    if (!value?.complete || (index > 0 && time - times[index - 1] !== hour))
      complete = false
    if (!value?.type) continue
    const last = periods.at(-1)
    if (last?.type === value.type && time - last.end === hour) last.end = time
    else periods.push({ type: value.type, start: time, end: time })
  }
  return { coverage: complete ? 'complete' : 'partial', periods }
}
