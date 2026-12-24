import { z } from 'zod'

export const city = z.object({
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
const metric = z.number().nullish()
const series = z.array(z.number().nullable()).optional()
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
    relative_humidity_2m: metric,
    wind_speed_10m: metric,
    wind_direction_10m: metric,
    pressure_msl: metric,
    uv_index: metric,
  }),
  hourly: z
    .object({
      time: z.array(z.int()),
      temperature_2m: series,
      weather_code: series,
      is_day: series,
      precipitation_probability: series,
    })
    .optional(),
  daily: z
    .object({
      time: z.array(z.int()),
      temperature_2m_min: series,
      temperature_2m_max: series,
      weather_code: series,
      precipitation_probability_max: series,
      sunrise: series,
      sunset: series,
    })
    .optional(),
})
export type Forecast = z.infer<typeof forecast>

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
    timeformat: 'unixtime',
    forecast_days: '8',
    current:
      'temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m,wind_direction_10m,pressure_msl,uv_index',
    hourly: 'temperature_2m,weather_code,is_day,precipitation_probability',
    daily:
      'temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max,sunrise,sunset',
  }).toString()
  return forecast.parse(await request(url, signal))
}
export async function airQuality(place: City, signal: AbortSignal) {
  const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality')
  url.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'us_aqi',
  }).toString()
  const data = z
    .object({
      current: z.object({ us_aqi: z.number().nonnegative().nullable() }),
    })
    .parse(await request(url, signal))
  return data.current.us_aqi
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
