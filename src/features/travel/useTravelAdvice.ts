import { useEffect, useRef, useState } from 'react'
import { travelRequest, validateTravel } from '../../../shared/travel'
import { postAdvice } from '../advice'
import type { Coverage } from './coverage'

export type Suggestion = {
  coverage: string
  status: 'pending' | 'failed' | 'ready'
  items?: string[]
}

export function useTravelAdvice() {
  const active = useRef<AbortController | null>(null)
  const [suggestion, setSuggestion] = useState<Suggestion>()
  useEffect(() => () => active.current?.abort(), [])

  function reset() {
    active.current?.abort()
    setSuggestion(undefined)
  }

  async function generate(coverage: Coverage, language: string) {
    if (import.meta.env.MODE === 'pages') return
    reset()
    const key = JSON.stringify(coverage)
    const parsed = travelRequest.safeParse({
      purpose: 'travel',
      language,
      total: coverage.total,
      covered: coverage.covered.length,
      ...(coverage.summary && { summary: coverage.summary }),
    })
    if (!parsed.success) {
      setSuggestion({ coverage: key, status: 'failed' })
      return
    }
    const controller = new AbortController()
    active.current = controller
    setSuggestion({ coverage: key, status: 'pending' })
    try {
      const output = await postAdvice(parsed.data, controller.signal)
      const result = validateTravel(output, parsed.data)
      if (!result) throw new Error('Invalid travel advice')
      if (!controller.signal.aborted)
        setSuggestion({ coverage: key, status: 'ready', items: result.items })
    } catch {
      if (!controller.signal.aborted)
        setSuggestion({ coverage: key, status: 'failed' })
    }
  }

  return { suggestion, generate, reset }
}
