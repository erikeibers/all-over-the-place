import {
  intent,
  verified,
  type Intent,
  type Language,
} from '../../../shared/intent'

const questionStart =
  /^(?:vai|como|qual|que|o que|quando|preciso|posso|devo|quero|me diga|e|will|is|what|when|how|should|can|do|and|tell|give|show|i|write|escreva|conte|explique)\b/i
const topicWords =
  /\b(?:tempo|clima|previsão|temperatura|chov\w*|chuva|amanhã|hoje|agora|roupa\w*|vestir|weather|forecast|temperature|rain\w*|today|tomorrow|wear)\b/iu
export function isQuestion(text: string) {
  return (
    text.includes('?') ||
    (text.includes(' ') &&
      (questionStart.test(text) || topicWords.test(text))) ||
    /^(amanhã|tomorrow|hoje|today)$/i.test(text) ||
    text.length > 80 ||
    text.split(/\s+/).length > 6 ||
    /[^\p{L}\p{M}\d .,\u2019\x27-]/u.test(text)
  )
}
export function localIntent(text: string, language: Language): Intent {
  const clean = text
    .trim()
    .replace(/[?!.]+$/, '')
    .trim()
  const words = clean.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const english =
    /\b(weather|rain\w*|wear|tomorrow|today|how|what|will|can|should|and|trip|travel|running|please|thanks|tell|joke)\b/.test(
      words,
    )
  const lang = english
    ? 'en'
    : /\b(tempo|clima|amanha|hoje|chov\w*|chuva|vestir|roupa\w*|viagem|correr|qual|vai|como|e|obrigad[oa])\b/.test(
          words,
        )
      ? 'pt-BR'
      : language
  const casual = /\b(oi|hey|hi|bora|valeu|thanks|gonna|e ai)\b/.test(words)
  const date = words.match(/\b\d{4}-\d\d-\d\d\b/)?.[0]
  const weekday = [
    'domingo',
    'segunda',
    'terca',
    'quarta',
    'quinta',
    'sexta',
    'sabado',
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ].findIndex((d) => words.includes(d))
  let day = 'previous'
  if (date) day = date
  else if (weekday >= 0)
    day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][weekday % 7]
  else if (
    /\d|ontem|yesterday|week|semana|month|mes que|noite|tonight|afternoon|morning/.test(
      words,
    )
  )
    day = 'unclear'
  else if (/depois de amanha|day after tomorrow/.test(words))
    day = 'afterTomorrow'
  else if (/amanha|tomorrow/.test(words)) day = 'tomorrow'
  else if (/\b(hoje|today)\b/.test(words)) day = 'today'
  else if (/\b(agora|now)\b/.test(words)) day = 'now'
  let topic: Intent['topic'] = 'outside'
  if (
    /\b(roupas?|vestir|usar|casaco|jaqueta|guarda-chuva|wear|clothes|jacket|umbrella|outfit)\b/.test(
      words,
    )
  )
    topic = 'outfit'
  else if (/\b(mala|viajar|viagem|levar|pack|travel|trip)\b/.test(words))
    topic = 'travel'
  else if (
    /\b(correr|caminhar|pedalar|praia|passear|run|running|walk|hiking|bike|beach|outside)\b/.test(
      words,
    )
  )
    topic = 'activity'
  else if (/\b(chov\w*|chuva|rain\w*)\b/.test(words)) topic = 'rain'
  else if (
    /\b(tempo|clima|frio|calor|temperatura|previsao|weather|forecast|temperature|hot|cold|snow|neve|sol|vento|wind)\b/.test(
      words,
    )
  )
    topic = 'weather'
  else if (
    /^(e |and |how about |what about |amanha|tomorrow|hoje|today|agora|now)/.test(
      words,
    ) ||
    (weekday >= 0 && words.split(/\s+/).length <= 2) ||
    date === words
  )
    topic = 'follow'
  const stripped = clean
    .replace(
      /\b(?:depois de amanhã|day after tomorrow|hoje|today|tomorrow|now|agora|amanhã|domingo|segunda|terça|quarta|quinta|sexta|sábado|sunday|monday|tuesday|wednesday|thursday|friday|saturday|(?:on |dia )?\d{4}-\d\d-\d\d)(?:-feira)?(?=$|[ ,])/giu,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim()
  const locationText = stripped.replace(/\s+(em|no|na|on|for|para)$/i, '')
  const city = (
    locationText.match(/(?:^|\s)(?:em|in)\s+([^,]+)/i)?.[1] ??
    locationText.match(
      /(?:^|\s)(?:em|no|na|para|in|for|to|about)\s+([^,]+)/i,
    )?.[1] ??
    ''
  ).trim()
  if (/\s(?:e|and|ou|or)\s/i.test(city)) topic = 'clarify'
  const parsed = intent.safeParse({ topic, day, city, language: lang, casual })
  return parsed.success
    ? parsed.data
    : { topic: 'clarify', day: 'unclear', city: '', language: lang, casual }
}
export async function interpret(
  text: string,
  language: Language,
  signal: AbortSignal,
) {
  const fallback = localIntent(text, language)
  if (import.meta.env.MODE !== 'pages') {
    try {
      const response = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'same-origin',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'origin',
        body: JSON.stringify({ text, language }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(16000)]),
      })
      if (response.ok) {
        const result = verified(await response.json(), text)
        if (result) return { value: result, ai: true }
      }
    } catch {
      signal.throwIfAborted()
    }
  }
  return { value: fallback, ai: false }
}
