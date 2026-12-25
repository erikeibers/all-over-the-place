import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Save, Trash2, Luggage } from 'lucide-react'
import { basics } from '../../../shared/travel'
import { deleteTrip, readTrip, saveTrip, type SavedTrip } from '../localData'
import './trip.css'

function period(trip: SavedTrip, language: string) {
  const formatter = new Intl.DateTimeFormat(language, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  return formatter.formatRange(Date.parse(trip.start), Date.parse(trip.end))
}

function sameJourney(a: SavedTrip, b: SavedTrip) {
  return a.cityId === b.cityId && a.start === b.start && a.end === b.end
}

function sameSnapshot(a?: SavedTrip, b?: SavedTrip) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function Checklist({
  trip,
  toggle,
  children,
  onDelete,
}: {
  trip: SavedTrip
  toggle: (checked: string[]) => void
  children?: ReactNode
  onDelete?: () => void
}) {
  const { t, i18n } = useTranslation()
  const [notice, setNotice] = useState('')
  const [saved, setSaved] = useState(readTrip)
  const updating = saved && sameJourney(saved, trip)
  const isBasic = (id: string) => basics.some((basic) => basic === id)

  function store() {
    const previous = readTrip()
    if (!sameSnapshot(previous, saved)) {
      setNotice('changed')
      return
    }
    if (
      previous &&
      !sameJourney(previous, trip) &&
      !window.confirm(
        t('trip.replace', {
          destination: previous.destination,
          dates: period(previous, i18n.language),
        }),
      )
    )
      return
    if (!sameSnapshot(readTrip(), previous)) {
      setNotice('changed')
      return
    }
    if (!saveTrip(trip)) {
      setNotice('saveError')
      return
    }
    setSaved(trip)
    setNotice('stored')
  }

  function remove() {
    if (
      !window.confirm(
        t('trip.confirmRemove', { destination: trip.destination }),
      )
    )
      return
    if (!sameSnapshot(readTrip(), saved)) {
      setNotice('changed')
      return
    }
    if (deleteTrip()) onDelete?.()
    else setNotice('deleteError')
  }

  function group(title: string, ids: string[], prefix: string) {
    if (!ids.length) return null
    return (
      <fieldset>
        <legend>{title}</legend>
        <div className="trip-items">
          {ids.map((id) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={trip.checked.includes(id)}
                onChange={() => {
                  setNotice('')
                  toggle(toggleItem(trip.checked, id))
                }}
              />
              <span>{t(prefix + '.' + id)}</span>
            </label>
          ))}
        </div>
      </fieldset>
    )
  }

  return (
    <>
      <div className="trip-progress">
        {children}
        <span aria-live="polite">
          {t('trip.progress', {
            done: trip.checked.length,
            total: trip.items.length,
          })}
        </span>
      </div>
      {group(t('trip.basics'), trip.items.filter(isBasic), 'trip')}
      {group(
        t(onDelete ? 'trip.savedClothing' : 'trip.clothing'),
        trip.items.filter((id) => !isBasic(id)),
        'pieces',
      )}
      <p className="trip-note">
        {t(onDelete ? 'trip.snapshot' : 'trip.privacy')}
      </p>
      <div className="trip-actions">
        <button type="button" onClick={store}>
          <Save size={17} />
          {t(updating ? 'trip.update' : 'trip.save')}
        </button>
        {onDelete && (
          <button type="button" onClick={remove}>
            <Trash2 size={17} />
            {t('trip.remove')}
          </button>
        )}
      </div>
      <div role="status">
        {notice && (notice !== 'stored' || sameSnapshot(saved, trip)) && (
          <p>{t('trip.' + notice)}</p>
        )}
      </div>
    </>
  )
}

export function SavedPackingList({ onRemove }: { onRemove: () => void }) {
  const { t, i18n } = useTranslation()
  const [trip, setTrip] = useState(readTrip)
  const [removed, setRemoved] = useState(false)
  if (!trip)
    return removed ? (
      <p className="storage-error" role="status">
        {t('trip.removed')}
      </p>
    ) : null
  return (
    <details className="glass trip saved-trip">
      <summary>
        <Luggage size={20} />
        {t('trip.saved')} · {trip.destination}
      </summary>
      <div className="packing">
        <strong>{period(trip, i18n.language)}</strong>
        <Checklist
          trip={trip}
          toggle={(checked) => setTrip({ ...trip, checked })}
          onDelete={() => {
            setTrip(undefined)
            setRemoved(true)
            onRemove()
          }}
        />
      </div>
    </details>
  )
}

function toggleItem(checked: string[], id: string) {
  return checked.includes(id)
    ? checked.filter((item) => item !== id)
    : [...checked, id]
}
