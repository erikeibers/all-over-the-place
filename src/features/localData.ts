import { z } from 'zod'
import { city, type City } from './weather/api'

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
    'aotp:travel',
  ]) {
    try {
      localStorage.removeItem(key)
    } catch {
      ok = false
    }
  }
  return ok
}
