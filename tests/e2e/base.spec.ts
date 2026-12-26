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
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  let calls = 0
  await page.route('https://api.open-meteo.com/**', (route) => {
    if (++calls > 1) return route.fulfill({ json: weather })
    return pending.then(() => route.fulfill({ status: 503 }))
  })
  await page.getByRole('combobox').fill('Paris')
  await page.getByRole('option', { name: /Texas/ }).click()
  await expect(page.getByRole('article')).toContainText('Consultando…')
  release()
  await page.getByRole('button', { name: 'Tentar novamente' }).press('Enter')
  await expect(page.getByRole('article')).toContainText('0°C')
  await expect(page.locator('.result h2')).toBeFocused()
  expect(calls).toBe(2)
})
test('o Worker não entrega HTML para API desconhecida', async ({ request }) => {
  const response = await request.get('/api/unknown')
  expect(response.status()).toBe(404)
  expect(await response.json()).toEqual({ code: 'NOT_FOUND' })
})

test('histórico mantém foco e descreve a confirmação de limpeza pelo teclado', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await mock(page)
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({ json: weather }),
  )
  const field = page.getByRole('combobox')
  await field.fill('Paris')
  await expect(page.getByRole('option')).toHaveCount(2)
  await field.press('ArrowDown')
  await expect(page.getByRole('option', { selected: true })).toHaveCSS(
    'outline-style',
    'solid',
  )
  await field.press('Enter')
  await expect(page.locator('.degrees')).toBeVisible()
  const trigger = page.locator('.history-trigger')
  await trigger.press('Enter')
  const history = page.getByRole('dialog', { name: 'Histórico de pesquisas' })
  const close = history.getByRole('button', { name: 'Fechar histórico' })
  await expect(close).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(history.locator('.recall')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(
    history.getByRole('button', { name: /Remover Paris/ }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(close).toBeFocused()
  await expect(history.getByRole('status')).toHaveText(
    'Paris, Ilha de França, França foi removida do histórico.',
  )
  await page.keyboard.press('Tab')
  const clear = history.getByRole('button', { name: 'Limpar dados locais' })
  await expect(clear).toBeFocused()
  await page.keyboard.press('Enter')
  const cancel = history.getByRole('button', { name: 'Cancelar' })
  await expect(cancel).toBeFocused()
  await expect(cancel).toHaveAccessibleDescription(
    /Apagar histórico, preferências e mala salva/,
  )
  await expect(cancel).toHaveCSS('outline-style', 'solid')
  expect(
    (await new AxeBuilder({ page }).include('.history').analyze()).violations,
  ).toEqual([])
  await page.keyboard.press('Enter')
  await expect(clear).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Enter')
  await clear.press('Enter')
  await expect(cancel).toBeFocused()
  // O evento da abertura anterior pode chegar depois da nova confirmação.
  await history.dispatchEvent('close', { bubbles: false })
  await expect(cancel).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(
    history.getByRole('button', { name: 'Sim, apagar' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(trigger).toBeFocused()
  await expect(page.locator('.dashboard')).toHaveCount(0)
})

test('tema automático, movimento e mensagens de falha acompanham as preferências sem perder a cidade', async ({
  page,
}) => {
  await page.emulateMedia({
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  })
  await mock(page)
  let calls = 0
  await page.route('https://api.open-meteo.com/**', (route) => {
    calls++
    return route.fulfill({ status: 503 })
  })
  await page.getByRole('combobox').fill('Paris')
  await page.getByRole('option', { name: /Texas/ }).click()
  const result = page.getByRole('article')
  const alert = result.getByRole('alert')
  await expect(alert).toContainText('Tentar novamente')
  const surface = () =>
    page
      .locator('.page')
      .evaluate((el) => getComputedStyle(el).getPropertyValue('--surface'))
  const light = await surface()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(surface).not.toBe(light)
  const dark = await surface()
  await page.getByRole('button', { name: 'Claro' }).click()
  await expect.poll(surface).toBe(light)
  await page.getByRole('button', { name: 'Pausar animações' }).click()
  await page.locator('.lang').click()
  await expect(alert).toHaveText('Unable to load data. Try again')
  await page.getByRole('button', { name: 'Automatic' }).click()
  await expect.poll(surface).toBe(dark)
  const drift = page.locator('.drift').first()
  await expect(drift).toHaveCSS('animation-play-state', 'paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.motion')).toBeHidden()
  await expect(drift).toHaveCSS('animation-name', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(drift).toHaveCSS('animation-play-state', 'paused')
  await page.getByRole('button', { name: 'Enable animations' }).click()
  await expect(drift).toHaveCSS('animation-play-state', 'running')
  await expect(result).toContainText('Paris')
  await expect(result).toContainText('Texas, United States')
  expect(calls).toBe(1)
})
