import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
async function setup(page: Page) {
  const calls = [0, 0]
  await page.clock.setFixedTime(new Date('2026-12-25T01:00:00Z'))
  await page.route('https://geocoding-api.open-meteo.com/**', (r) =>
    r.fulfill({
      json: {
        results: [
          {
            id: 1,
            name: 'São Paulo',
            country_code: 'BR',
            latitude: -23,
            longitude: -46,
          },
          {
            id: 2,
            name: 'Tokyo',
            country_code: 'JP',
            latitude: 35,
            longitude: 139,
          },
        ],
      },
    }),
  )
  await page.route('https://air-quality-api.open-meteo.com/**', (r) =>
    r.fulfill({ json: { current: { us_aqi: 25 } } }),
  )
  await page.route('https://api.open-meteo.com/**', (r) => {
    const tokyo =
      new URL(r.request().url()).searchParams.get('latitude') === '35'
    const index = tokyo ? 1 : 0
    calls[index]++
    if (tokyo && calls[1] === 1) return r.fulfill({ status: 503 })
    return r.fulfill({
      json: {
        timezone: tokyo ? 'Asia/Tokyo' : 'America/Sao_Paulo',
        current: {
          temperature_2m: tokyo ? 4 : 24,
          apparent_temperature: tokyo ? 0 : 23,
          weather_code: 0,
          is_day: tokyo ? 1 : 0,
          wind_speed_10m: 0,
        },
      },
    })
  })
  await page.goto('/')
  return calls
}
async function choose(page: Page, city: string) {
  const field = page.getByRole('combobox')
  await field.fill(city)
  await page.getByRole('option', { name: new RegExp(city) }).click()
}
test('compara dois fusos, impede duplicação e recupera uma falha isolada', async ({
  page,
}) => {
  const calls = await setup(page)
  await page.getByRole('button', { name: 'Comparar cidades' }).click()
  await expect(page).toHaveURL(/#\/compare$/)
  await choose(page, 'São Paulo')
  const first = page.getByRole('article', { name: 'Primeira cidade' })
  const second = page.getByRole('article', { name: 'Segunda cidade' })
  await expect(first).toContainText('22:00')
  await expect(first).toContainText('24°C')
  await choose(page, 'São Paulo')
  await expect(page.getByRole('alert')).toContainText('diferentes')
  await choose(page, 'Tokyo')
  await expect(second.getByRole('alert')).toBeVisible()
  await expect(first).toContainText('24°C')
  await expect(page.locator('.difference')).toHaveCount(0)
  await second.getByRole('button', { name: 'Tentar novamente' }).click()
  await expect(second).toContainText('10:00')
  await expect(second).toContainText('0 km/h')
  await expect(page.locator('.difference')).toContainText('20°C')
  expect(calls).toEqual([1, 2])
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 780 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page.locator('.difference')).toContainText('warmer')
  await page.getByRole('button', { name: 'View full forecast' }).last().click()
  await expect(page.locator('.degrees')).toContainText('4°C')
  await page.goBack()
  await expect(page.locator('.difference')).toContainText('20°C')
})
test('traz a cidade do dashboard e mantém o chat e a navegação por teclado', async ({
  page,
}) => {
  await setup(page)
  await choose(page, 'São Paulo')
  await expect(page.locator('.degrees')).toContainText('24°C')
  await page.locator('.compare-action').click()
  const box = page.getByRole('combobox', { name: 'Segunda cidade' })
  await expect(box).toBeFocused()
  await box.fill('To')
  await expect(page.getByRole('option')).toHaveCount(2)
  await box.press('ArrowUp')
  await box.press('Enter')
  await expect(page.getByRole('article').last()).toContainText('Tokyo')
  await page.locator('.chat-launch').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Fechar comparação' }).click()
  await expect(page.locator('.degrees')).toContainText('24°C')
})
