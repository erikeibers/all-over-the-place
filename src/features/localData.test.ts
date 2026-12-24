import { it, expect, afterEach, vi } from 'vitest'
import {
  readHistory,
  readSettings,
  remember,
  erase,
  defaults,
  save,
} from './localData'

const place = { id: 1, name: 'Paris', latitude: 48, longitude: 2 }
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})
it('limita a dez e move repetição ao topo por ID', () => {
  const eleven = Array.from({ length: 11 }, (_, i) => ({ ...place, id: i + 1 }))
  const recent = eleven.reduce(remember, [] as typeof eleven)
  expect(remember(recent, eleven[3]).map((c) => c.id)).toEqual([
    4, 11, 10, 9, 8, 7, 6, 5, 3, 2,
  ])
})
it('recupera entradas válidas e apaga somente os dados próprios', () => {
  localStorage.setItem('aotp:settings', '{')
  localStorage.setItem(
    'aotp:history',
    JSON.stringify([null, { ...place, latitude: 91 }, place, place]),
  )
  localStorage.setItem('third-party', 'retained')
  expect(readSettings()).toEqual(defaults)
  expect(readHistory()).toEqual([place])
  expect(erase()).toBe(true)
  expect(localStorage.length).toBe(1)
  expect(localStorage.getItem('third-party')).toBe('retained')
})
it('tolera armazenamento indisponível', () => {
  vi.stubGlobal('localStorage', undefined)
  expect(readHistory()).toEqual([])
  expect(save('history', [place])).toBe(false)
  expect(erase()).toBe(false)
})
