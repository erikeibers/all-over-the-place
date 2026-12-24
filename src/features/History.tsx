import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { History as HistoryIcon, Trash2, X, MapPin } from 'lucide-react'

import type { City } from './weather/api'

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
  const { t } = useTranslation()
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <button
        type="button"
        className="glass history-trigger"
        aria-label={t('history')}
        title={t('history')}
        onClick={() => {
          setConfirm(false)
          dialog.current?.showModal()
        }}
      >
        <HistoryIcon size={21} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="history-title"
        className="history glass"
      >
        <h2 id="history-title">{t('history')}</h2>
        <button
          type="button"
          className="close"
          aria-label={t('dismiss')}
          onClick={() => dialog.current?.close()}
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
                    dialog.current?.close()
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
                  aria-label={
                    t('remove') +
                    ' ' +
                    [place.name, place.admin1, place.country]
                      .filter(Boolean)
                      .join(', ')
                  }
                  onClick={() =>
                    update(history.filter((c) => c.id !== place.id))
                  }
                >
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {confirm ? (
          <div>
            <p>{t('confirm')}</p>
            <button onClick={() => setConfirm(false)}>
              {t('cancel')}
            </button>{' '}
            <button
              className="erase"
              onClick={() => {
                dialog.current?.close()
                clear()
              }}
            >
              {t('confirmClear')}
            </button>
          </div>
        ) : (
          <button className="erase" onClick={() => setConfirm(true)}>
            {t('erase')}
          </button>
        )}
      </dialog>
    </>
  )
}
