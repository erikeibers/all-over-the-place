import { z } from 'zod'
import { garments, wardrobe, type Garment } from './outfit'

const temperature = z.number().min(-120).max(100)
const summary = z
  .strictObject({
    min: temperature,
    max: temperature,
    rainChance: z.number().min(0).max(100).nullable(),
  })
  .refine((value) => value.min <= value.max)

export const travelRequest = z
  .strictObject({
    purpose: z.literal('travel'),
    language: z.enum(['pt-BR', 'en']),
    // Limite inclusivo do calendário de 0001-01-01 a 9999-12-31.
    total: z.int().positive().max(3_652_059),
    covered: z.int().min(0).max(7),
    summary: summary.optional(),
  })
  .refine(
    (value) =>
      value.covered <= value.total &&
      (value.covered
        ? value.summary !== undefined
        : value.summary === undefined),
  )
export type TravelBrief = z.infer<typeof travelRequest>

export const basics = [
  'documents',
  'charger',
  'toiletries',
  'underwear',
] as const

export function clothingGroups(weather?: TravelBrief['summary']) {
  if (!weather) return []
  const groups = new Map<Garment, Garment[]>()
  for (const feels of [weather.min, weather.max]) {
    for (const group of wardrobe({
      feels,
      rainChance: weather.rainChance,
      sky: 'unknown',
      wind: null,
      uv: null,
    }))
      groups.set(group[0], group)
  }
  // Uma alternativa do dia quente pode já ser a peça principal do dia frio.
  return [...groups.values()].map((group) =>
    group.filter((id, index) => index === 0 || !groups.has(id)),
  )
}

const travelResponse = z.strictObject({
  items: z
    .array(z.enum([...basics, ...garments]))
    .min(basics.length)
    .max(basics.length + garments.length),
})

export function validateTravel(raw: unknown, brief: TravelBrief) {
  const parsed = travelResponse.safeParse(raw)
  if (!parsed.success) return
  const { items } = parsed.data
  const groups = clothingGroups(brief.summary)
  const allowed = new Set<string>([...basics, ...groups.flat()])
  if (
    items.some((id) => !allowed.has(id)) ||
    new Set(items).size !== items.length ||
    items.length !== basics.length + groups.length ||
    !basics.every((id) => items.includes(id)) ||
    !groups.every((group) => group.some((id) => items.includes(id)))
  )
    return
  return parsed.data
}
