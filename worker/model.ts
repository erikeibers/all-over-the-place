import { validateOutfit, wardrobe, type WeatherBrief } from '../shared/outfit'
import { z } from 'zod'

export const model = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
export function prompt(brief: WeatherBrief) {
  const options = wardrobe(brief)
  return {
    messages: [
      {
        role: 'system',
        content:
          'Choose one garment ID from EACH group in order for current weather. feels is apparent Celsius, wind is km/h, rainChance is percent. Return only JSON. Explain your choice in one short practical sentence in the requested language. Mention only the selected clothes and given conditions. No numbers, URLs, forecasts or advice beyond clothing.',
      },
      {
        role: 'user',
        content: JSON.stringify({ weather: brief, groups: options }),
      },
    ],
    temperature: 0.2,
    max_tokens: 160,
    response_format: {
      type: 'json_schema' as const,
      json_schema: {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            items: { type: 'string', enum: options.flat() },
          },
          text: { type: 'string' },
        },
        required: ['items', 'text'],
      },
    },
  }
}
export function extract(output: unknown, brief: WeatherBrief) {
  const parsed = z.object({ response: z.unknown() }).safeParse(output)
  if (!parsed.success) return
  let raw = parsed.data.response
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return
    }
  }
  return validateOutfit(raw, brief)
}
