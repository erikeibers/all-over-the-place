import { useEffect, useRef, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  MessageCircle,
  Globe2,
  Sun,
  Moon,
  Monitor,
  Pause,
  Play,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './i18n'
import type { ChatHandle } from './features/chat/Assistant'
import Search from './features/Search'
import {
  defaults,
  erase,
  readSettings,
  save,
  type Preferences,
} from './features/localData'

const themes = { light: Sun, dark: Moon, auto: Monitor }
export default function App() {
  const chat = useRef<ChatHandle>(null)
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: 60000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  )
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState(readSettings)
  const [storageError, setStorageError] = useState(false)
  const { theme, paused } = settings
  function change(next: Preferences) {
    setSettings(next)
    if (!save('settings', next)) setStorageError(true)
  }
  useEffect(() => {
    void i18n.changeLanguage(settings.language)
  }, [i18n, settings.language])
  const english = i18n.language === 'en'
  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])
  return (
    <QueryClientProvider client={client}>
      <div className="page" data-theme={theme} data-paused={paused}>
        <header>
          <svg
            width="58"
            height="46"
            viewBox="0 0 58 46"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          >
            <path
              d="M33 20a9 9 0 1 1 13 7M36 3v3M49 8l-2 2M55 20h-3M24 8l2 2"
              stroke="var(--sun)"
            />
            <path d="M12 39a8 8 0 0 1-1-16 13 13 0 0 1 25 1 8 8 0 1 1 2 15Z" />
          </svg>
          <div className="flex items-center gap-3">
            <button
              className="glass lang"
              aria-label={(english ? 'EN' : 'PT') + ' · ' + t('language')}
              title={t('language')}
              onClick={() =>
                change({ ...settings, language: english ? 'pt-BR' : 'en' })
              }
            >
              <Globe2 size={18} />
              {english ? 'EN' : 'PT'}
            </button>
            <div className="glass modes" role="group" aria-label={t('theme')}>
              {Object.entries(themes).map(([key, Icon]) => (
                <button
                  key={key}
                  title={t(key)}
                  aria-label={t(key)}
                  aria-pressed={theme === key}
                  onClick={() =>
                    change({ ...settings, theme: key as Preferences['theme'] })
                  }
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </div>
          <button
            className="chat-launch"
            title={t('chat.open')}
            aria-label={t('chat.open')}
            aria-haspopup="dialog"
            onClick={() => chat.current?.open()}
          >
            <MessageCircle size={23} />
          </button>
        </header>
        <main>
          <section>
            <h1>All Over the Place</h1>
            <p className="subtitle">{t('subtitle')}</p>
            <Search
              chat={chat}
              paused={paused}
              onStorageError={() => setStorageError(true)}
              clear={() => {
                setStorageError(!erase())
                setSettings(defaults)
                client.clear()
              }}
            />
            {storageError && (
              <p className="storage-error" role="status">
                {t('storageError')}
              </p>
            )}
          </section>
        </main>
        <footer>
          <span>
            {t('data')} <a href="https://open-meteo.com/">Open-Meteo</a> ·{' '}
            <a href="https://www.geonames.org/">GeoNames</a>
          </span>
          <button
            className="glass motion"
            title={t(paused ? 'play' : 'pause')}
            aria-label={t(paused ? 'play' : 'pause')}
            onClick={() => change({ ...settings, paused: !paused })}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </footer>
      </div>
    </QueryClientProvider>
  )
}
