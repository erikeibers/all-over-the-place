import { it, expect } from 'vitest'
import { isQuestion, localIntent } from './interpret'
import { resolveDay } from './answer'
import { verified } from '../../../shared/intent'
it.each([
  [
    'Is it going to rain in Lisbon tomorrow?',
    'rain',
    'tomorrow',
    'Lisbon',
    'en',
  ],
  [
    'Vai chover em Santos e Recife?',
    'clarify',
    'previous',
    'Santos e Recife',
    'pt-BR',
  ],
  ['Vai chover amanhã em São Paulo?', 'rain', 'tomorrow', 'São Paulo', 'pt-BR'],
  [
    'Hey, what should I wear in London today?',
    'outfit',
    'today',
    'London',
    'en',
  ],
  ['Posso correr em Roma na sexta?', 'activity', 'fri', 'Roma', 'pt-BR'],
  ['What should I pack for Paris?', 'travel', 'previous', 'Paris', 'en'],
  ['E amanhã?', 'follow', 'tomorrow', '', 'pt-BR'],
  ['Tell me a joke?', 'outside', 'previous', '', 'en'],
  [
    'Qual a previsão em Lisboa em 2026-12-25?',
    'weather',
    '2026-12-25',
    'Lisboa',
    'pt-BR',
  ],
])('interpreta %s', (text, topic, day, city, language) => {
  expect(isQuestion(text)).toBe(true)
  expect(localIntent(text, 'pt-BR')).toMatchObject({
    topic,
    day,
    city,
    language,
  })
})
it('resolve a data no fuso local e lida com virada de ano', () => {
  const now = Date.parse('2027-01-01T01:00Z')
  expect(resolveDay('tomorrow', 'America/Sao_Paulo', now)).toBe('2027-01-01')
  expect(resolveDay('tomorrow', 'Asia/Tokyo', now)).toBe('2027-01-02')
  expect(resolveDay('sun', 'Asia/Tokyo', now)).toBe('2027-01-03')
})
it('recusa data impossível e cidade inventada', () => {
  const text = 'Vai chover em Santos?'
  const value = localIntent(text, 'en')
  expect(verified({ ...value, day: '2027-02-29' }, text)).toBeUndefined()
  expect(verified({ ...value, city: 'Paris' }, text)).toBeUndefined()
})
it('preserva consultas por nome', () => {
  for (const name of ['Paris', 'Como', 'São Paulo', 'Rain', 'London'])
    expect(isQuestion(name)).toBe(false)
})
