import { z } from 'zod'

export const outfitRequest = z.strictObject({
  purpose: z.literal('outfit'),
  language: z.enum(['pt-BR', 'en']),
  feels: z.number().min(-120).max(100),
  wind: z.number().min(0).max(500).nullable(),
  uv: z.number().min(0).max(40).nullable(),
  sky: z.enum(['dry', 'rain', 'storm', 'snow', 'unknown']),
  rainChance: z.number().min(0).max(100).nullable(),
})
export type WeatherBrief = z.infer<typeof outfitRequest>

export const garments = [
  'tee',
  'linen',
  'longSleeve',
  'knit',
  'thermal',
  'trousers',
  'jeans',
  'shorts',
  'lightPants',
  'lined',
  'jacket',
  'cardigan',
  'coat',
  'parka',
  'raincoat',
  'boots',
  'sneakers',
  'sandals',
  'umbrella',
  'hat',
  'scarf',
] as const
export type Garment = (typeof garments)[number]
export function wardrobe({
  feels,
  wind,
  uv,
  sky,
  rainChance,
}: Pick<WeatherBrief, 'feels' | 'wind' | 'uv' | 'sky' | 'rainChance'>) {
  const snow = sky === 'snow'
  const wet =
    snow || sky === 'rain' || sky === 'storm' || (rainChance ?? 0) >= 50
  const windy = (wind ?? 0) >= 25
  const layers: Garment[][] = [
    feels < 6
      ? ['thermal']
      : feels < 16
        ? ['knit', 'longSleeve']
        : feels < 22
          ? ['longSleeve', 'tee']
          : ['tee', 'linen'],
    feels < 6
      ? ['lined']
      : feels < 22 || snow
        ? ['trousers', 'jeans']
        : feels < 26
          ? ['lightPants', 'trousers']
          : ['shorts', 'lightPants'],
  ]
  if (snow || feels < 6) layers.push(['parka'])
  else if (feels < 14) layers.push(['coat'])
  else if (wet) layers.push(['raincoat'])
  else if (windy) layers.push(['jacket'])
  else if (feels < 21) layers.push(['cardigan', 'jacket'])
  layers.push(
    wet || feels < 6
      ? ['boots']
      : feels >= 26
        ? ['sneakers', 'sandals']
        : ['sneakers'],
  )
  if (feels < 6) layers.push(['scarf'])
  if (wet && !snow && !windy && sky !== 'storm') layers.push(['umbrella'])
  if (!wet && (uv ?? 0) >= 3) layers.push(['hat'])
  return layers
}

export const outfitResponse = z.strictObject({
  items: z.array(z.enum(garments)).min(3).max(6),
  text: z
    .string()
    .trim()
    .min(12)
    .max(230)
    .regex(/^[\p{L}\p{M} ,.!?'’–-]+$/u)
    .refine((s) => !s.includes('www.')),
})
export type Outfit = z.infer<typeof outfitResponse>
export function validateOutfit(raw: unknown, brief: WeatherBrief) {
  const parsed = outfitResponse.safeParse(raw)
  if (!parsed.success) return
  const options = wardrobe(brief)
  const { items } = parsed.data
  if (
    items.length === options.length &&
    options.every((slot, i) => slot.includes(items[i]))
  )
    return parsed.data
}
