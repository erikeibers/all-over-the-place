import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const now = Date.parse('2026-11-01T04:55Z')
const first = Date.parse('2026-11-01T05:00Z') / 1000
const times = Array.from({ length: 26 }, (_, i) => first + i * 3600)

async function setup(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: new Date(now) })
  await page.route('https://geocoding-api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        results: [
          { id: 1, name: 'Nova York', latitude: 40, longitude: -74 },
          { id: 2, name: 'Denver', latitude: 39, longitude: -105 },
        ],
      },
    }),
  )
  await page.route('https://air-quality-api.open-meteo.com/**', (route) =>
    route.fulfill({ status: 503 }),
  )
  await page.route('**/api/advice', (route) => route.fulfill({ status: 503 }))
  await page.route('https://api.open-meteo.com/**', (route) => {
    const ny =
      new URL(route.request().url()).searchParams.get('latitude') === '40'
    const codes = ny ? [95, 95, 0, 71] : [66, 66, 0, 0]
    return route.fulfill({
      json: {
        timezone: ny ? 'America/New_York' : 'America/Denver',
        current: {
          temperature_2m: 8,
          apparent_temperature: 8,
          is_day: 0,
          weather_code: 0,
        },
        hourly: {
          time: times,
          weather_code: times.map((_, i) => codes[i] ?? 0),
          precipitation_probability: times.map((_, i) => (i === 2 ? 50 : 0)),
        },
      },
    })
  })
  await page.goto('/')
  await choose(page, 'Nova York')
}
async function choose(page: Page, name: string) {
  await page.getByRole('combobox').fill(name)
  await page.getByRole('option', { name }).click()
  await expect(page.locator('.result h2')).toHaveText(name)
  await expect(page.locator('.weather-alerts')).toBeVisible()
}

test('avisos distinguem hora repetida e virada da data no destino em dois idiomas', async ({
  page,
}) => {
  let forecasts = 0
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'api.open-meteo.com') forecasts++
  })
  await setup(page)
  const alerts = page.locator('.weather-alerts')
  await expect(alerts).toContainText('Avisos não oficiais')
  await expect(alerts.locator('li')).toHaveCount(3)
  const storm = alerts.locator('li').first()
  await expect(storm).toContainText('Tempestade')
  await expect(storm.locator('time').first()).toHaveText(/01:00.*GMT.4/)
  await expect(storm.locator('time').last()).toHaveText(/01:00.*GMT.5/)
  await expect(alerts).toContainText('Possibilidade de precipitação')
  await expect(alerts.locator('li').last().locator('time')).toHaveCount(1)
  await choose(page, 'Denver')
  await expect(alerts).not.toContainText('Tempestade')
  await expect(alerts).toContainText('Precipitação congelante')
  const freezing = alerts.locator('li').first()
  await expect(freezing.locator('time').first()).toHaveText(/31.*out.*23:00/i)
  await expect(freezing.locator('time').last()).toHaveText(/1.*nov.*00:00/i)
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(alerts).toContainText('Unofficial notices')
  await expect(freezing).toContainText('Freezing precipitation')
  await expect(freezing.locator('time').first()).toHaveText(/Oct.*31.*23:00/)
  await expect(freezing.locator('time').last()).toHaveText(/Nov.*1.*00:00/)
  expect(forecasts).toBe(2)
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  expect(
    (await new AxeBuilder({ page }).include('.weather-alerts').analyze())
      .violations,
  ).toEqual([])
})

test('avisos acompanham o relógio e a nova tentativa da previsão sem consulta própria', async ({
  page,
}) => {
  await setup(page)
  const alerts = page.locator('.weather-alerts')
  await expect(alerts.locator('li').first().locator('time')).toHaveCount(2)
  await page.route(
    'https://api.open-meteo.com/**',
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  )
  await page.clock.fastForward(601000)
  await expect(alerts).toContainText('Falha na atualização')
  await expect(alerts.locator('li').first().locator('time')).toHaveCount(1)
  await expect(alerts).toContainText('Neve')
  await page.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(alerts).not.toContainText('Falha na atualização')
  await page.clock.fastForward(3600000)
  await expect(alerts).not.toContainText('Tempestade')
  await expect(alerts).toContainText('Neve')
  await choose(page, 'Denver')
  await expect(alerts).not.toContainText('Neve')
  await expect(alerts).toContainText('Possibilidade de precipitação')
})
