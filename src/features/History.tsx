import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { History as HistoryIcon, Trash2, X, MapPin } from 'lucide-react'

import type { City } from './weather/api'

function cityLabel(place: City) {
  return [place.name, place.admin1, place.country].filter(Boolean).join(', ')
}

export default function History({
  history,
  select,
  update,
  clear,
}: {
  history: City[]
  select: (city: City) => void
  update: (items: City[]) => void
  clear: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const erase = useRef<HTMLButtonElement>(null)
  const { t } = useTranslation()
  const [confirm, setConfirm] = useState(false)
  const [removed, setRemoved] = useState('')
  function closeHistory() {
    dialog.current?.close()
    setConfirm(false)
    setRemoved('')
  }
  useLayoutEffect(() => {
    if (!confirm && dialog.current?.open) erase.current?.focus()
  }, [confirm])
  return (
    <>
      <button
        type="button"
        className="glass history-trigger"
        aria-haspopup="dialog"
        aria-label={t('history')}
        title={t('history')}
        onClick={() => {
          dialog.current?.showModal()
        }}
      >
        <HistoryIcon size={21} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="history-title"
        className="history glass"
        onCancel={(event) => {
          event.preventDefault()
          closeHistory()
        }}
      >
        <h2 id="history-title">{t('history')}</h2>
        <button
          type="button"
          className="close"
          ref={close}
          aria-label={t('dismiss')}
          onClick={closeHistory}
        >
          <X size={19} />
        </button>
        {history.length === 0 ? (
          <p>{t('noHistory')}</p>
        ) : (
          <ul>
            {history.map((place) => (
              <li key={place.id}>
                <button
                  className="recall"
                  onClick={() => {
                    closeHistory()
                    select(place)
                  }}
                >
                  <MapPin size={17} />
                  <span>
                    {place.name}
                    <small>
                      {[place.admin1, place.country].filter(Boolean).join(', ')}
                    </small>
                  </span>
                </button>
                <button
                  aria-label={t('remove') + ' ' + cityLabel(place)}
                  onClick={() => {
                    close.current?.focus()
                    setRemoved(cityLabel(place))
                    update(history.filter((c) => c.id !== place.id))
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <span role="status" className="sr-only">
          {removed && t('removedCity', { city: removed })}
        </span>
        {confirm ? (
          <div>
            <p id="history-confirm">{t('confirm')}</p>
            <button
              autoFocus
              aria-describedby="history-confirm"
              onClick={() => setConfirm(false)}
            >
              {t('cancel')}
            </button>{' '}
            <button
              className="erase"
              onClick={() => {
                closeHistory()
                clear()
              }}
            >
              {t('confirmClear')}
            </button>
          </div>
        ) : (
          <button
            ref={erase}
            className="erase"
            onClick={() => setConfirm(true)}
          >
            {t('erase')}
          </button>
        )}
      </dialog>
    </>
  )
}
