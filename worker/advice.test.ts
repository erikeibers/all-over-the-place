// @vitest-environment node
import { it, expect, vi, afterEach } from 'vitest'
import worker from './index'
import { model } from './model'
import { basics } from '../shared/travel'

const brief = {
  purpose: 'outfit',
  language: 'pt-BR',
  feels: 28,
  wind: 12,
  sky: 'dry',
  rainChance: 0,
  uv: 0,
}
const outfit = {
  items: ['linen', 'shorts', 'sandals'],
  text: 'O linho ajuda a manter o frescor no calor.',
}
const origin = 'https://example.test'
function post(body: unknown = brief, source = origin) {
  return new Request(origin + '/api/advice', {
    method: 'POST',
    headers: { Origin: source, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
function setup(
  run = vi.fn().mockResolvedValue({ response: outfit }),
  success = true,
) {
  const limit = vi.fn().mockResolvedValue({ success })
  return { AI: { run }, OUTFIT_LIMIT: { limit } }
}
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const travel = {
  purpose: 'travel',
  language: 'pt-BR',
  total: 9,
  covered: 6,
  summary: { min: 22, max: 29, rainChance: 0 },
}
const packing = { items: [...basics, 'linen', 'trousers', 'sandals', 'shorts'] }
const uncovered = { purpose: 'travel', language: 'en', total: 2, covered: 0 }

const mild = [
  ...basics,
  'longSleeve',
  'trousers',
  'raincoat',
  'boots',
  'umbrella',
]
const mixed = [
  ...basics,
  'knit',
  'trousers',
  'coat',
  'boots',
  'umbrella',
  'tee',
  'lightPants',
  'raincoat',
]
for (const language of ['pt-BR', 'en']) {
  it.each([
    { min: 16, max: 20, items: mild, status: 200 },
    { min: 12, max: 24, items: mixed, status: 200 },
    { min: 12, max: 24, items: mixed.slice(0, 9), status: 502 },
  ])(
    `mala em ${language} de $min a $max °C retorna $status`,
    async ({ min, max, items, status }) => {
      const env = setup(vi.fn().mockResolvedValue({ response: { items } }))
      const response = await worker.fetch(
        post({
          purpose: 'travel',
          language,
          total: 5,
          covered: 4,
          summary: { min, max, rainChance: 70 },
        }),
        env,
      )
      expect(env.AI.run).toHaveBeenCalledTimes(1)
      expect(response.status).toBe(status)
      expect(await response.json()).toEqual(
        status === 200 ? { items } : { code: 'INVALID_OUTPUT' },
      )
    },
  )
}

it.each(['pt-BR', 'en'])(
  'gera a mala em %s com dados agregados e cota compartilhada',
  async (language) => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => {})
    const env = setup(
      vi.fn().mockResolvedValue({ response: JSON.stringify(packing) }),
    )
    const body = { ...travel, language }
    const response = await worker.fetch(post(body), env)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(packing)
    expect(env.OUTFIT_LIMIT.limit).toHaveBeenCalledWith({ key: 'outfit' })
    const prompt = JSON.parse(env.AI.run.mock.calls[0][1].messages[1].content)
    expect(prompt.trip).toEqual(body)
    expect(prompt.groups.flat()).not.toContain('umbrella')
    expect(JSON.parse(spy.mock.calls[0][0])).toEqual({
      event: 'travel',
      status: 200,
      ms: expect.any(Number),
    })
  },
)
it('aceita apenas os básicos sem cobertura', async () => {
  const env = setup(vi.fn().mockResolvedValue({ response: { items: basics } }))
  const response = await worker.fetch(post(uncovered), env)
  expect(await response.json()).toEqual({ items: basics })
  expect(
    JSON.parse(env.AI.run.mock.calls[0][1].messages[1].content).groups,
  ).toEqual([])
  expect(
    (
      await worker.fetch(
        post(uncovered),
        setup(vi.fn().mockResolvedValue({ response: packing })),
      )
    ).status,
  ).toBe(502)
})
it('recusa entradas de viagem inválidas antes da cota e da IA', async () => {
  const env = setup()
  expect(
    (await worker.fetch(post(travel, 'https://other.test'), env)).status,
  ).toBe(403)
  expect(
    (await worker.fetch(post({ ...travel, text: 'x'.repeat(1025) }), env))
      .status,
  ).toBe(413)
  for (const change of [
    { total: 0 },
    { total: 5 },
    { total: 10.5 },
    { covered: -1 },
    { covered: 8 },
    { covered: 0 },
    { summary: undefined },
    { summary: { ...travel.summary, min: 32 } },
    { summary: { ...travel.summary, rainChance: 101 } },
    { summary: { ...travel.summary, max: 150 } },
    { language: 'es' },
    { city: 'Lisboa' },
    { start: '2026-12-25' },
  ])
    expect(
      (await worker.fetch(post({ ...travel, ...change }), env)).status,
    ).toBe(400)
  expect(env.OUTFIT_LIMIT.limit).not.toHaveBeenCalled()
  expect(env.AI.run).not.toHaveBeenCalled()
})
it('rejeita peças incompatíveis, repetidas, ausentes e texto livre', async () => {
  for (const response of [
    { ...packing, text: 'extra' },
    { items: basics },
    ...['linen', 'umbrella', 'invalid', 'tee'].map((id) => ({
      items: [...packing.items.slice(0, -1), id],
    })),
  ]) {
    const env = setup(vi.fn().mockResolvedValue({ response }))
    expect((await worker.fetch(post(travel), env)).status).toBe(502)
  }
})
it('trata indisponibilidade, cota e timeout da mala sem repetir', async () => {
  expect((await worker.fetch(post(travel), {})).status).toBe(503)
  const limited = setup(vi.fn(), false)
  expect((await worker.fetch(post(travel), limited)).status).toBe(429)
  expect(limited.AI.run).not.toHaveBeenCalled()
  vi.useFakeTimers()
  const env = setup(vi.fn().mockImplementation(() => new Promise(() => {})))
  const response = worker.fetch(post(travel), env)
  await vi.advanceTimersByTimeAsync(15001)
  expect((await response).status).toBe(504)
  expect(env.AI.run).toHaveBeenCalledTimes(1)
})
it('valida a resposta e registra apenas status e latência', async () => {
  const spy = vi.spyOn(console, 'info').mockImplementation(() => {})
  const env = setup()
  const response = await worker.fetch(post(), env)
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual(outfit)
  expect(env.AI.run).toHaveBeenCalledWith(
    model,
    expect.objectContaining({ max_tokens: 160 }),
  )
  expect(JSON.parse(spy.mock.calls[0][0])).toEqual({
    event: 'outfit',
    status: 200,
    ms: expect.any(Number),
  })
})
it('aceita saída estruturada serializada', async () => {
  const env = setup(
    vi.fn().mockResolvedValue({ response: JSON.stringify(outfit) }),
  )
  expect(await (await worker.fetch(post(), env)).json()).toEqual(outfit)
})
it('rejeita origens externas, entradas excessivas e dados pessoais antes da inferência', async () => {
  const env = setup()
  expect(
    (await worker.fetch(post(brief, 'https://other.test'), env)).status,
  ).toBe(403)
  expect((await worker.fetch(post('x'.repeat(1025)), env)).status).toBe(413)
  expect(
    (await worker.fetch(post({ ...brief, city: 'Paris' }), env)).status,
  ).toBe(400)
  expect((await worker.fetch(post({ ...brief, wind: -1 }), env)).status).toBe(
    400,
  )
  expect(
    (await worker.fetch(new Request(origin + '/api/advice'), env)).status,
  ).toBe(405)
  expect(env.AI.run).not.toHaveBeenCalled()
})
it('retorna 503 sem binding e 429 antes da inferência quando o limite é atingido', async () => {
  expect((await worker.fetch(post(), {})).status).toBe(503)
  const env = setup(vi.fn(), false)
  expect((await worker.fetch(post(), env)).status).toBe(429)
  expect(env.AI.run).not.toHaveBeenCalled()
})
it('não repassa mensagens privadas de erro do provedor', async () => {
  const result = await worker.fetch(
    post(),
    setup(vi.fn().mockRejectedValue(new Error('quota reached: internal'))),
  )
  expect(result.status).toBe(429)
  expect(await result.text()).not.toContain('internal')
})
it.each([
  'invalid',
  { ...outfit, items: ['parka'] },
  { ...outfit, text: '<script>injected</script>' },
])('descarta saída inválida %j', async (response) => {
  const result = await worker.fetch(
    post(),
    setup(vi.fn().mockResolvedValue({ response })),
  )
  expect(result.status).toBe(502)
})
it('encerra o tempo de espera sem repetir a inferência', async () => {
  vi.useFakeTimers()
  const env = setup(vi.fn().mockImplementation(() => new Promise(() => {})))
  const response = worker.fetch(post(), env)
  await vi.advanceTimersByTimeAsync(15001)
  expect((await response).status).toBe(504)
  expect(env.AI.run).toHaveBeenCalledTimes(1)
})
