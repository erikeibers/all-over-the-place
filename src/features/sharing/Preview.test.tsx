import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import i18n from '../../i18n'
import OutfitCard from '../outfit/OutfitCard'
import { formatPreview } from './formatPreview'

const updatedAt = Date.parse('2026-12-25T02:45Z')
const context = {
  place: 'Santos, SP, Brasil',
  cityId: 123456,
  todayIndex: 0,
  updatedAt,
  stale: false,
}
const data = {
  timezone: 'America/Sao_Paulo',
  current: {
    temperature_2m: 0,
    apparent_temperature: 23,
    weather_code: 0,
    is_day: 0 as const,
  },
  daily: {
    time: [Date.parse('2026-12-24T03:00Z') / 1000],
    temperature_2m_min: [0],
    temperature_2m_max: [null],
    precipitation_probability_max: [0],
  },
}

afterEach(() => {
  cleanup()
  void i18n.changeLanguage('pt-BR')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('mantém zeros, omite máxima ausente e usa o último sucesso no fuso da cidade', () => {
  const text = formatPreview(
    data,
    { ...context, stale: true },
    ['Camiseta'],
    'Sugestão local',
    'pt-BR',
    i18n.t,
  )
  expect(text.split('\n')).toEqual([
    context.place,
    expect.stringMatching(/^Dados desatualizados.*24.*dez.*2026.*23:45/),
    'Céu limpo · 0°C',
    'Hoje · Mínima 0°C · Chance de precipitação 0%',
    '',
    'O que vestir agora · Sugestão local',
    'Camiseta',
    '',
    'Open-Meteo',
  ])
})

it('preserva a seleção até reabrir e descarta a prévia ao trocar idioma ou cidade', async () => {
  let resolve!: (response: Response) => void
  const pending = new Promise<Response>((done) => {
    resolve = done
  })
  const fetch = vi.fn(() => pending)
  vi.stubGlobal('fetch', fetch)
  const client = new QueryClient()
  const card = (preview = context) => (
    <QueryClientProvider client={client}>
      <OutfitCard data={data} now={updatedAt} preview={preview} />
    </QueryClientProvider>
  )
  const { rerender } = render(card())
  const open = () => {
    const dialog = document.querySelector('dialog')!
    dialog.showModal = () => {
      dialog.open = true
    }
    fireEvent.click(
      screen.getByRole('button', { name: /Revisar previsão|Review forecast/ }),
    )
    return screen.getByRole('dialog').querySelector('p')!
  }
  const preview = open()
  const original = preview.textContent
  expect(original).toContain('Sugestão local\nCamiseta, Calça leve, Tênis')
  resolve(
    Response.json({
      items: ['linen', 'trousers', 'sneakers'],
      text: 'Justificativa exclusiva do cartão.',
    }),
  )
  await screen.findByText('Justificativa exclusiva do cartão.')
  expect(preview.textContent).toBe(original)
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  fireEvent.click(screen.getByRole('button', { name: 'Copiar' }))
  await screen.findByText('Texto copiado.')
  expect(writeText).toHaveBeenCalledExactlyOnceWith(original)
  fireEvent(document.querySelector('dialog')!, new Event('cancel'))
  expect(screen.queryByText('Texto copiado.')).toBeNull()
  expect(open().textContent).toContain(
    'Sugestão da IA · Built with Llama\nCamisa de linho, Calça, Tênis',
  )
  expect(preview.textContent).not.toContain('Justificativa')
  expect(fetch).toHaveBeenCalledTimes(1)
  await act(async () => {
    await i18n.changeLanguage('en')
  })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(open()).toHaveTextContent('Clear sky')
  rerender(card({ ...context, cityId: 2, place: 'Denver' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(open().textContent).toMatch(/^Denver\n/)
})
