import { validateOutfit, wardrobe, type WeatherBrief } from '../shared/outfit'
import { z } from 'zod'
import {
  basics,
  clothingGroups,
  validateTravel,
  type TravelBrief,
} from '../shared/travel'

export const model = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
export function prompt(brief: WeatherBrief | TravelBrief) {
  if (brief.purpose === 'travel') return travelPrompt(brief)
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
function travelPrompt(brief: TravelBrief) {
  const groups = clothingGroups(brief.summary)
  return {
    messages: [
      {
        role: 'system',
        content:
          'Pack for a trip. Return JSON with only items, an array of unique IDs. Include every essential and choose one ID per clothing group. Order by packing priority. total and covered count trip days and forecast days. Temperatures are Celsius, rainChance is percent. Use only the covered days. Without coverage return essentials only.',
      },
      {
        role: 'user',
        content: JSON.stringify({ trip: brief, essentials: basics, groups }),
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
            items: { type: 'string', enum: [...basics, ...groups.flat()] },
          },
        },
        required: ['items'],
      },
    },
  }
}
export function extract(output: unknown, brief: WeatherBrief | TravelBrief) {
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
  return brief.purpose === 'travel'
    ? validateTravel(raw, brief)
    : validateOutfit(raw, brief)
}
