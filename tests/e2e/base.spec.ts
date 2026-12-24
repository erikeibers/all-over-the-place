import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const city = {
  id: 1,
  name: 'Paris',
  admin1: 'Texas',
  country: 'EUA',
  country_code: 'US',
  latitude: 33,
  longitude: -95,
}
const weather = {
  timezone: 'America/Chicago',
  current: {
    weather_code: 0,
    temperature_2m: 0,
    apparent_temperature: -2,
    is_day: 1,
  },
}
async function mock(page: Page) {
  await page.route('https://air-quality-api.open-meteo.com/**', (route) =>
    route.fulfill({ json: { current: { us_aqi: 0 } } }),
  )
  await page.route('https://geocoding-api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        results: [
          {
            ...city,
            id: 2,
            admin1: 'Ilha de França',
            country: 'França',
            latitude: 48,
          },
          city,
        ],
      },
    }),
  )
  await page.goto('/')
}
test('entrada acessível em três larguras e com movimento reduzido', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'All Over the Place' }),
  ).toBeVisible()
  await expect(page.locator('.drift')).toHaveCSS('animation-name', 'none')
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.getByRole('combobox')).toBeInViewport()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
test('seleciona homônimo pelo teclado e preserva resultado ao trocar idioma e tema', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await mock(page)
  await page.route('https://api.open-meteo.com/**', (route) => {
    expect(new URL(route.request().url()).searchParams.get('latitude')).toBe(
      '33',
    )
    return route.fulfill({ json: weather })
  })
  const input = page.getByRole('combobox')
  await input.fill('Paris')
  await expect(page.getByRole('option')).toHaveCount(2)
  await input.press('ArrowDown')
  await input.press('Escape')
  await expect(input).toBeFocused()
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await input.press('ArrowDown')
  await input.press('ArrowDown')
  await expect(page.getByRole('option', { selected: true })).toContainText(
    'Texas',
  )
  await input.press('Enter')
  const result = page.getByRole('article')
  await expect(result).toContainText('0°C')
  await expect(result).toContainText('Sensação térmica -2°C')
  await expect(result).toContainText('Céu limpo')
  await expect(result).toContainText(/Hora local · \d\d:\d\d/)
  await page.getByRole('button', { name: 'Escuro' }).click()
  await expect(page.locator('.page')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(result).toContainText('Clear sky')
  await expect(result).toContainText('Texas, United States')
  await expect(result).toContainText('Feels like -2°C')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
test('seleção por clique, falha e recuperação sem perder a cidade', async ({
  page,
}) => {
  await mock(page)
  let failed = false
  await page.route('https://api.open-meteo.com/**', (route) => {
    if (failed) return route.fulfill({ json: weather })
    failed = true
    return route.fulfill({ status: 503 })
  })
  await page.getByRole('combobox').fill('Paris')
  await page.getByRole('option', { name: /Texas/ }).click()
  await page.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(page.getByRole('article')).toContainText('0°C')
})
test('o Worker não entrega HTML para API desconhecida', async ({ request }) => {
  const response = await request.get('/api/unknown')
  expect(response.status()).toBe(404)
  expect(await response.json()).toEqual({ code: 'NOT_FOUND' })
})
