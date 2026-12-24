import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudSun,
  CloudMoon,
  X,
  Thermometer,
} from 'lucide-react'
import { condition, conditions, type City } from './api'
import { Retry } from '../Retry'

export default function Result({
  city,
  close,
}: {
  city: City
  close: () => void
}) {
  const { t, i18n } = useTranslation()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(timer)
  }, [])
  const query = useQuery({
    queryKey: ['current', city.id],
    queryFn: ({ signal }) => conditions(city, signal),
    refetchInterval: 600000,
  })
  const current = query.data?.current
  const sky = condition(current?.weather_code ?? -1)
  const day = current?.is_day
  const Icon = {
    clear: day ? Sun : Moon,
    mostlyClear: day ? CloudSun : CloudMoon,
    partial: day ? CloudSun : CloudMoon,
    cloudy: Cloud,
    fog: CloudFog,
    storm: CloudLightning,
    rain: CloudRain,
    drizzle: CloudRain,
    freezing: CloudRain,
    snow: CloudSnow,
    unknown: Thermometer,
  }[sky]
  const lang = i18n.language
  const country =
    city.country_code && /^[A-Z]{2}$/.test(city.country_code)
      ? new Intl.DisplayNames(lang, { type: 'region' }).of(city.country_code)
      : city.country
  const temp = (value: number) => Math.round(value).toLocaleString(lang) + '°C'
  return (
    <article className="glass result" aria-live="polite">
      <button className="close" aria-label={t('close')} onClick={close}>
        <X size={20} />
      </button>
      <h2>{city.name}</h2>
      <small>{[city.admin1, country].filter(Boolean).join(', ')}</small>
      {query.isFetching && !current ? (
        <p role="status">{t('loading')}</p>
      ) : query.isError ? (
        <Retry retry={() => void query.refetch()} />
      ) : (
        query.data &&
        current && (
          <>
            <div className="degrees">
              <Icon size={48} strokeWidth={1.5} />
              {temp(current.temperature_2m)}
            </div>
            <strong>{t(sky)}</strong>
            <p>
              {t('feels')} {temp(current.apparent_temperature)}
            </p>
            <p>
              {t('local')} ·{' '}
              {new Date(now).toLocaleTimeString(lang, {
                timeZone: query.data.timezone,
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </>
        )
      )}
    </article>
  )
}
