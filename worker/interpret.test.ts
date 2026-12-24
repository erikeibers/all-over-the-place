// @vitest-environment node
import { expect, it, vi } from 'vitest'
import worker from './index'
const input = { text: 'Will it rain in Paris?', language: 'en' }
const result = {
  city: 'Paris',
  topic: 'rain',
  day: 'now',
  casual: false,
  language: 'en',
}
function call(body: unknown, response: unknown, success = true) {
  const run = vi.fn().mockResolvedValue({ response })
  const limit = vi.fn().mockResolvedValue({ success })
  const request = new Request('https://example.org/api/interpret', {
    method: 'POST',
    headers: {
      Origin: 'https://example.org',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  return {
    run,
    res: worker.fetch(request, { AI: { run }, OUTFIT_LIMIT: { limit } }),
  }
}
it('interpreta apenas o turno atual e não registra o conteúdo', async () => {
  const spy = vi.spyOn(console, 'info').mockImplementation(() => {})
  try {
    const { res, run } = call(input, JSON.stringify(result))
    expect(await (await res).json()).toEqual(result)
    expect(run.mock.calls[0][1].messages[1]).toEqual({
      role: 'user',
      content: JSON.stringify(input),
    })
    expect(JSON.stringify(spy.mock.calls)).not.toContain('Paris')
  } finally {
    spy.mockRestore()
  }
})
it('limita tamanho, campos e cota antes da IA', async () => {
  for (const body of [
    { ...input, text: 'x'.repeat(301) },
    { ...input, history: ['secret'] },
    input,
  ]) {
    const { res, run } = call(body, result, false)
    expect((await res).status).toBe(body === input ? 429 : 400)
    expect(run).not.toHaveBeenCalled()
  }
})
it('não confia em cidades, datas ou intenções inválidas', async () => {
  for (const response of [
    { ...result, city: 'Rome' },
    { ...result, day: '2026-02-30' },
    { ...result, topic: 'general' },
    'not json',
  ]) {
    expect((await call(input, response).res).status).toBe(502)
  }
})
