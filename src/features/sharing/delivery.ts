export function canShareText(text: string) {
  try {
    return (
      typeof navigator.share === 'function' &&
      (navigator.canShare === undefined || navigator.canShare({ text }))
    )
  } catch {
    return false
  }
}

export async function shareText(
  text: string,
): Promise<'shared' | 'cancelled' | 'failed'> {
  try {
    await navigator.share({ text })
    return 'shared'
  } catch (error) {
    return typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      error.name === 'AbortError'
      ? 'cancelled'
      : 'failed'
  }
}

export async function copyText(text: string): Promise<'copied' | 'manual'> {
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'manual'
  }
}
