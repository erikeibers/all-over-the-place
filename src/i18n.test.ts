import { expect, it } from 'vitest'
import i18n from './i18n'

function translationKeys(
  resource: Record<string, unknown>,
  prefix = '',
): string[] {
  return Object.entries(resource)
    .flatMap(([key, value]): string[] => {
      const path = prefix + key
      if (value && typeof value === 'object') {
        return translationKeys(value as Record<string, unknown>, path + '.')
      }
      expect(value, path).toEqual(expect.stringMatching(/\S/))
      const variables = String(value).match(/{{[^}]+}}/g) ?? []
      return [path + ':' + variables.sort().join(',')]
    })
    .sort()
}

it('mantém textos preenchidos, chaves e interpolações equivalentes nos dois idiomas', () => {
  const keys = (language: string) =>
    translationKeys(i18n.getResourceBundle(language, 'translation'))
  expect(keys('en')).toEqual(keys('pt-BR'))
})
