// @vitest-environment node
import { it, expect, vi, afterEach } from 'vitest'
import worker from './index'
import { model } from './model'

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
