import {
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  Info,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Forecast } from '../weather/api'
import { deriveAlerts } from './derive'
import './alerts.css'

const icons = {
  storm: CloudLightning,
  freezing: CloudRain,
  snow: CloudSnow,
  precipitation: Droplets,
}

export default function WeatherAlerts({
  data,
  now,
  stale,
}: {
  data: Forecast
  now: number
  stale: boolean
}) {
  const { t, i18n } = useTranslation()
  const { coverage, periods } = deriveAlerts(data.hourly, now)
  const clock = new Intl.DateTimeFormat(i18n.language, {
    timeZone: data.timezone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  })
  function stamp(seconds: number) {
    const instant = new Date(seconds * 1000)
    return <time dateTime={instant.toISOString()}>{clock.format(instant)}</time>
  }

  return (
    <section className="glass weather-alerts" aria-labelledby="alerts-title">
      <div className="alerts-heading">
        <h3 id="alerts-title">{t('alerts.title')}</h3>
        <span>
          <Info size={15} aria-hidden="true" />
          {t('alerts.unofficial')}
        </span>
      </div>
      <div aria-live="polite">
        {stale && <p className="alerts-stale">{t('alerts.stale')}</p>}
        {coverage !== 'complete' && <p>{t('alerts.' + coverage)}</p>}
        {coverage === 'complete' && !periods.length && (
          <p>{t('alerts.none')}</p>
        )}
        {periods.length > 0 && (
          <ul>
            {periods.map(({ type, start, end }) => {
              const Icon = icons[type]
              return (
                <li key={start}>
                  <Icon size={22} aria-hidden="true" />
                  <div>
                    <strong>{t('alerts.' + type)}</strong>
                    <div>
                      {stamp(start)}
                      {start !== end && (
                        <>
                          {' '}
                          {t('alerts.to')} {stamp(end)}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
