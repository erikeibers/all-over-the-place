import { z } from 'zod'
import type { Forecast } from '../weather/api'
import { dailyNoon, dayKey } from '../weather/time'

const date = z.iso.date()
// UTC serve apenas para numerar datas civis, sem medir horas entre meias-noites locais.
const dayNumber = (key: string) => Date.parse(key) / 86_400_000
const isoDay = (day: number) =>
  new Date(day * 86_400_000).toISOString().slice(0, 10)

function missingRanges(first: number, last: number, covered: number[]) {
  const gaps: { start: string; end: string }[] = []
  let next = first
  for (const day of covered) {
    if (next < day) gaps.push({ start: isoDay(next), end: isoDay(day - 1) })
    next = day + 1
  }
  if (next <= last) gaps.push({ start: isoDay(next), end: isoDay(last) })
  return gaps
}

export type Coverage = Extract<ReturnType<typeof travelCoverage>, { ok: true }>

export function travelCoverage(
  start: string,
  end: string,
  forecast: Forecast,
  now: number,
) {
  if (!date.safeParse(start).success)
    return { ok: false, field: 'start', error: 'invalidDate' } as const
  if (!date.safeParse(end).success)
    return { ok: false, field: 'end', error: 'invalidDate' } as const

  const { timezone, daily } = forecast
  const today = dayKey(now, timezone)
  if (start < today)
    return { ok: false, field: 'start', error: 'past' } as const
  if (end < start)
    return { ok: false, field: 'end', error: 'beforeStart' } as const

  const first = dayNumber(start)
  const last = dayNumber(end)
  const horizon = Math.min(last, dayNumber(today) + 6)
  const days = new Set<number>()
  let summary: { min: number; max: number; rainChance: number | null } | null =
    null

  // Aplicar o limite por data para que duplicatas não consumam a janela de sete dias.
  if (daily) {
    for (const [index, time] of daily.time.entries()) {
      const noon = dailyNoon(time)
      if (!Number.isFinite(new Date(noon).getTime())) continue
      const day = dayNumber(dayKey(noon, timezone))
      if (day < first || day > horizon || days.has(day)) continue
      const min = daily.temperature_2m_min?.[index]
      const max = daily.temperature_2m_max?.[index]
      if (
        min == null ||
        max == null ||
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min > max
      )
        continue
      days.add(day)
      summary ??= { min, max, rainChance: null }
      summary.min = Math.min(summary.min, min)
      summary.max = Math.max(summary.max, max)
      const rain = daily.precipitation_probability_max?.[index]
      if (rain != null && rain >= 0 && rain <= 100)
        summary.rainChance = Math.max(summary.rainChance ?? 0, rain)
    }
  }

  const covered = [...days].sort((a, b) => a - b)
  return {
    ok: true,
    total: last - first + 1,
    covered: covered.map(isoDay),
    gaps: missingRanges(first, last, covered),
    summary,
  } as const
}
