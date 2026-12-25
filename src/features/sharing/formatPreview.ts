import type { TFunction } from 'i18next'
import { condition, type Forecast } from '../weather/api'

export type PreviewContext = {
  cityId: number
  place: string
  todayIndex: number
  updatedAt: number
  stale: boolean
}

export function formatPreview(
  { current, timezone, daily }: Forecast,
  { place, todayIndex, updatedAt, stale }: PreviewContext,
  pieces: string[],
  source: string,
  language: string,
  t: TFunction,
) {
  const timestamp = new Intl.DateTimeFormat(language, {
    timeZone: timezone,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(updatedAt)
  const temp = (value: number) =>
    Math.round(value).toLocaleString(language) + '°C'
  const low = daily?.temperature_2m_min?.[todayIndex]
  const high = daily?.temperature_2m_max?.[todayIndex]
  const chance = daily?.precipitation_probability_max?.[todayIndex]
  const today = []
  if (low != null) today.push(t('low') + ' ' + temp(low))
  if (high != null) today.push(t('high') + ' ' + temp(high))
  if (chance != null && chance >= 0 && chance <= 100)
    today.push(t('rainChance') + ' ' + chance + '%')

  return [
    place,
    (stale ? t('sharing.stale') : t('sharing.updated')) + ' · ' + timestamp,
    t(condition(current.weather_code)) + ' · ' + temp(current.temperature_2m),
    ...(today.length ? [t('today') + ' · ' + today.join(' · ')] : []),
    '',
    t('wear') + ' · ' + source,
    pieces.join(', '),
    '',
    'Open-Meteo',
  ].join('\n')
}
