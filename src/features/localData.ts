import { z } from 'zod'
import { city, type City } from './weather/api'
import { basics } from '../../shared/travel'
import { garments } from '../../shared/outfit'

const preferences = z.object({
  theme: z.enum(['light', 'dark', 'auto']),
  language: z.enum(['pt-BR', 'en']),
  paused: z.boolean(),
})
export type Preferences = z.infer<typeof preferences>
export const defaults: Preferences = {
  theme: 'auto',
  language: 'pt-BR',
  paused: false,
}
const keys = { settings: 'aotp:settings', history: 'aotp:history' }
const tripKey = 'aotp:travel'
const catalog = new Set<string>([...basics, ...garments])
const itemIds = z
  .array(z.string().refine((id) => catalog.has(id)))
  .max(catalog.size)
  .refine((ids) => new Set(ids).size === ids.length)
const savedTrip = z
  .strictObject({
    version: z.literal(1),
    cityId: z.int().positive(),
    destination: z.string().trim().min(1).max(300),
    start: z.iso.date(),
    end: z.iso.date(),
    items: itemIds,
    checked: itemIds,
  })
  .refine(
    (trip) =>
      trip.start <= trip.end &&
      basics.every((id) => trip.items.includes(id)) &&
      trip.checked.every((id) => trip.items.includes(id)),
  )
export type SavedTrip = z.infer<typeof savedTrip>

export function readTrip() {
  return savedTrip.safeParse(read(tripKey)).data
}
export function saveTrip(trip: SavedTrip) {
  const parsed = savedTrip.safeParse(trip)
  if (!parsed.success) return false
  try {
    localStorage.setItem(tripKey, JSON.stringify(parsed.data))
    return true
  } catch {
    return false
  }
}
export function deleteTrip() {
  try {
    localStorage.removeItem(tripKey)
    return true
  } catch {
    return false
  }
}
export function remember(history: City[], place: City) {
  return [place, ...history.filter((item) => item.id !== place.id)].slice(0, 10)
}
function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as unknown
  } catch {
    return null
  }
}
export function readSettings() {
  return preferences.safeParse(read(keys.settings)).data ?? defaults
}
export function readHistory() {
  const raw = read(keys.history)
  const result: City[] = []
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const place = city.safeParse(item).data
      if (place && !result.some((c) => c.id === place.id)) result.push(place)
      if (result.length === 10) break
    }
  }
  return result
}
export function save(key: keyof typeof keys, value: Preferences | City[]) {
  try {
    localStorage.setItem(keys[key], JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function erase() {
  let ok = true
  for (const key of [
    ...Object.values(keys),
    'aotp:last-city',
    'aotp:schema-version',
    tripKey,
  ]) {
    try {
      localStorage.removeItem(key)
    } catch {
      ok = false
    }
  }
  return ok
}
