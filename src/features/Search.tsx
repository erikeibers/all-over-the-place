import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import Comparison, { type Pair, type Slot } from './comparison/Comparison'
import { Columns2, ArrowRight, MapPin, Search as Lens, X } from 'lucide-react'
import Assistant, { type ChatHandle } from './chat/Assistant'
import { isQuestion } from './chat/interpret'
import { search, type City } from './weather/api'
import Result from './weather/Result'
import Landscape from '../Landscape'
import { Retry } from './Retry'
import History from './History'
import { SavedPackingList } from './travel/Checklist'
import { readHistory, remember, save } from './localData'

export default function Search({
  chat,
  paused,
  clear,
  onStorageError,
}: {
  chat: RefObject<ChatHandle | null>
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

  const [comparing, setComparing] = useState(
    () => location.hash === '#/compare',
  )
  const [pair, setPair] = useState<Pair>([])
  const comparisonHeading = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    comparisonHeading.current?.scrollIntoView({ block: 'nearest' })
  }, [comparing, pair])
  const [slot, setSlot] = useState<Slot>(0)
  const [duplicate, setDuplicate] = useState(false)
  const [session, setSession] = useState(0)
  const routes = useRef(new Map<number, City>())
  useEffect(() => {
    function navigate() {
      const id = Number(location.hash.match(/^#\/forecast\/(\d+)$/)?.[1])
      const target = routes.current.get(id)
      if (!target && location.hash.startsWith('#/forecast/'))
        window.history.replaceState(null, '', '#/')
      setComparing(location.hash === '#/compare')
      setDuplicate(false)
      if (location.hash !== '#/compare') setCity(target)
      setValue('')
      setOpen(false)
      setIndex(-1)
    }
    if (location.hash.startsWith('#/forecast/'))
      window.history.replaceState(null, '', '#/')
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const name = value.trim()
  const question = isQuestion(name)
  const lang = i18n.language
  useEffect(() => {
    const timer = setTimeout(() => setTerm(question ? '' : name), 300)
    return () => clearTimeout(timer)
  }, [name, question])
  const ready = !question && name.length >= 2 && term === name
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
    setDuplicate(false)
    if (!comparing && !text.trim()) {
      if (location.hash.startsWith('#/forecast/'))
        window.history.pushState(null, '', '#/')
      setCity(undefined)
    }
  }
  function changeSlot(index: Slot) {
    setSlot(index)
    setDuplicate(false)
    setValue('')
    input.current?.focus()
    dismiss()
  }
  function compare() {
    const initial = city && pair[0]?.id !== city.id ? [city] : pair
    setPair(initial)
    changeSlot(initial.length ? 1 : 0)
    setComparing(true)
    window.history.pushState(null, '', '#/compare')
  }
  function leave() {
    setComparing(false)
    changeSlot(pair.length ? 1 : 0)
    window.history.pushState(null, '', city ? '#/forecast/' + city.id : '#/')
  }
  function select(place: City) {
    if (!comparing) return forecast(place)
    if (pair[1 - slot]?.id === place.id) {
      setValue('')
      input.current?.focus()
      dismiss()
      setDuplicate(true)
      return
    }
    const next = [...pair]
    next[slot] = place
    setPair(next)
    routes.current.set(place.id, place)
    update(remember(history, place))
    changeSlot(next.length === 1 ? 1 : slot)
  }
  function forecast(place: City) {
    setComparing(false)
    input.current?.focus()
    update(remember(history, place))
    routes.current.set(place.id, place)
    const hash = '#/forecast/' + place.id
    if (location.hash !== hash) window.history.pushState(null, '', hash)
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
      <Assistant
        key={session}
        ref={chat}
        city={comparing ? (pair[slot] ?? pair[0]) : city}
        select={forecast}
      />
      {(comparing || open || !city) && <Landscape paused={paused} />}
      {comparing && (
        <div ref={comparisonHeading} className="compare-head">
          <h1>{t('compare.title')}</h1>
          <button
            className="glass"
            aria-label={t('compare.close')}
            onClick={leave}
          >
            <X size={20} />
          </button>
        </div>
      )}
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
              if (question && name.length >= 2) {
                setValue('')
                dismiss()
                chat.current?.ask(name)
              } else if (active >= 0) select(options[active])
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
              maxLength={300}
              aria-label={
                comparing
                  ? t(slot === 0 ? 'compare.first' : 'compare.second')
                  : t('city')
              }
              placeholder={
                comparing
                  ? t(slot === 0 ? 'compare.first' : 'compare.second')
                  : t('placeholder')
              }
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
                  : question
                    ? t('chat.hint')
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
            routes.current.clear()
            setPair([])
            setSlot(0)
            setCity(undefined)
            setSession((x) => x + 1)
            setHistory([])
            edit('')
            setTerm('')
            clear()
          }}
        />
      </div>
      {comparing && (
        <>
          {duplicate && (
            <p className="storage-error" role="alert">
              {t('compare.duplicate')}
            </p>
          )}
          <Comparison
            pair={pair}
            slot={slot}
            change={changeSlot}
            details={forecast}
          />
        </>
      )}
      {!comparing && !open && (
        <button className="compare-action" onClick={compare}>
          <Columns2 size={18} />
          {t('compare.title')}
        </button>
      )}
      {!comparing && !open && city && (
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
      {!comparing && !open && !city && (
        <SavedPackingList
          key={'trip-' + session}
          onRemove={() => input.current?.focus()}
        />
      )}
      {!comparing && !open && !city && (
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
