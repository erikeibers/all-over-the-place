import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const midnight = Date.parse('2026-12-24T03:00Z') / 1000
async function prepare(page: Page, code: number, hour: number) {
  await page.clock.setFixedTime(new Date((midnight + hour * 3600) * 1000))
  await page.route('https://geocoding-api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        results: [
          { id: 1, name: 'Santos', latitude: -24, longitude: -46 },
          { id: 2, name: 'Natal', latitude: -5, longitude: -35 },
        ],
      },
    }),
  )
  await page.route('https://air-quality-api.open-meteo.com/**', (route) =>
    route.fulfill({ json: { current: { us_aqi: 20 } } }),
  )
  await page.route('https://api.open-meteo.com/**', (route) =>
    route.fulfill({
      json: {
        timezone: 'America/Sao_Paulo',
        current: {
          temperature_2m: 23,
          apparent_temperature: 22,
          is_day: 1,
          weather_code:
            new URL(route.request().url()).searchParams.get('latitude') ===
            '-24'
              ? code
              : 75,
          wind_speed_10m: 25,
          wind_direction_10m: 110,
        },
        daily: {
          time: [midnight],
          sunrise: [midnight + 21600],
          sunset: [midnight + 64800],
        },
      },
    }),
  )
  await page.goto('/')
  await choose(page, 'Santos')
}
async function choose(page: Page, name: string) {
  await page.getByRole('combobox').fill(name)
  await page.getByRole('option', { name }).click()
  await expect(page.locator('.landscape[data-phase]')).toHaveCount(1)
}
async function snapshot(page: Page, name: string) {
  await page.screenshot({ path: test.info().outputPath(name + '.png') })
}
test('hora solar do destino independe do tema e acompanha o relógio', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await prepare(page, 0, 6)
  const sky = page.locator('.landscape')
  await expect(sky).toHaveAttribute('data-phase', 'dawn')
  await snapshot(page, 'dawn')
  await page.getByRole('button', { name: 'Escuro' }).click()
  await expect(sky).toHaveAttribute('data-phase', 'dawn')
  await page.clock.setFixedTime(new Date((midnight + 12 * 3600) * 1000))
  await expect(sky).toHaveAttribute('data-phase', 'day', { timeout: 13000 })
  await expect(page.locator('.orb')).toHaveCSS('animation-name', 'none')
  await snapshot(page, 'day')
  await page.getByRole('button', { name: 'Fechar previsão' }).click()
  await expect(page.locator('.landscape[data-phase]')).toHaveCount(0)
})
test('aba oculta suspende o cenário e a pausa manual prevalece ao voltar', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await prepare(page, 0, 12)
  const orb = page.locator('.orb')
  const hide = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await expect(orb).toHaveCSS('animation-play-state', 'running')
  await hide(true)
  await expect(orb).toHaveCSS('animation-play-state', 'paused')
  await hide(false)
  await expect(orb).toHaveCSS('animation-play-state', 'running')
  await page.getByRole('button', { name: 'Pausar animações' }).click()
  await hide(true)
  await hide(false)
  await expect(orb).toHaveCSS('animation-play-state', 'paused')
})
test('pausa e retoma o canvas, troca chuva por neve e respeita redução dinâmica', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await prepare(page, 65, 18)
  const sky = page.locator('.landscape')
  const canvas = page.locator('canvas.particles')
  const pixels = () =>
    canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())
  await expect(sky).toHaveAttribute('data-phase', 'dusk')
  await expect(canvas).toHaveAttribute('data-effect', 'rain')
  const frame = await pixels()
  await expect.poll(pixels).not.toBe(frame)
  await page.getByRole('button', { name: 'Pausar animações' }).click()
  await expect(sky).toHaveAttribute('data-stopped', 'true')
  await expect(page.locator('.drift')).toHaveCSS(
    'animation-play-state',
    'paused',
  )
  const frozen = await pixels()
  await snapshot(page, 'rain')
  expect(await pixels()).toBe(frozen)
  await page.getByRole('button', { name: 'Ativar animações' }).click()
  await expect.poll(pixels).not.toBe(frozen)
  await choose(page, 'Natal')
  await expect(canvas).toHaveAttribute('data-effect', 'snow')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(sky).toHaveAttribute('data-stopped', 'true')
  await expect(page.locator('.cloud-near')).toHaveCSS('animation-name', 'none')
  await snapshot(page, 'snow')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
})
test('noite usa estrelas e lua com céu limpo mesmo no tema claro', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await prepare(page, 0, 23)
  await expect(page.locator('.landscape')).toHaveAttribute(
    'data-phase',
    'night',
  )
  await expect(page.locator('[data-effect="stars"]')).toBeVisible()
  await expect(page.locator('.orb')).toBeVisible()
  await snapshot(page, 'night')
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
