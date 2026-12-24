import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  CalendarDays,
  Droplet,
} from 'lucide-react'
import { dayKey, nextHours, localDays } from './time'
import type { Forecast } from './api'
import Sky from './Sky'
function Rain({ chance }: { chance?: number | null }) {
  const { t } = useTranslation()
  return (
    <span className="chance">
      <Droplet size={14} />
      <span className="sr-only">{t('rainChance')} </span>
      {chance == null ? '—' : chance + '%'}
    </span>
  )
}
export default function Outlook({
  data,
  now,
}: {
  data: Forecast
  now: number
}) {
  const { t, i18n } = useTranslation()
  const { hourly, daily, timezone: timeZone } = data
  const rail = useRef<HTMLUListElement>(null)
  const clock = new Intl.DateTimeFormat(i18n.language, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const weekday = new Intl.DateTimeFormat(i18n.language, {
    timeZone,
    weekday: 'short',
  })
  const hours = nextHours(hourly?.time ?? [], now)
  const days = localDays(daily?.time ?? [], now, timeZone)
  const temp = (value?: number | null) =>
    value == null ? '—' : Math.round(value) + '°'
  function move(direction: number) {
    const el = rail.current
    if (el) el.scrollBy({ left: direction * Math.max(96, el.clientWidth - 96) })
  }
  return (
    <>
      <section className="glass forecast">
        <div className="forecast-heading">
          <h3>
            <Clock3 size={19} />
            {t('hours')}
          </h3>
          {hours.length > 0 && (
            <div className="flex">
              <button aria-label={t('previous')} onClick={() => move(-1)}>
                <ChevronLeft size={20} />
              </button>
              <button aria-label={t('next')} onClick={() => move(1)}>
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
        {hours.length && hourly ? (
          <ul ref={rail} className="hours" tabIndex={0} aria-label={t('hours')}>
            {hours.map(({ time, index: i }) => (
              <li key={time}>
                <time dateTime={new Date(time * 1000).toISOString()}>
                  {clock.format(time * 1000)}
                </time>
                <Sky code={hourly.weather_code?.[i]} day={hourly.is_day?.[i]} />
                <b>{temp(hourly.temperature_2m?.[i])}</b>
                <Rain chance={hourly.precipitation_probability?.[i]} />
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('missing')}</p>
        )}
      </section>
      <section className="glass forecast">
        <h3>
          <CalendarDays size={19} />
          {t('days')}
        </h3>
        {days.length && daily ? (
          <ul className="days">
            {days.map(({ date, index: i }) => (
              <li key={date}>
                <time dateTime={dayKey(date, timeZone)}>
                  {dayKey(date, timeZone) === dayKey(now, timeZone)
                    ? t('today')
                    : weekday.format(date)}
                </time>
                <Sky code={daily.weather_code?.[i]} />
                <span>
                  <span className="sr-only">{t('high')} </span>
                  <b>{temp(daily.temperature_2m_max?.[i])}</b>{' '}
                  <span className="sr-only">{t('low')} </span>
                  {temp(daily.temperature_2m_min?.[i])}
                </span>
                <Rain chance={daily.precipitation_probability_max?.[i]} />
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('missing')}</p>
        )}
      </section>
    </>
  )
}
