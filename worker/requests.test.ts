// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { basics } from '../shared/travel'
import worker from './index'

const origin = 'https://example.test'
const cases = [
  {
    event: 'interpret',
    input: { text: 'Will it rain in Paris?', language: 'en' },
    output: {
      city: 'Paris',
      topic: 'rain',
      day: 'now',
      casual: false,
      language: 'en',
    },
  },
  {
    event: 'outfit',
    input: {
      purpose: 'outfit',
      language: 'pt-BR',
      feels: 28,
      wind: 12,
      sky: 'dry',
      rainChance: 0,
      uv: 0,
    },
    output: {
      items: ['linen', 'shorts', 'sandals'],
      text: 'O linho ajuda a manter o frescor no calor.',
    },
  },
  {
    event: 'travel',
    input: { purpose: 'travel', language: 'en', total: 2, covered: 0 },
    output: { items: basics },
  },
]

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it.each(cases)(
  '$event valida antes da cota e registra só evento, status e duração',
  async ({ event, input, output }) => {
    vi.useFakeTimers()
    const log = vi.spyOn(console, 'info').mockImplementation(() => {})
    const run = vi.fn().mockImplementation(async () => {
      vi.advanceTimersByTime(17)
      return { response: output }
    })
    const limit = vi.fn().mockResolvedValue({ success: true })
    const route = event === 'interpret' ? 'interpret' : 'advice'
    const body = JSON.stringify(input)
    async function send(
      data: string,
      status: number,
      headers: Record<string, string> = {},
    ) {
      const req = new Request(origin + '/api/' + route, {
        method: 'POST',
        headers: {
          Origin: origin,
          'Content-Type': 'application/json',
          ...headers,
        },
        body: data,
      })
      const res = await worker.fetch(req, {
        AI: { run },
        OUTFIT_LIMIT: { limit },
      })
      expect(res.status).toBe(status)
      expect(res.headers.get('Cache-Control')).toBe('no-store')
      expect(log).toHaveBeenCalledTimes(1)
      const [entry] = log.mock.calls
      expect(entry).toHaveLength(1)
      expect(JSON.parse(entry[0])).toEqual({
        event: status === 200 ? event : route,
        status,
        ms: status === 200 ? 17 : 0,
      })
      log.mockClear()
    }
    await send(body, 403, { Origin: 'https://other.test' })
    await send(body, 415, { 'Content-Type': 'text/plain' })
    await send(body, 413, { 'Content-Length': '1025' })
    await send(' '.repeat(1024) + body, 413)
    await send('{', 400)
    await send(JSON.stringify({ ...input, history: ['Paris'] }), 400)
    expect(limit).not.toHaveBeenCalled()
    expect(run).not.toHaveBeenCalled()
    await send(body, 200)
    expect(limit).toHaveBeenCalledExactlyOnceWith({ key: 'outfit' })
    expect(run).toHaveBeenCalledTimes(1)
  },
)

it('recusa UTF-8 inválido sem substituir bytes da pergunta e enviá-la à IA', async () => {
  const data = new TextEncoder().encode(JSON.stringify(cases[0].input))
  data[data.indexOf('W'.charCodeAt(0))] = 0xff
  const req = new Request(origin + '/api/interpret', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: data,
  })
  const run = vi.fn()
  const limit = vi.fn().mockResolvedValue({ success: true })
  const res = await worker.fetch(req, { AI: { run }, OUTFIT_LIMIT: { limit } })
  expect(res.status).toBe(400)
  expect(limit).not.toHaveBeenCalled()
  expect(run).not.toHaveBeenCalled()
})
