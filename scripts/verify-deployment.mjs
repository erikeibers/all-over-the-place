import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'

const site = 'https://all-over-the-place.erikeibers.workers.dev'
const html = await readFile('dist/client/index.html', 'utf8')
const script = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
assert.ok(script, 'Bundle ausente no build local')

async function get(path) {
  return fetch(site + path, {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
}
async function verify() {
  const page = await get('/')
  assert.equal(page.status, 200)
  assert.ok(
    (await page.text()).includes(script),
    'Versão do cliente ainda não está ativa',
  )
  const asset = await get(script)
  assert.equal(asset.status, 200)
  assert.match(asset.headers.get('content-type') ?? '', /javascript/)
  await asset.body?.cancel()
  for (const path of ['/api/interpret', '/api/advice']) {
    const api = await get(path)
    assert.equal(api.status, 405)
    assert.equal((await api.json()).code, 'METHOD')
  }
}
for (let attempt = 1; attempt <= 6; attempt++) {
  try {
    await verify()
    console.log('Página, JavaScript e rotas verificados.')
    break
  } catch (error) {
    if (attempt === 6) throw error
    await wait(5000)
  }
}
