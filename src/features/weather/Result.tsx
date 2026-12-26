import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  Sun,
  X,
  Droplets,
  Wind,
  Gauge,
  Sunrise,
  Sunset,
  Leaf,
  RotateCw,
} from 'lucide-react'
import { condition, conditions, airQuality, type City } from './api'
import { localDays, dayKey } from './time'
import { Retry } from '../Retry'
import Sky from './Sky'
import Outlook from './Outlook'
import Landscape from '../../Landscape'
import { sceneFor } from '../atmosphere/scene'
import OutfitCard from '../outfit/OutfitCard'
import Trip from '../travel/Trip'
import WeatherAlerts from '../alerts/WeatherAlerts'

export default function Result({
  paused,
  city,
  close,
}: {
  paused: boolean
  city: City
  close: () => void
}) {
  const { t, i18n } = useTranslation()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(timer)
  }, [])
  const heading = useRef<HTMLHeadingElement>(null)
  const key = [city.id, city.latitude, city.longitude]
  const query = useQuery({
    queryKey: ['current', ...key],
    queryFn: ({ signal }) => conditions(city, signal),
    refetchInterval: 600000,
  })
  const air = useQuery({
    queryKey: ['air', ...key],
    queryFn: ({ signal }) => airQuality(city, signal),
    refetchInterval: 1800000,
  })
  function retryForecast() {
    heading.current?.focus()
    void query.refetch()
  }
  const data = query.data
  const lang = i18n.language
  const country =
    city.country_code && /^[A-Z]{2}$/.test(city.country_code)
      ? new Intl.DisplayNames(lang, { type: 'region' }).of(city.country_code)
      : city.country
  const clock = new Intl.DateTimeFormat(lang, {
    timeZone: data?.timezone,
    hour: '2-digit',
    minute: '2-digit',
  })
  const number = (value?: number | null, unit = '') =>
    value == null
      ? '—'
      : value.toLocaleString(lang, { maximumFractionDigits: 1 }) + unit
  const current = data?.current
  const today = data && localDays(data.daily?.time ?? [], now, data.timezone)[0]
  const todayIndex =
    data &&
    today &&
    dayKey(today.date, data.timezone) === dayKey(now, data.timezone)
      ? today.index
      : -1
  function sunTime(value?: number | null) {
    return value == null || value <= 0 ? '—' : clock.format(value * 1000)
  }
  const metrics = [
    {
      title: 'humidity',
      icon: Droplets,
      value: number(current?.relative_humidity_2m, '%'),
    },
    {
      title: 'wind',
      icon: Wind,
      value: number(current?.wind_speed_10m, ' km/h'),
    },
    {
      title: 'pressure',
      icon: Gauge,
      value: number(current?.pressure_msl, ' hPa'),
    },
    { title: 'uv', icon: Sun, value: number(current?.uv_index) },
    {
      title: 'sunrise',
      icon: Sunrise,
      value: sunTime(data?.daily?.sunrise?.[todayIndex]),
    },
    {
      title: 'sunset',
      icon: Sunset,
      value: sunTime(data?.daily?.sunset?.[todayIndex]),
    },
    {
      title: 'air',
      icon: Leaf,
      value: air.isPending
        ? '…'
        : air.isError
          ? '—'
          : number(air.data, ' US AQI'),
    },
  ]
  const temp = (value: number) => Math.round(value).toLocaleString(lang) + '°C'
  return (
    <article className="dashboard">
      <Landscape
        paused={paused}
        scene={data && sceneFor(data, now, todayIndex)}
      />
      <div className="summary">
        <div className="glass result" aria-live="polite">
          <button className="close" aria-label={t('close')} onClick={close}>
            <X size={20} />
          </button>
          <h2 ref={heading} tabIndex={-1}>
            {city.name}
          </h2>
          <small>{[city.admin1, country].filter(Boolean).join(', ')}</small>
          {!data || !current ? (
            query.isError ? (
              <Retry retry={retryForecast} />
            ) : (
              <p role="status">{t('loading')}</p>
            )
          ) : (
            <>
              <div className="degrees">
                <Sky
                  code={current.weather_code}
                  day={current.is_day}
                  size={52}
                />
                {temp(current.temperature_2m)}
              </div>
              <strong>{t(condition(current.weather_code))}</strong>
              <p>
                {t('feels')} {temp(current.apparent_temperature)}
              </p>
              <p>
                {t('local')} · {clock.format(now)}
              </p>
              {query.isError && (
                <p>
                  {t('stale')} {clock.format(query.dataUpdatedAt)}{' '}
                  <button onClick={retryForecast}>{t('retry')}</button>
                </p>
              )}
            </>
          )}
        </div>
        {data && (
          <dl className="glass metrics">
            {metrics.map(({ title, icon: Icon, value }) => (
              <div key={title} className={title === 'air' ? 'air' : undefined}>
                <dt>
                  <Icon size={17} />
                  {t(title)}
                </dt>
                <dd>
                  {value === '—' ? (
                    <span aria-label={t('missing')} role="img">
                      —
                    </span>
                  ) : (
                    value
                  )}
                  {title === 'air' && air.isError && (
                    <button
                      aria-label={t('airRetry')}
                      onClick={() => void air.refetch()}
                    >
                      <RotateCw size={16} />
                    </button>
                  )}
                </dd>
              </div>
            ))}
            <div className="source">
              <dt>{t('data')}</dt>
              <dd>
                <a href="https://atmosphere.copernicus.eu/">CAMS</a> ·{' '}
                <a href="https://open-meteo.com/en/docs/air-quality-api">
                  Open-Meteo
                </a>
              </dd>
            </div>
          </dl>
        )}
      </div>
      {data && <WeatherAlerts data={data} now={now} stale={query.isError} />}
      {data && (
        <OutfitCard
          data={data}
          now={now}
          preview={{
            cityId: city.id,
            place: [city.name, city.admin1, country].filter(Boolean).join(', '),
            todayIndex,
            updatedAt: query.dataUpdatedAt,
            stale: query.isError,
          }}
        />
      )}
      {data && <Trip data={data} city={city} now={now} />}
      {data && <Outlook data={data} now={now} />}
    </article>
  )
}
