import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function setup(page: Page) {
  await page.clock.setFixedTime(new Date('2026-12-25T02:45:00Z'))
  await page.route('https://geocoding-api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        results: [
          {
            id: 1,
            name: 'São Paulo',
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
test('dashboard preserva previsão sem ar e muda de cidade', async ({
  page,
}) => {
  await setup(page)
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
  await expect(
    page.getByRole('button', { name: 'Recarregar qualidade do ar' }),
  ).toBeVisible()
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
    if (body.text === 'Qual a capital do Brasil?')
      return route.fulfill({ status: 429 })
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
