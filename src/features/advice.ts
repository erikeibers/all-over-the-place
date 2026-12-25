import type { WeatherBrief } from '../../shared/outfit'
import type { TravelBrief } from '../../shared/travel'

export async function postAdvice(
  brief: WeatherBrief | TravelBrief,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch('/api/advice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(brief),
    signal: AbortSignal.any([signal, AbortSignal.timeout(16000)]),
    credentials: 'omit',
    referrerPolicy: 'origin',
    mode: 'same-origin',
    redirect: 'error',
  })
  if (!response.ok) throw new Error('Advice unavailable')
  return response.json()
}
