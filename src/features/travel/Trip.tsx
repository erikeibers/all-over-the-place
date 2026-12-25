import { useState } from 'react'
import { ChevronDown, Luggage } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { City, Forecast } from '../weather/api'
import { Checklist } from './Checklist'
import { dayKey } from '../weather/time'
import { travelCoverage, type Coverage } from './coverage'
import { basics, clothingGroups } from '../../../shared/travel'
import { useTravelAdvice, type Suggestion } from './useTravelAdvice'

function PackingList({
  coverage,
  city,
  interval,
  suggestion,
}: {
  coverage: Coverage
  city: City
  interval: { start: string; end: string }
  suggestion?: Suggestion
}) {
  const { t, i18n } = useTranslation()
  const [checked, setChecked] = useState<string[]>([])
  const { summary, covered, total, gaps } = coverage
  const groups = clothingGroups(summary ?? undefined)
  const selected = suggestion?.items
  const essentials =
    selected?.filter((id) => basics.some((basic) => basic === id)) ?? basics
  const clothes = groups.map(
    (group) =>
      group.find((id) => checked.includes(id)) ??
      group.find((id) => selected?.includes(id)) ??
      group[0],
  )
  const items = [...essentials, ...clothes]
  const format = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  const dates = gaps.map(({ start, end }) => {
    const from = format.format(Date.parse(start))
    return start === end
      ? from
      : t('trip.range', { start: from, end: format.format(Date.parse(end)) })
  })
  return (
    <div className="packing">
      <div role="status">
        <strong>
          {t('trip.coverage', {
            city: city.name,
            covered: covered.length,
            total,
          })}
        </strong>
        {summary ? (
          <>
            <p>
              {summary.min.toLocaleString(i18n.language)} °C –{' '}
              {summary.max.toLocaleString(i18n.language)} °C
              {' · '}
              {t('trip.rain')}{' '}
              {summary.rainChance == null
                ? '—'
                : summary.rainChance.toLocaleString(i18n.language) + '%'}
            </p>
            {dates.length > 0 && (
              <p>{t('trip.gaps', { dates: dates.join(', ') })}</p>
            )}
          </>
        ) : (
          <p>{t('trip.none')}</p>
        )}
      </div>
      <Checklist
        trip={{
          version: 1,
          cityId: city.id,
          destination: [
            city.name,
            city.admin1,
            city.country ?? city.country_code,
          ]
            .filter(Boolean)
            .join(', '),
          ...interval,
          items,
          checked: checked.filter((id) => items.includes(id)),
        }}
        toggle={setChecked}
      >
        <span className="advice-source" role="status">
          {selected ? t('aiOutfit') : t('localOutfit')}
          {suggestion?.status === 'pending' && t('trip.pending')}
          {suggestion?.status === 'failed' && t('trip.failed')}
        </span>
      </Checklist>
    </div>
  )
}

export default function Trip({
  data,
  city,
  now,
}: {
  data: Forecast
  city: City
  now: number
}) {
  const { t, i18n } = useTranslation()
  const { suggestion, generate, reset } = useTravelAdvice()
  const [open, setOpen] = useState(false)
  const [dates, setDates] = useState({ start: '', end: '' })
  const [submitted, setSubmitted] = useState(false)
  const validation =
    (open || submitted) && travelCoverage(dates.start, dates.end, data, now)
  const result = submitted && validation
  const current =
    result && result.ok && suggestion?.coverage === JSON.stringify(result)
      ? suggestion
      : undefined
  const today = dayKey(now, data.timezone)
  return (
    <section className="glass trip" aria-labelledby="trip-title">
      <h3>
        <button
          type="button"
          id="trip-title"
          aria-expanded={open}
          aria-controls="trip-body"
          onClick={() => setOpen(!open)}
        >
          <Luggage size={22} />
          {t('trip.title')}
          <ChevronDown size={20} />
        </button>
      </h3>
      <div id="trip-body" hidden={!open}>
        <p id="trip-hint">{t('trip.dates', { city: city.name })}</p>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(true)
            if (validation && validation.ok)
              void generate(validation, i18n.language)
            if (validation && !validation.ok) {
              const input = event.currentTarget.elements.namedItem(
                validation.field,
              )
              if (input instanceof HTMLInputElement) input.focus()
            }
          }}
        >
          {(['start', 'end'] as const).map((field) => {
            const invalid = result && !result.ok && result.field === field
            return (
              <label key={field}>
                {t('trip.' + field)}
                <input
                  required
                  type="date"
                  name={field}
                  min={
                    field === 'end' && dates.start > today ? dates.start : today
                  }
                  aria-invalid={!!invalid}
                  aria-describedby={invalid ? 'trip-error' : 'trip-hint'}
                  value={dates[field]}
                  onChange={(event) => {
                    reset()
                    setSubmitted(false)
                    setDates({ ...dates, [field]: event.target.value })
                  }}
                />
              </label>
            )
          })}
          <button type="submit" disabled={current?.status === 'pending'}>
            {t('trip.generate')}
          </button>
        </form>
        {result &&
          (result.ok ? (
            <PackingList
              coverage={result}
              city={city}
              interval={dates}
              suggestion={current}
            />
          ) : (
            <p role="alert" id="trip-error">
              {t('trip.' + result.error)}
            </p>
          ))}
      </div>
    </section>
  )
}
