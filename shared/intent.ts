import { z } from 'zod'
export const question = z.strictObject({
  text: z
    .string()
    .trim()
    .min(2)
    .max(300)
    .regex(/^[^\p{C}]+$/u),
  language: z.enum(['pt-BR', 'en']),
})
export type Language = z.infer<typeof question>['language']
export const topics = [
  'weather',
  'rain',
  'outfit',
  'activity',
  'travel',
  'follow',
  'clarify',
  'outside',
] as const
export const days = [
  'now',
  'today',
  'tomorrow',
  'afterTomorrow',
  'previous',
  'unclear',
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
] as const
export const intent = z.strictObject({
  topic: z.enum(topics),
  city: z.union([
    z.literal(''),
    z
      .string()
      .min(2)
      .max(80)
      .regex(/^[\p{L}\p{M}][\p{L}\p{M} .’'-]+$/u),
  ]),
  day: z.union([z.enum(days), z.iso.date()]),
  language: question.shape.language,
  casual: z.boolean(),
})
export type Intent = z.infer<typeof intent>
// Only forward place names present in the submitted question.
export function verified(raw: unknown, text: string) {
  const parsed = intent.safeParse(raw)
  if (
    parsed.success &&
    text.toLowerCase().includes(parsed.data.city.toLowerCase())
  )
    return parsed.data
}
