import i18n from '../../i18n'
import type { Intent } from '../../../shared/intent'
import { wardrobe, type WeatherBrief } from '../../../shared/outfit'
import { condition, type Forecast } from '../weather/api'
import { dayKey, localDays } from '../weather/time'
import { summarize } from '../outfit/brief'

export function resolveDay(day: string, zone: string, now: number) {
  const today = dayKey(now, zone)
  if (day === 'now' || day === 'previous') return 'now'
  if (day === 'unclear' || day.includes('-')) return day
  const date = new Date(today)
  const weekday = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(day)
  const offset =
    weekday >= 0
      ? (weekday - date.getUTCDay() + 7) % 7
      : day === 'afterTomorrow'
        ? 2
        : day === 'tomorrow'
          ? 1
          : 0
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}
export function answer(data: Forecast, request: Intent, now: number) {
  const { language, topic, casual } = request
  const t = i18n.getFixedT(language)
  const day = resolveDay(request.day, data.timezone, now)
  let brief: WeatherBrief = summarize(data, now, language)
  let temp = data.current.temperature_2m.toLocaleString(language) + '°C'
  let code: number | null | undefined = data.current.weather_code
  const daily = data.daily
  if (day !== 'now') {
    const entry = localDays(daily?.time ?? [], now, data.timezone).find(
      (x) => dayKey(x.date, data.timezone) === day,
    )
    if (!entry || !daily)
      return {
        text: t(daily ? 'chat.range' : 'chat.missing'),
        day,
        available: false,
      }
    const i = entry.index
    const low = daily.temperature_2m_min?.[i],
      high = daily.temperature_2m_max?.[i]
    if (low == null || high == null)
      return { text: t('chat.missing'), day, available: false }
    temp =
      low.toLocaleString(language) + '–' + high.toLocaleString(language) + '°C'
    code = daily.weather_code?.[i]
    const sky = condition(code ?? -1)
    brief = {
      purpose: 'outfit',
      language,
      feels: low,
      wind: null,
      uv: null,
      sky:
        sky === 'snow' || sky === 'storm' || sky === 'unknown'
          ? sky
          : ['rain', 'freezing', 'drizzle'].includes(sky)
            ? 'rain'
            : 'dry',
      rainChance: daily.precipitation_probability_max?.[i] ?? null,
    }
  }
  const rain = brief.rainChance
  const label =
    day === 'now'
      ? t('chat.now')
      : new Intl.DateTimeFormat(language, {
          dateStyle: 'medium',
          timeZone: 'UTC',
        }).format(new Date(day))
  const sky = t(condition(code ?? -1))
  const facts = [label, temp, sky].join(' · ')
  const precipitation =
    t(day === 'now' ? 'chat.soon' : 'rainChance') +
    ' ' +
    (rain == null ? t('missing') : rain + '%')
  const lines = [casual ? t('chat.hey') + ' ' + facts : facts, precipitation]
  if (topic === 'outfit' || topic === 'travel') {
    const clothes = wardrobe(brief)
      .map((group) => t('pieces.' + group[0]))
      .join(', ')
    lines.push(
      t(
        topic === 'travel'
          ? 'chat.pack'
          : day === 'now'
            ? 'wear'
            : 'chat.morning',
      ) +
        ' — ' +
        clothes +
        '.',
    )
  }
  if (topic === 'activity') {
    const wet =
      ['storm', 'rain', 'snow'].includes(brief.sky) || (rain ?? 0) >= 50
    lines.push(t(wet ? 'chat.indoor' : 'chat.check'))
  }
  return { text: lines.join('\n'), day, available: true }
}
