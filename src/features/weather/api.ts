import { z } from 'zod'

const city = z.object({
  id: z.int().positive(),
  name: z.string().trim().min(1),
  admin1: z.string().optional(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})
export type City = z.infer<typeof city>
const places = z
  .object({
    results: z.array(city).optional(),
    generationtime_ms: z.number().optional(),
  })
  .refine((x) => x.results !== undefined || x.generationtime_ms !== undefined)
const forecast = z.object({
  timezone: z.string().refine((zone) => {
    try {
      new Intl.DateTimeFormat('en', { timeZone: zone })
      return true
    } catch {
      return false
    }
  }),
  current: z.object({
    temperature_2m: z.number(),
    apparent_temperature: z.number(),
    weather_code: z.int(),
    is_day: z.union([z.literal(0), z.literal(1)]),
  }),
})

async function request(url: URL, signal: AbortSignal) {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    referrerPolicy: 'no-referrer',
  })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  return response.json() as Promise<unknown>
}

export async function search(
  name: string,
  language: string,
  signal: AbortSignal,
) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.search = new URLSearchParams({
    name,
    language: language.split('-')[0],
    count: '5',
  }).toString()
  return places.parse(await request(url, signal)).results ?? []
}
export async function conditions(place: City, signal: AbortSignal) {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: 'auto',
    current: 'temperature_2m,apparent_temperature,weather_code,is_day',
  }).toString()
  return forecast.parse(await request(url, signal))
}
export function condition(code: number) {
  if (code === 0) return 'clear'
  if (code === 1) return 'mostlyClear'
  if (code === 2) return 'partial'
  if (code === 3) return 'cloudy'
  if ([45, 48].includes(code)) return 'fog'
  if ([56, 57, 66, 67].includes(code)) return 'freezing'
  if ([51, 53, 55].includes(code)) return 'drizzle'
  if ([61, 63, 65, 80, 81, 82].includes(code)) return 'rain'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow'
  if ([95, 96, 99].includes(code)) return 'storm'
  return 'unknown'
}
