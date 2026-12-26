import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { CloudSun, Send, Trash2, X, MapPin } from 'lucide-react'
import type { Intent, Language } from '../../../shared/intent'
import { search, conditions, type City } from '../weather/api'
import { interpret, isQuestion } from './interpret'
import { answer } from './answer'
import './chat.css'

type Line = { text: string; user?: boolean; lang: string; source?: string }
type Pending = { intent: Intent; choices: City[] }
export type ChatHandle = { open: () => void; ask: (text: string) => void }
export default function Assistant({
  ref,
  city,
  select,
}: {
  ref: Ref<ChatHandle>
  city?: City
  select: (place: City) => void
}) {
  const client = useQueryClient()
  const { t, i18n } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<Element | null>(null)
  const field = useRef<HTMLInputElement>(null)

  const log = useRef<HTMLDivElement>(null)
  const controller = useRef<AbortController | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState<Pending>()
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState<{ place: City; intent: Intent }>()
  const language: Language = i18n.language === 'en' ? 'en' : 'pt-BR'
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    const messages = log.current
    if (!messages) return
    function scroll() {
      if (messages) messages.scrollTop = messages.scrollHeight
    }
    scroll()
    window.addEventListener('resize', scroll)
    return () => window.removeEventListener('resize', scroll)
  }, [lines, pending, busy])
  function clear() {
    controller.current?.abort()
    setBusy(false)
    setLines([])
    setLast(undefined)
    setPending(undefined)
    setDraft('')
    field.current?.focus()
  }
  function append(line: Line) {
    setLines((old) => [...old.slice(-23), line])
  }
  async function ask(text: string, chosen?: City) {
    if (text.length < 2) return
    controller.current?.abort()
    const abort = new AbortController()
    controller.current = abort
    const { signal } = abort
    setBusy(true)
    setDraft('')
    setPending(undefined)
    field.current?.focus()
    append({ text, user: true, lang: language })
    let lang = language
    let source: string | undefined
    function reply(message: string) {
      if (!signal.aborted) append({ text: message, lang, source })
    }
    try {
      let value: Intent
      if (
        pending &&
        (chosen ||
          (!isQuestion(text) && /^[\p{L}\p{M} .’'-]{2,80}$/u.test(text)))
      ) {
        value = { ...pending.intent, city: chosen?.name ?? text }
      } else {
        const result = await interpret(text, language, signal)
        signal.throwIfAborted()
        value = result.value
        source = i18n.getFixedT(value.language)(
          result.ai ? 'chat.ai' : 'chat.local',
        )
      }
      lang = value.language
      const tr = i18n.getFixedT(lang)
      if (value.topic === 'outside') return reply(tr('chat.scope'))
      if (value.topic === 'clarify' || value.day === 'unclear')
        return reply(tr('chat.clarify'))
      const context = city && city.id !== last?.place.id ? undefined : last
      const intent = {
        ...value,
        topic:
          value.topic === 'follow'
            ? (context?.intent.topic ?? 'weather')
            : value.topic,
        day:
          value.day === 'previous' ? (context?.intent.day ?? 'now') : value.day,
      }
      let place = chosen ?? city ?? context?.place
      if (!chosen && intent.city) {
        const matches = await search(intent.city, lang, signal)
        signal.throwIfAborted()
        if (matches.length !== 1) {
          setPending({ intent, choices: matches })
          return reply(tr(matches.length ? 'chat.choose' : 'empty'))
        }
        place = matches[0]
      }
      if (!place) {
        setPending({ intent, choices: [] })
        return reply(tr('chat.city'))
      }
      const target = place
      const data = await client.fetchQuery({
        queryKey: ['current', target.id, target.latitude, target.longitude],
        queryFn: ({ signal }) => conditions(target, signal),
      })
      signal.throwIfAborted()
      const response = answer(data, intent, Date.now())
      setLast({
        place,
        intent: { ...intent, day: response.available ? response.day : 'now' },
      })
      if (city?.id !== place.id && dialog.current?.open) select(place)
      reply(
        [place.name, place.admin1, place.country].filter(Boolean).join(', ') +
          '\n' +
          response.text,
      )
    } catch {
      reply(i18n.getFixedT(lang)('error'))
    } finally {
      if (!signal.aborted) setBusy(false)
    }
  }
  function open() {
    if (!dialog.current?.open) opener.current = document.activeElement
    dialog.current?.showModal()
    field.current?.focus()
  }
  useImperativeHandle(ref, () => ({
    open,
    ask(text) {
      open()
      void ask(text)
    },
  }))
  return (
    <>
      <dialog
        ref={dialog}
        className="assistant glass"
        aria-labelledby="chat-title"
        onClose={(event) => {
          // O foco pode ter avançado antes da entrega do evento close.
          if (event.currentTarget.open) return
          const previous = opener.current
          opener.current = null
          if (
            document.activeElement !== document.body &&
            document.activeElement !== previous
          )
            return
          document
            .querySelector<HTMLButtonElement>('.chat-launch')
            ?.focus({ preventScroll: true })
        }}
      >
        <div className="chat-top">
          <CloudSun aria-hidden="true" />
          <h2 id="chat-title">{t('chat.title')}</h2>
          <button
            onClick={clear}
            aria-label={t('chat.clear')}
            title={t('chat.clear')}
          >
            <Trash2 size={17} />
          </button>
          <button
            onClick={() => dialog.current?.close()}
            aria-label={t('chat.close')}
          >
            <X size={20} />
          </button>
        </div>
        <div
          ref={log}
          className="chat-log"
          role="log"
          aria-label={t('chat.title')}
          tabIndex={0}
        >
          {!lines.length && (
            <>
              <p>{t('chat.hello')}</p>
              {['chat.example', 'chat.example2'].map((k) => (
                <button
                  className="chat-option"
                  key={k}
                  onClick={() => void ask(t(k))}
                >
                  {t(k)}
                </button>
              ))}
            </>
          )}
          {lines.map((line, i) => (
            <div
              className={line.user ? 'chat-user' : 'chat-answer'}
              key={i}
              lang={line.lang}
            >
              {line.text}
              {line.source && <small>{line.source}</small>}
            </div>
          ))}
          {pending?.choices.map((place) => {
            const label = [place.name, place.admin1, place.country]
              .filter(Boolean)
              .join(', ')
            return (
              <button
                key={place.id}
                className="chat-option"
                onClick={() => void ask(label, place)}
              >
                <MapPin size={16} />
                {label}
              </button>
            )
          })}
          {busy && <p>{t('loading')}</p>}
        </div>
        <small>{t('chat.privacy')}</small>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!busy) void ask(draft.trim())
          }}
        >
          <input
            ref={field}
            autoComplete="off"
            aria-label={t('chat.input')}
            placeholder={t('chat.input')}
            maxLength={300}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button
            disabled={busy || draft.trim().length < 2}
            aria-label={t('chat.send')}
          >
            <Send size={18} />
          </button>
        </form>
      </dialog>
    </>
  )
}
