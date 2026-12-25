import { afterEach, expect, it, vi } from 'vitest'
import { canShareText, copyText, shareText } from './delivery'

afterEach(() => vi.unstubAllGlobals())

const text = 'Lisboa\n0°C · 0%'

it('oculta compartilhamento ausente, recusado ou com verificação indisponível', () => {
  vi.stubGlobal('navigator', {})
  expect(canShareText(text)).toBe(false)
  const share = vi.fn()
  vi.stubGlobal('navigator', { share })
  expect(canShareText(text)).toBe(true)
  const canShare = vi
    .fn()
    .mockReturnValueOnce(false)
    .mockImplementationOnce(() => {
      throw new Error()
    })
  vi.stubGlobal('navigator', { share, canShare })
  expect(canShareText(text)).toBe(false)
  expect(canShare).toHaveBeenCalledWith({ text })
  expect(canShareText(text)).toBe(false)
  expect(share).not.toHaveBeenCalled()
})

it('distingue cancelamento de recusa sem copiar nem repetir', async () => {
  const share = vi
    .fn()
    .mockRejectedValueOnce(new DOMException('', 'AbortError'))
    .mockRejectedValueOnce(new Error())
  const writeText = vi.fn()
  vi.stubGlobal('navigator', { share, clipboard: { writeText } })
  await expect(shareText(text)).resolves.toBe('cancelled')
  await expect(shareText(text)).resolves.toBe('failed')
  expect(share).toHaveBeenCalledTimes(2)
  expect(writeText).not.toHaveBeenCalled()
})

it('oferece seleção manual sem clipboard ou com acesso negado', async () => {
  vi.stubGlobal('navigator', {})
  await expect(copyText(text)).resolves.toBe('manual')
  const writeText = vi.fn().mockRejectedValueOnce(new Error())
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  await expect(copyText(text)).resolves.toBe('manual')
  expect(writeText).toHaveBeenCalledExactlyOnceWith(text)
})
