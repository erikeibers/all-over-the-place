import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('a base abre sem rolagem lateral ou violações detectadas', async ({
  page,
}) => {
  await page.goto('/')
  const title = page.getByRole('heading', { name: 'All Over the Place' })
  await expect(title).toBeVisible()
  await expect(page.locator('main')).toHaveCSS('display', 'grid')
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(title).toBeInViewport()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
test('o Worker não entrega HTML para API desconhecida', async ({ request }) => {
  const response = await request.get('/api/unknown')
  expect(response.status()).toBe(404)
  expect(await response.json()).toEqual({ code: 'NOT_FOUND' })
})
