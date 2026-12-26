import { question } from '../shared/intent'
import { interpretPrompt, extractIntent } from './interpret'
import { outfitRequest } from '../shared/outfit'
import { travelRequest } from '../shared/travel'
import { extract, model, prompt } from './model'

type Bindings = { AI?: Pick<Ai, 'run'>; OUTFIT_LIMIT?: RateLimit }
const maxBytes = 1024
const timeoutMs = 15000
const advice = outfitRequest.or(travelRequest)

function reply(status: number, code: string) {
  return Response.json(
    { code },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

async function readBrief(request: Request, interpret: boolean) {
  if (Number(request.headers.get('content-length')) > maxBytes)
    return reply(413, 'TOO_LARGE')
  const stream = request.body?.getReader()
  if (!stream) return reply(400, 'INVALID')
  const bytes = new Uint8Array(maxBytes)
  let size = 0
  try {
    while (true) {
      const { value, done } = await stream.read()
      if (done) break
      if (size + value.length > maxBytes) {
        void stream.cancel()
        return reply(413, 'TOO_LARGE')
      }
      bytes.set(value, size)
      size += value.length
    }
    const parsed = (interpret ? question : advice).safeParse(
      JSON.parse(
        new TextDecoder('utf-8', { fatal: true }).decode(
          bytes.subarray(0, size),
        ),
      ),
    )
    return parsed.success ? parsed.data : reply(400, 'INVALID')
  } catch {
    return reply(400, 'INVALID')
  }
}

function validateRequest(request: Request, interpret: boolean) {
  if (request.method !== 'POST') return reply(405, 'METHOD')
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return reply(403, 'ORIGIN')
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  )
    return reply(415, 'FORMAT')
  return readBrief(request, interpret)
}

type Brief = Exclude<Awaited<ReturnType<typeof readBrief>>, Response>
async function handle(brief: Brief, env: Bindings) {
  if (!env.AI || !env.OUTFIT_LIMIT) return reply(503, 'UNAVAILABLE')
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = Symbol('timeout')
  try {
    const limit = await env.OUTFIT_LIMIT.limit({ key: 'outfit' })
    if (!limit.success) return reply(429, 'LIMIT')
    const output = await Promise.race([
      env.AI.run(
        model,
        'text' in brief ? interpretPrompt(brief) : prompt(brief),
      ),
      new Promise<typeof timeout>((resolve) => {
        timer = setTimeout(() => resolve(timeout), timeoutMs)
      }),
    ])
    if (output === timeout) return reply(504, 'TIMEOUT')
    const result =
      'text' in brief
        ? extractIntent(output, brief.text)
        : extract(output, brief)
    return result
      ? Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
      : reply(502, 'INVALID_OUTPUT')
  } catch (error) {
    if (
      error instanceof Error &&
      (('status' in error && error.status === 429) ||
        /quota|rate limit|neurons|429/i.test(error.message))
    )
      return reply(429, 'LIMIT')
    return reply(503, 'UNAVAILABLE')
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

export default {
  async fetch(request: Request, env: Bindings) {
    const path = new URL(request.url).pathname
    const interpret = path === '/api/interpret'
    if (!interpret && path !== '/api/advice') return reply(404, 'NOT_FOUND')
    const start = Date.now()
    const brief = await validateRequest(request, interpret)
    const response =
      brief instanceof Response ? brief : await handle(brief, env)
    console.info(
      JSON.stringify({
        event: interpret
          ? 'interpret'
          : 'purpose' in brief
            ? brief.purpose
            : 'advice',
        status: response.status,
        ms: Date.now() - start,
      }),
    )
    return response
  },
} satisfies ExportedHandler<Bindings>
