import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function setup(page: Page, firstCity = 'São Paulo') {
  await page.clock.setFixedTime(new Date('2026-12-25T02:45:00Z'))
  await page.route('https://geocoding-api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        results: [
          {
            id: 1,
            name: firstCity,
            country: 'Brasil',
            latitude: -23,
            longitude: -46,
          },
          {
            id: 2,
            name: 'Santos',
            country: 'Brasil',
            latitude: -24,
            longitude: -46,
          },
        ],
      },
    }),
  )
  await page.route('https://air-quality-api.open-meteo.com/**', (route) =>
    route.fulfill({ status: 503 }),
  )
  await page.route('https://api.open-meteo.com/**', (route) => {
    const temp =
      new URL(route.request().url()).searchParams.get('latitude') === '-23'
        ? 0
        : 22
    const first = Date.parse('2026-12-24T03:00Z') / 1000
    const days = Array.from({ length: 7 }, (_, i) => first + i * 86400)
    return route.fulfill({
      json: {
        timezone: 'America/Sao_Paulo',
        current: {
          temperature_2m: temp,
          apparent_temperature: temp,
          weather_code: 0,
          is_day: 0,
          uv_index: 0,
          relative_humidity_2m: 80,
          wind_speed_10m: 0,
          pressure_msl: null,
        },
        hourly: {
          time: Array.from({ length: 48 }, (_, i) => first + i * 3600),
          temperature_2m: Array(48).fill(temp),
          weather_code: Array(48).fill(2),
          precipitation_probability: Array(48).fill(0),
        },
        daily: {
          time: days,
          temperature_2m_min: days.map(() => temp),
          temperature_2m_max: days.map(() => temp + 5),
          weather_code: days.map(() => 0),
          precipitation_probability_max: days.map(() => 0),
          sunrise: days.map((d) => d + 6 * 3600),
          sunset: days.map((d) => d + 18 * 3600),
        },
      },
    })
  })
  await page.goto('/')
}
async function choose(page: Page, name: string) {
  await page.getByRole('combobox').fill('Sa')
  await page.getByRole('option', { name }).click()
  await expect(page.locator('.hours li')).toHaveCount(24)
}
test('compartilhamento confirma só o texto revisto e não repete nem copia ao cancelar', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'aotp:history',
      JSON.stringify([
        { id: 87555, name: 'Porto', latitude: 41, longitude: -8 },
      ]),
    )
    localStorage.setItem(
      'aotp:travel',
      JSON.stringify({
        version: 1,
        cityId: 77777,
        destination: 'Lisboa',
        start: '2026-12-25',
        end: '2026-12-26',
        items: ['documents', 'charger', 'toiletries', 'underwear'],
        checked: [],
      }),
    )
  })
  await setup(page)
  await page.route('**/api/advice', (route) => route.fulfill({ status: 503 }))
  await page.route('**/api/interpret', (route) =>
    route.fulfill({ status: 503 }),
  )
  const bar = page.getByRole('combobox')
  await bar.fill('Vai chover amanhã?')
  await bar.press('Enter')
  await expect(page.locator('.chat-answer').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Abrir assistente' }),
  ).toBeFocused()
  await choose(page, 'São Paulo')
  const calls = await page.evaluateHandle(() => {
    const sent: ShareData[] = []
    const copied: string[] = []
    let finish = () => {}
    Object.defineProperties(navigator, {
      canShare: { value: ({ text }: ShareData) => Boolean(text) },
      share: {
        value: (data: ShareData) => {
          sent.push(data)
          if (sent.length === 2)
            return Promise.reject(new DOMException('', 'AbortError'))
          if (sent.length === 3) return Promise.reject(new Error())
          return new Promise<void>((resolve) => {
            finish = resolve
          })
        },
      },
      clipboard: {
        value: {
          writeText: (text: string) => {
            copied.push(text)
            return new Promise<void>((resolve) => {
              finish = resolve
            })
          },
        },
      },
    })
    return { sent, copied, finish: () => finish() }
  })
  let requests = 0
  page.on('request', (request) => {
    if (request.resourceType() === 'fetch') requests++
  })
  await page.getByRole('button', { name: 'Revisar previsão e roupa' }).click()
  const dialog = page.getByRole('dialog')
  const text = await dialog.locator('p').textContent()
  expect(text).not.toMatch(
    /Porto|Lisboa|Vai chover|87555|77777|-23|-46|https?:|Avisos/,
  )
  const share = dialog.getByRole('button', { name: 'Compartilhar' })
  const copy = dialog.getByRole('button', { name: 'Copiar' })
  const status = dialog.getByRole('status')
  await share.dblclick()
  await expect(status).toContainText('Aguardando')
  await expect(copy).toBeDisabled()
  expect(await calls.evaluate((c) => c.sent)).toEqual([{ text }])
  await calls.evaluate((c) => c.finish())
  await expect(status).toContainText('Texto repassado')
  await share.press('Enter')
  await expect(status).toContainText('cancelado')
  await share.press('Enter')
  await expect(status).toContainText('Não foi possível compartilhar')
  expect(await calls.evaluate((c) => c.sent)).toHaveLength(3)
  expect(await calls.evaluate((c) => c.copied)).toEqual([])
  await copy.dblclick()
  await expect(status).toHaveText('Copiando…')
  await calls.evaluate((c) => c.finish())
  await expect(status).toHaveText('Texto copiado.')
  expect(await calls.evaluate((c) => c.copied)).toEqual([text])
  expect(requests).toBe(0)
})

test('compartilhamento indisponível e cópia bloqueada permitem seleção pelo teclado', async ({
  page,
}) => {
  await setup(page)
  await page.route('**/api/advice', (route) => route.fulfill({ status: 503 }))
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await choose(page, 'Santos')
  await page.evaluate(() => {
    Object.defineProperties(navigator, {
      share: { value: () => Promise.resolve() },
      canShare: { value: () => false },
      clipboard: { value: { writeText: () => Promise.reject(new Error()) } },
    })
  })
  await page.setViewportSize({ width: 320, height: 640 })
  const trigger = page.getByRole('button', {
    name: 'Review forecast and outfit',
  })
  await trigger.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(
    dialog.getByRole('button', { name: 'Share', exact: true }),
  ).toHaveCount(0)
  const text = await dialog.locator('p').innerText()
  const copy = dialog.getByRole('button', { name: 'Copy' })
  await copy.press('Enter')
  await expect(dialog.getByRole('status')).toContainText('Select the text')
  const field = dialog.getByRole('textbox')
  await expect(field).toBeFocused()
  await expect(field).toHaveValue(text)
  await field.press('ControlOrMeta+a')
  expect(
    await field.evaluate((el: HTMLTextAreaElement) =>
      el.value.slice(el.selectionStart, el.selectionEnd),
    ),
  ).toBe(text)
  expect(
    (await new AxeBuilder({ page }).include('.share-preview').analyze())
      .violations,
  ).toEqual([])
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await expect(dialog.getByRole('status')).toBeEmpty()
})

test('prévia mostra só o dia local e devolve o foco sem consultar serviços', async ({
  page,
}) => {
  await setup(page)
  await page.route('**/api/advice', (route) => route.fulfill({ status: 503 }))
  await choose(page, 'São Paulo')
  const trigger = page.getByRole('button', { name: 'Revisar previsão e roupa' })
  const dialog = page.getByRole('dialog', {
    name: 'Prévia de compartilhamento',
  })
  await trigger.focus()
  const requests: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'fetch') requests.push(request.method())
  })
  await trigger.press('Enter')
  await expect(dialog).toContainText('São Paulo, Brasil')
  await page.setViewportSize({ width: 320, height: 450 })
  await page.keyboard.press('Tab')
  await expect(dialog.locator('.preview-actions button').first()).toBeFocused()
  const focusGap = () =>
    dialog.evaluate((el) => {
      const bounds = el.getBoundingClientRect()
      const focused = document.activeElement!.getBoundingClientRect()
      return Math.min(focused.top - bounds.top, bounds.bottom - focused.bottom)
    })
  await expect.poll(focusGap).toBeGreaterThanOrEqual(7)
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.locator('.preview-heading button')).toBeFocused()
  await expect.poll(focusGap).toBeGreaterThanOrEqual(7)
  await expect(dialog).toContainText(
    'Hoje · Mínima 0°C · Máxima 5°C · Chance de precipitação 0%',
  )
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true)
  }
  expect(
    (await new AxeBuilder({ page }).include('.share-preview').analyze())
      .violations,
  ).toEqual([])
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(requests).toEqual([])
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        timezone: 'America/Sao_Paulo',
        current: {
          temperature_2m: 23,
          apparent_temperature: 23,
          weather_code: 0,
          is_day: 0,
        },
        daily: {
          time: [Date.parse('2026-12-25T03:00Z') / 1000],
          temperature_2m_max: [37],
        },
      },
    }),
  )
  await page.getByRole('combobox').fill('Sa')
  await page.getByRole('option', { name: 'Santos' }).click()
  await expect(page.locator('.result h2')).toHaveText('Santos')
  await page.getByRole('button', { name: 'Review forecast and outfit' }).click()
  const english = page.getByRole('dialog', { name: 'Sharing preview' })
  await expect(english).toContainText('Clear sky · 23°C')
  await expect(english).not.toContainText(/Today|37°C/)
  await english.getByRole('button', { name: 'Close preview' }).click()
  await expect(english).toBeHidden()
})
test('mala mostra lacunas no destino e mantém marcações ao trocar de idioma', async ({
  page,
}) => {
  await setup(page)
  let calls = 0
  await page.route('https://api.open-meteo.com/**', (route) => {
    calls++
    const first = Date.parse('2026-12-24T03:00Z') / 1000
    return route.fulfill({
      json: {
        timezone: 'America/Sao_Paulo',
        current: {
          temperature_2m: 18,
          apparent_temperature: 18,
          weather_code: 0,
          is_day: 0,
        },
        daily: {
          time: Array.from({ length: 8 }, (_, i) => first + i * 86400),
          temperature_2m_min: [0, null, 2, 3, 4, 5, 6, -20],
          temperature_2m_max: [1, 90, 3, 4, 5, 6, 7, 80],
          precipitation_probability_max: [0, 95, 30],
        },
      },
    })
  })
  await page.getByRole('combobox').fill('Sa')
  await page.getByRole('option', { name: 'São Paulo' }).click()
  const trip = page.locator('.trip')
  await trip.getByRole('button', { name: 'Preparar a mala' }).click()
  await trip.getByLabel('Ida', { exact: true }).fill('2026-12-24')
  await trip.getByLabel('Volta', { exact: true }).fill('2027-01-01')
  await trip.getByRole('button', { name: 'Montar lista' }).click()
  await expect(trip).toContainText('6 de 9')
  await expect(trip).toContainText('0 °C – 7 °C')
  await expect(trip).toContainText('30%')
  await expect(trip).toContainText(
    /Sem previsão para 25.*2026.*31.*2026.*1.*2027/,
  )
  await trip.getByLabel('Documentos').press('Space')
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(trip.getByLabel('Travel documents')).toBeChecked()
  await expect(trip).toContainText('6 of 9')
  await expect(trip).toContainText('Local suggestion')
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  expect(
    (await new AxeBuilder({ page }).include('.trip').analyze()).violations,
  ).toEqual([])
  expect(calls).toBe(1)
  await page.getByRole('combobox').fill('Sa')
  await page.getByRole('option', { name: 'Santos' }).click()
  await expect(
    trip.getByRole('button', { name: 'Pack for a trip' }),
  ).toHaveAttribute('aria-expanded', 'false')
  await expect(trip.locator('.packing')).toHaveCount(0)
})

test('mala descarta a geração anterior ao trocar de cidade e valida a seleção da IA', async ({
  page,
}) => {
  await setup(page)
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  const briefs: unknown[] = []
  await page.route('**/api/advice', async (route) => {
    const body = route.request().postDataJSON()
    if (body.purpose !== 'travel') return route.fulfill({ status: 503 })
    briefs.push(body)
    const first = briefs.length === 1
    if (first) await pending
    const clothes = first
      ? ['thermal', 'lined', 'parka', 'boots', 'scarf']
      : ['linen', 'lightPants', 'sandals', 'shorts']
    await route.fulfill({
      json: {
        items: ['documents', 'charger', 'toiletries', 'underwear', ...clothes],
      },
    })
  })
  const trip = page.locator('.trip')
  async function generate(city: string) {
    await choose(page, city)
    await trip.getByRole('button', { name: 'Preparar a mala' }).click()
    for (const name of ['Ida', 'Volta'])
      await trip.getByLabel(name, { exact: true }).fill('2026-12-24')
    await trip.getByRole('button', { name: 'Montar lista' }).click()
  }
  try {
    await generate('São Paulo')
    await expect(trip).toContainText('Consultando IA')
    await expect.poll(() => briefs.length).toBe(1)
    await generate('Santos')
    await expect(trip).toContainText('Sugestão da IA')
  } finally {
    release()
  }
  await expect(trip.getByLabel('Sandálias')).toBeVisible()
  await expect(trip).not.toContainText('Blusa térmica')
  expect(briefs).toEqual(
    [0, 22].map((min) => ({
      purpose: 'travel',
      language: 'pt-BR',
      total: 1,
      covered: 1,
      summary: { min, max: min + 5, rainChance: 0 },
    })),
  )
})

test('falha da previsão não gera mala e permite tentar novamente', async ({
  page,
}) => {
  await setup(page)
  let requests = 0
  await page.route('**/api/advice', (route) => {
    requests++
    return route.fulfill({ status: 503 })
  })
  await page.route(
    'https://api.open-meteo.com/**',
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  )
  await page.getByRole('combobox').fill('Sa')
  await page.getByRole('option', { name: 'São Paulo' }).click()
  const retry = page.getByRole('button', { name: 'Tentar novamente' })
  await expect(retry).toBeVisible()
  await expect(page.locator('.trip')).toHaveCount(0)
  expect(requests).toBe(0)
  await retry.click()
  await page.getByRole('button', { name: 'Preparar a mala' }).click()
  await expect(page.getByLabel('Ida', { exact: true })).toBeVisible()
})
test('nomes longos e controles cabem nas telas e diálogos com ampliação', async ({
  page,
  browserName,
}) => {
  // A matriz completa roda no Chromium. Os demais exercitam o caso crítico.
  test.setTimeout(90000)
  const city = 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch'
  await setup(page, city)
  await page.route('**/api/advice', (route) => route.fulfill({ status: 503 }))
  await page.setViewportSize({ width: 320, height: 640 })
  await makeTrip(page, city)
  const overflowing = (selector: string) =>
    page
      .locator(selector)
      .evaluateAll((nodes) =>
        nodes
          .filter((n) => n.scrollWidth > n.clientWidth + 1)
          .map((n) => n.className || n.tagName),
      )
  for (const language of ['pt-BR', 'en']) {
    if (language === 'en') await page.locator('.lang').click()
    await expect(page.locator('.result h2')).toContainText(city)
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      for (const width of browserName === 'chromium'
        ? [320, 768, 1440]
        : [768]) {
        await page.setViewportSize({ width, height: 800 })
        for (const zoom of width === 320 ? [1] : [1, 2]) {
          await page.evaluate((z) => {
            document.body.style.zoom = String(z)
          }, zoom)
          const state = [language, colorScheme, width, zoom].join('-')
          expect
            .soft(
              await overflowing(
                'html, .result, .metrics, .metrics > div, .trip, .days, .days li, header, .outfit',
              ),
              state,
            )
            .toEqual([])
          for (const trigger of [
            '.history-trigger',
            '.preview-trigger',
            '.chat-launch',
          ]) {
            await page.locator(trigger).press('Enter')
            const dialog = page.getByRole('dialog')
            await expect(dialog).toBeVisible()
            expect
              .soft(await overflowing('dialog[open]'), state + trigger)
              .toEqual([])
            // O evento close pode ocorrer depois da restauração nativa do foco.
            const closing = await dialog.evaluateHandle((element) => ({
              closed: new Promise<void>((resolve) => {
                element.addEventListener('close', () => resolve(), {
                  once: true,
                })
              }),
            }))
            await page.keyboard.press('Escape')
            await closing.evaluate(({ closed }) => closed)
            await closing.dispose()
            await expect(page.locator(trigger)).toBeFocused()
          }
        }
      }
    }
  }
})

async function makeTrip(page: Page, city = 'São Paulo') {
  await choose(page, city)
  await page.locator('#trip-title').press('Enter')
  for (const field of ['Ida', 'Volta'])
    await page.getByLabel(field, { exact: true }).fill('2026-12-24')
  await page.getByRole('button', { name: 'Montar lista' }).press('Enter')
  await page.getByLabel('Documentos').press('Space')
}

test('mala só persiste sob escolha e permite cancelar ou confirmar substituição', async ({
  page,
}) => {
  await setup(page)
  await makeTrip(page)
  await page.reload()
  await expect(page.locator('.saved-trip')).toHaveCount(0)
  const read = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem('aotp:travel') ?? 'null'),
    )
  expect(await read()).toBeNull()
  await makeTrip(page)
  await page.getByRole('button', { name: 'Salvar mala' }).click()
  await expect(page.getByText(/Mala salva neste navegador/)).toBeVisible()
  const original = await read()
  expect(original).toEqual({
    version: 1,
    cityId: 1,
    destination: 'São Paulo, Brasil',
    start: '2026-12-24',
    end: '2026-12-24',
    items: expect.any(Array),
    checked: ['documents'],
  })
  await makeTrip(page, 'Santos')
  const save = page.getByRole('button', { name: 'Salvar mala' })
  page.once('dialog', (dialog) => dialog.dismiss())
  await save.click()
  expect(await read()).toEqual(original)
  page.once('dialog', (dialog) => dialog.accept())
  await save.click()
  await expect(page.getByText(/Mala salva neste navegador/)).toBeVisible()
  await page.reload()
  await expect(page.locator('.saved-trip summary')).toContainText('Santos')
  await page.locator('.saved-trip summary').press('Enter')
  await expect(page.getByLabel('Documentos')).toBeChecked()
  await page.getByLabel('Carregador').press('Space')
  expect((await read()).checked).toEqual(['documents'])
  await page.getByRole('button', { name: 'Atualizar mala' }).press('Enter')
  await page.reload()
  await page.locator('.saved-trip summary').press('Enter')
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page.getByLabel('Charger')).toBeChecked()
  await expect(page.getByLabel('Travel documents')).toBeChecked()
})

test('mala salva mantém teclado, chat, idioma e layout acessíveis', async ({
  page,
}) => {
  await setup(page)
  await makeTrip(page)
  await page.getByRole('button', { name: 'Salvar mala' }).press('Enter')
  await page.reload()
  const saved = page.locator('.saved-trip')
  await saved.locator('summary').press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Documentos')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByLabel('Documentos')).not.toBeChecked()
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 })
    if (width === 1440)
      await page.getByRole('button', { name: 'Claro', exact: true }).click()
    if (width === 768)
      await page.getByRole('button', { name: 'Escuro', exact: true }).click()
    if (width === 320)
      await page.getByRole('button', { name: 'Switch to English' }).click()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  await page.locator('.chat-launch').press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.chat-launch')).toBeFocused()
  await expect(page.getByLabel('Travel documents')).not.toBeChecked()
  expect(
    (await new AxeBuilder({ page }).include('.saved-trip').analyze())
      .violations,
  ).toEqual([])
})

test('exclusão individual e limpeza global da mala preservam dados de terceiros', async ({
  page,
}) => {
  await setup(page)
  await page.evaluate(() => localStorage.setItem('third-party', 'retained'))
  await page.getByRole('button', { name: 'Escuro', exact: true }).click()
  const save = async () => {
    await makeTrip(page)
    await page.getByRole('button', { name: 'Salvar mala' }).click()
    await page.reload()
    await page.locator('.saved-trip summary').click()
  }
  await save()
  const other = () =>
    page.evaluate(() => [
      localStorage.getItem('aotp:history'),
      localStorage.getItem('aotp:settings'),
      localStorage.getItem('third-party'),
    ])
  const before = await other()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Excluir mala' }).click()
  await expect(page.locator('.saved-trip')).toHaveCount(0)
  await expect(page.getByRole('combobox')).toBeFocused()
  await page.reload()
  await expect(page.locator('.saved-trip')).toHaveCount(0)
  expect(await other()).toEqual(before)
  await save()
  const snapshot = () => page.evaluate(() => ({ ...localStorage }))
  const saved = await snapshot()
  expect(saved['aotp:travel']).toBeTruthy()
  expect(saved['aotp:settings']).toBeTruthy()
  expect(saved['aotp:history']).toBeTruthy()
  await page.getByRole('button', { name: 'Histórico de pesquisas' }).click()
  await page.getByRole('button', { name: 'Limpar dados locais' }).click()
  await page.getByRole('button', { name: 'Cancelar' }).click()
  await page.reload()
  await expect(page.locator('.saved-trip')).toHaveCount(1)
  expect(await snapshot()).toEqual(saved)
  await page.getByRole('button', { name: 'Histórico de pesquisas' }).click()
  await page.getByRole('button', { name: 'Limpar dados locais' }).click()
  await page.getByRole('button', { name: 'Sim, apagar' }).click()
  await expect(page.locator('.saved-trip')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.saved-trip')).toHaveCount(0)
  expect(await other()).toEqual([null, null, 'retained'])
  await expect(
    page.getByRole('button', { name: 'Automático', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  expect(
    await page.evaluate(() => localStorage.getItem('aotp:travel')),
  ).toBeNull()
})

for (const failure of [429, 503, 'timeout'] as const) {
  test(`busca, roupa e interpretação locais com falha de IA ${failure}`, async ({
    page,
  }) => {
    await setup(page)
    const calls: string[] = []
    await page.route('**/api/{advice,interpret}', (route) => {
      const request = route.request()
      calls.push(request.method() + ' ' + new URL(request.url()).pathname)
      return failure === 'timeout'
        ? route.abort('timedout')
        : route.fulfill({ status: failure })
    })
    await choose(page, 'Santos')
    await expect(page.locator('.degrees')).toContainText('22°C')
    await expect(page.locator('.outfit')).toContainText('Sugestão local')
    await expect(page.locator('.outfit')).toContainText('Camiseta')
    const bar = page.getByRole('combobox')
    await bar.fill('Vai chover amanhã?')
    await bar.press('Enter')
    await expect(page.getByRole('log')).toContainText('Interpretação local')
    await expect(page.locator('.hours li')).toHaveCount(24)
    expect(calls).toEqual(['POST /api/advice', 'POST /api/interpret'])
  })
}

test('dashboard preserva previsão sem ar e muda de cidade', async ({
  page,
}) => {
  await setup(page)
  let forecasts = 0
  let air = 0
  page.on('request', (request) => {
    const host = new URL(request.url()).hostname
    if (host === 'api.open-meteo.com') forecasts++
    if (host === 'air-quality-api.open-meteo.com') air++
  })
  const fallback = page.waitForResponse('**/api/advice')
  await choose(page, 'São Paulo')
  expect((await fallback).status()).toBe(503)
  await expect(page.locator('.outfit')).toContainText('Blusa térmica')
  await expect(page.locator('.outfit')).toContainText('Sugestão local')
  await expect(page.locator('.hours li').first()).toContainText('00:00')
  await expect(page.locator('.hours li').first()).toContainText('0%')
  await expect(page.locator('.days li')).toHaveCount(7)
  await expect(page.locator('.days li').first()).toContainText('Hoje')
  await expect(page.locator('.metrics')).toContainText('06:00')
  await expect(page.locator('.metrics')).toContainText('0 km/h')
  const retryAir = page.getByRole('button', {
    name: 'Recarregar qualidade do ar',
  })
  await expect(retryAir).toBeVisible()
  await page.route(
    'https://air-quality-api.open-meteo.com/**',
    (route) => route.fulfill({ json: { current: { us_aqi: 0 } } }),
    { times: 1 },
  )
  await retryAir.click()
  await expect(page.locator('.air')).toContainText('0 US AQI')
  await expect(retryAir).toHaveCount(0)
  await expect(page.locator('.degrees')).toContainText('0°C')
  expect({ forecasts, air }).toEqual({ forecasts: 1, air: 2 })
  await choose(page, 'Santos')
  await expect(page.locator('.outfit')).toContainText('Camiseta')
  await expect(page.locator('.outfit')).not.toContainText('Blusa térmica')
  await expect(page.locator('.degrees')).toContainText('22°C')
  await expect(page.locator('.days li').first()).toContainText('27°')
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
test('gerencia dados após recarga', async ({ page }) => {
  await setup(page)
  await page.setViewportSize({ width: 320, height: 800 })
  await choose(page, 'São Paulo')
  await choose(page, 'Santos')
  await page.getByRole('button', { name: 'Escuro' }).click()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.reload()
  await expect(page.locator('.page')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Search history' }).click()
  await expect(page.locator('.recall').first()).toContainText('Santos')
  await page.locator('.recall').last().click()
  await expect(page.locator('.degrees')).toContainText('0°C')
  await page.getByRole('button', { name: 'Search history' }).click()
  await page.getByRole('button', { name: /Remove Santos/ }).click()
  await expect(page.locator('.recall')).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear local data' }).click()
  await page.getByRole('button', { name: 'Yes, delete' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Histórico de pesquisas' }).click()
  await expect(page.getByText('Nenhuma cidade recente.')).toBeVisible()
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((key) => key.startsWith('aotp:')),
    ),
  ).toEqual([])
})
test('recomendação usa apenas clima e mantém a previsão quando a cota acaba', async ({
  page,
}) => {
  await setup(page)
  const requests: unknown[] = []
  await page.route('**/api/advice', (route) => {
    const body = route.request().postDataJSON()
    requests.push(body)
    if (body.language === 'en') return route.fulfill({ status: 429 })
    return route.fulfill({
      json: {
        items: ['linen', 'trousers', 'sneakers'],
        text: 'Uma camisa de linho é leve e confortável.',
      },
    })
  })
  await choose(page, 'Santos')
  const advice = page.locator('.outfit')
  await expect(advice).toContainText('Sugestão da IA')
  await expect(advice).toContainText('Camisa de linho')
  expect(requests[0]).toEqual({
    purpose: 'outfit',
    language: 'pt-BR',
    feels: 22,
    wind: 0,
    uv: 0,
    sky: 'dry',
    rainChance: 0,
  })
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(advice).toContainText('Local suggestion')
  await expect(advice).toContainText('T-shirt')
  await expect(page.locator('.hours li')).toHaveCount(24)
  await page.getByRole('button', { name: /Mudar para/ }).click()
  await expect(advice).toContainText('Camisa de linho')
  expect(requests).toHaveLength(2)
})
test('histórico continua na memória quando o navegador bloqueia localStorage', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Denied', 'SecurityError')
      },
    }),
  )
  await setup(page)
  await choose(page, 'Santos')
  await expect(page.getByText(/Armazenamento indisponível/)).toBeVisible()
  await page.getByRole('button', { name: 'Histórico de pesquisas' }).click()
  await expect(page.locator('.recall')).toHaveCount(1)
  await page.getByRole('button', { name: 'Limpar dados locais' }).click()
  await page.getByRole('button', { name: 'Sim, apagar' }).click()
  await expect(page.getByText(/Armazenamento indisponível/)).toBeVisible()
  await page.getByRole('button', { name: 'Histórico de pesquisas' }).click()
  await expect(page.locator('.recall')).toHaveCount(0)
})

test('assistente preserva contexto entre rotas, esclarece cidade e responde nos dois idiomas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await setup(page)
  const searches: string[] = []
  page.on('request', (r) => {
    const url = new URL(r.url())
    if (url.host.startsWith('geocoding-'))
      searches.push(url.searchParams.get('name')!)
  })
  const bar = page.getByRole('combobox')
  await bar.fill('Vai chover amanhã?')
  await bar.press('Enter')
  const chat = page.getByRole('dialog')
  const field = chat.getByRole('textbox')
  const answer = chat.locator('.chat-answer').last()
  await expect(field).toBeFocused()
  await expect(answer).toContainText('Qual cidade')
  await expect(answer).toContainText('Interpretação local')
  await field.fill('Santos')
  await field.press('Enter')
  await expect(answer).toContainText('Qual delas')
  await chat.getByRole('button', { name: /Santos/ }).click()
  await expect(answer).toContainText('22–27°C')
  await expect(answer).toContainText('25 de dez.')
  await expect(page).toHaveURL(/#\/forecast\/2$/)
  expect(searches).toEqual(['Santos'])
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    'Vai chover',
  )
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await field.press('Escape')
  await expect(page.locator('.chat-launch')).toBeFocused()
  await page.goBack()
  await expect(page.locator('.examples')).toBeVisible()
  await page.locator('.chat-launch').click()
  await field.fill('Hey, what should I wear?')
  await field.press('Enter')
  await expect(answer).toContainText('Here you go!')
  await expect(answer).toContainText('Santos')
  await expect(answer).toContainText('For the daily low')
  await field.fill('Tell me a joke')
  await field.press('Enter')
  await expect(answer).toContainText('I can help with forecasts')
  await chat.getByRole('button', { name: 'Apagar conversa' }).click()
  await expect(chat.locator('.chat-answer')).toHaveCount(0)
})
test('assistente aceita intenção validada e recupera de 429', async ({
  page,
}) => {
  await setup(page)
  await page.route('**/api/interpret', (route) => {
    const body = route.request().postDataJSON()
    if (body.text === 'Qual a capital do Brasil?') {
      expect(body).toEqual({
        text: 'Qual a capital do Brasil?',
        language: 'pt-BR',
      })
      return route.fulfill({ status: 429 })
    }
    expect(body).toEqual({
      text: 'Is Santos good for hiking today?',
      language: 'pt-BR',
    })
    return route.fulfill({
      json: {
        topic: 'activity',
        city: 'Santos',
        language: 'en',
        day: 'today',
        casual: false,
      },
    })
  })
  await page.locator('.chat-launch').click()
  const field = page.getByRole('dialog').getByRole('textbox')
  await field.fill('Is Santos good for hiking today?')
  await field.press('Enter')
  await expect(page.getByRole('log')).toContainText('Built with Llama')
  await page.getByRole('button', { name: /Santos/ }).click()
  await expect(page.getByRole('log')).toContainText('Check the hourly forecast')
  await field.fill('Qual a capital do Brasil?')
  await field.press('Enter')
  await expect(page.getByRole('log')).toContainText('Posso ajudar com previsão')
  await expect(page.getByRole('log')).toContainText('Interpretação local')
  await page.reload()
  await page.locator('.chat-launch').click()
  await expect(page.getByRole('log')).not.toContainText('hiking')
})
