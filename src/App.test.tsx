import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { it, expect, vi, afterEach } from 'vitest'
import App from './App'
import { condition, search } from './features/weather/api'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
it('não consulta termos curtos e distingue ausência de erro', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue(Response.json({ generationtime_ms: 1 }))
  vi.stubGlobal('fetch', fetch)
  render(<App />)
  const box = screen.getByRole('combobox')
  fireEvent.change(box, { target: { value: 'X' } })
  expect(screen.getByRole('status')).toHaveTextContent('pelo menos')
  expect(fetch).not.toHaveBeenCalled()
  fireEvent.change(box, { target: { value: 'Xyzzy' } })
  expect(await screen.findByText(/Nenhuma cidade encontrada/)).toBeVisible()
  expect(fetch).toHaveBeenCalledTimes(1)
})
it('recusa coordenadas fora dos limites', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.json({
      results: [{ name: 'Teste', latitude: 92, longitude: 0, id: 1 }],
    }),
  )
  await expect(
    search('Teste', 'pt-BR', new AbortController().signal),
  ).rejects.toThrow()
})
it('preserva código zero e não inventa condição para código desconhecido', () => {
  expect(condition(0)).toBe('clear')
  expect(condition(999)).toBe('unknown')
  expect(condition(95)).toBe('storm')
})
