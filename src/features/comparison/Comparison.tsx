import { useEffect, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { Clock3, MapPin, ArrowUpRight, Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { condition, conditions, type City } from '../weather/api'
import { Retry } from '../Retry'
import Sky from '../weather/Sky'
import { snapshot } from './normalize'
import './comparison.css'

export type Slot = 0 | 1
export type Pair = City[]

export default function Comparison({
  pair,
  slot,
  change,
  details,
}: {
  pair: Pair
  slot: Slot
  change: (index: Slot) => void
  details: (city: City) => void
}) {
  const { t, i18n } = useTranslation()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(timer)
  }, [])
  const results = useQueries({
    queries: pair.map((place) => ({
      queryKey: ['current', place.id, place.latitude, place.longitude],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        conditions(place, signal),
      refetchInterval: 600000,
    })),
  })
  const first = results[0]?.data
  const second = results[1]?.data
  const delta =
    first && second && !results[0].isError && !results[1].isError
      ? Math.round(
          (first.current.temperature_2m - second.current.temperature_2m) * 10,
        ) / 10
      : undefined
  return (
    <div className="comparison">
      {delta !== undefined && (
        <p role="status" className="difference glass">
          {delta === 0
            ? t('compare.same')
            : t('compare.warmer', {
                city: pair[delta > 0 ? 0 : 1]?.name,
                value: Math.abs(delta).toLocaleString(i18n.language),
              })}
        </p>
      )}
      {([0, 1] as const).map((index) => {
        const place = pair[index]
        const query = results[index]
        const data = query?.data
        const view = data && snapshot(data, now, i18n.language)
        const label = t(index === 0 ? 'compare.first' : 'compare.second')
        const country =
          place?.country_code && /^[A-Z]{2}$/.test(place.country_code)
            ? new Intl.DisplayNames(i18n.language, { type: 'region' }).of(
                place.country_code,
              )
            : place?.country
        return (
          <article
            className="glass compare-card"
            key={index}
            aria-label={label}
          >
            <button
              type="button"
              className="choose-slot"
              disabled={index === 1 && !pair[0]}
              onClick={() => change(index)}
              aria-pressed={slot === index}
              aria-label={label}
            >
              <MapPin size={17} />
              {label}
              <Pencil size={15} />
            </button>
            {!place ? (
              <p className="compare-empty">
                {t(index === 0 ? 'compare.start' : 'compare.add')}
              </p>
            ) : (
              <>
                <h2>{place.name}</h2>
                <p>
                  {[place.admin1, country ?? place.country_code]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                {query?.isPending && <p role="status">{t('loading')}</p>}
                {query?.isError && (
                  <>
                    {data && (
                      <p>
                        {t('stale')}{' '}
                        {new Intl.DateTimeFormat(i18n.language, {
                          timeZone: data.timezone,
                          timeStyle: 'short',
                        }).format(query.dataUpdatedAt)}
                      </p>
                    )}
                    <Retry retry={() => void query.refetch()} />
                  </>
                )}
                {data && view && (
                  <>
                    <p className="compare-clock">
                      <Clock3 size={16} />
                      {view.clock}
                    </p>
                    <div className="compare-temp">
                      <Sky
                        size={40}
                        code={data.current.weather_code}
                        day={data.current.is_day}
                      />
                      {view.temperature}
                    </div>
                    <p>{t(condition(data.current.weather_code))}</p>
                    <dl>
                      {Object.entries(view.metrics).map(([key, value]) => (
                        <div key={key}>
                          <dt>{t(key)}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <button
                      className="compare-details"
                      onClick={() => details(place)}
                    >
                      {t('compare.details')}
                      <ArrowUpRight size={18} />
                    </button>
                  </>
                )}
              </>
            )}
          </article>
        )
      })}
    </div>
  )
}
