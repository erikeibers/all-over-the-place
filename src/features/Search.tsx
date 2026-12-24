import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowRight, MapPin, Search as Lens, X } from 'lucide-react'
import { search, type City } from './weather/api'
import Result from './weather/Result'
import Landscape from '../Landscape'
import { Retry } from './Retry'
import History from './History'
import { readHistory, remember, save } from './localData'

export default function Search({
  paused,
  clear,
  onStorageError,
}: {
  paused: boolean
  clear: () => void
  onStorageError: () => void
}) {
  const [history, setHistory] = useState(readHistory)
  function update(items: City[]) {
    setHistory(items)
    if (!save('history', items)) onStorageError()
  }
  const { t, i18n } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(-1)
  const [city, setCity] = useState<City>()
  const name = value.trim()
  const lang = i18n.language
  useEffect(() => {
    const timer = setTimeout(() => setTerm(name), 300)
    return () => clearTimeout(timer)
  }, [name])
  const ready = name.length >= 2 && term === name
  const places = useQuery({
    queryKey: ['cities', term, lang],
    queryFn: ({ signal }) => search(term, lang, signal),
    enabled: open && ready,
  })
  const options = ready ? (places.data ?? []) : []
  const active = open && options[index] ? index : -1
  function edit(text: string) {
    setValue(text)
    setOpen(!!text.trim())
    setIndex(-1)
    setCity(undefined)
  }
  function select(place: City) {
    input.current?.focus()
    update(remember(history, place))
    setCity(place)
    setOpen(false)
    setValue('')
    setIndex(-1)
  }
  function dismiss() {
    setOpen(false)
    setIndex(-1)
  }
  return (
    <div className="search">
      {(open || !city) && <Landscape paused={paused} />}
      <div className="search-row">
        <div
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) dismiss()
          }}
        >
          <form
            className="glass bar"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (active >= 0) select(options[active])
              else if (options.length === 1 && open) select(options[0])
              else {
                input.current?.focus()
                setTerm(name)
                setOpen(true)
              }
            }}
          >
            <Lens size={24} />
            <input
              ref={input}
              type="text"
              role="combobox"
              autoComplete="off"
              maxLength={100}
              aria-label={t('city')}
              placeholder={t('placeholder')}
              aria-expanded={open}
              aria-autocomplete="list"
              aria-controls={open ? 'cities' : undefined}
              aria-activedescendant={active >= 0 ? 'city-' + active : undefined}
              value={value}
              onChange={(e) => edit(e.target.value)}
              onFocus={() => {
                if (name) setOpen(true)
              }}
              onClick={() => {
                if (name) setOpen(true)
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return
                if (e.key === 'Escape') dismiss()
                if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && name) {
                  e.preventDefault()
                  setOpen(true)
                  if (!options.length) return
                  const next =
                    e.key === 'ArrowDown'
                      ? (active + 1) % options.length
                      : active <= 0
                        ? options.length - 1
                        : active - 1
                  setIndex(next)
                  requestAnimationFrame(() =>
                    document
                      .getElementById('city-' + next)
                      ?.scrollIntoView({ block: 'nearest' }),
                  )
                }
              }}
            />
            {value && (
              <button
                type="button"
                aria-label={t('clearInput')}
                onClick={() => {
                  edit('')
                  input.current?.focus()
                }}
              >
                <X size={18} />
              </button>
            )}
            <button className="go" aria-label={t('go')}>
              <ArrowRight size={24} />
            </button>
          </form>
          {open && (
            <div className="glass panel">
              <div role="status" className="notice">
                {name.length < 2
                  ? t('short')
                  : !ready || places.isFetching
                    ? t('loading')
                    : places.isError
                      ? ''
                      : !options.length
                        ? t('empty')
                        : ''}
              </div>
              {ready && places.isError && !places.isFetching && (
                <Retry
                  retry={() => {
                    input.current?.focus()
                    void places.refetch()
                  }}
                />
              )}
              <ul role="listbox" id="cities" aria-label={t('matches')}>
                {options.map((place, i) => (
                  <li
                    role="option"
                    id={'city-' + i}
                    key={place.id}
                    aria-selected={active === i}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => select(place)}
                  >
                    <MapPin size={18} />
                    <div>
                      <b>{place.name}</b>
                      <small>
                        {[place.admin1, place.country ?? place.country_code]
                          .filter(Boolean)
                          .join(', ')}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <History
          history={history}
          select={select}
          update={update}
          clear={() => {
            setHistory([])
            edit('')
            setTerm('')
            clear()
          }}
        />
      </div>
      {!open && city && (
        <Result
          paused={paused}
          key={city.id}
          city={city}
          close={() => {
            edit('')
            input.current?.focus()
          }}
        />
      )}
      {!open && !city && (
        <div className="examples" role="group" aria-label={t('suggestions')}>
          {[
            'São Paulo',
            lang === 'en' ? 'London' : 'Londres',
            lang === 'en' ? 'Tokyo' : 'Tóquio',
          ].map((label) => (
            <button
              key={label}
              onClick={() => {
                edit(label)
                setTerm(label)
                input.current?.focus()
              }}
            >
              <MapPin size={15} />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
