import { it, expect, afterEach, vi } from 'vitest'
import {
  readHistory,
  readSettings,
  remember,
  erase,
  defaults,
  save,
  saveTrip,
  readTrip,
  deleteTrip,
  type SavedTrip,
} from './localData'

const place = { id: 1, name: 'Paris', latitude: 48, longitude: 2 }
const trip: SavedTrip = {
  version: 1,
  cityId: 1,
  destination: 'Paris',
  start: '2026-12-28',
  end: '2027-01-01',
  items: ['documents', 'toiletries', 'charger', 'underwear', 'tee'],
  checked: ['tee'],
}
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
  expect(saveTrip(trip)).toBe(false)
  expect(readTrip()).toBeUndefined()
  expect(deleteTrip()).toBe(false)
})
it('valida a mala salva, inclusive versão, catálogo, datas e marcações', () => {
  for (const change of [
    { version: 2 },
    { cityId: -1 },
    { destination: ' ' },
    { end: '2026-02-29' },
    { end: '2026-12-27' },
    { items: [] },
    { items: [...trip.items, 'tee'] },
    { items: [...trip.items, 'xyz'] },
    { checked: ['tee', 'tee'] },
    { checked: ['scarf'] },
    { latitude: 0 },
    { summary: { min: 0 } },
  ]) {
    localStorage.setItem('aotp:travel', JSON.stringify({ ...trip, ...change }))
    expect(readTrip()).toBeUndefined()
  }
  localStorage.setItem('aotp:travel', '{')
  expect(readTrip()).toBeUndefined()
  expect(saveTrip(trip)).toBe(true)
  expect(readTrip()).toEqual(trip)
  expect(saveTrip({ ...trip, items: [] })).toBe(false)
  expect(readTrip()).toEqual(trip)
  expect(deleteTrip()).toBe(true)
  expect(readTrip()).toBeUndefined()
})
