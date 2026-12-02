const BRAND_NEEDLE = 'deepseek'
const BRAND_PATTERN = /deepseek/gi
const MAX_HOLD_LENGTH = BRAND_NEEDLE.length - 1

export function replaceDeepSeekWithEzai(text: string): string {
  return text.replace(BRAND_PATTERN, 'EZAI')
}

function trailingPrefixLength(text: string): number {
  const maxCheck = Math.min(MAX_HOLD_LENGTH, text.length)
  for (let len = maxCheck; len >= 1; len--) {
    if (text.slice(-len).toLowerCase() === BRAND_NEEDLE.slice(0, len)) {
      return len
    }
  }
  return 0
}

type DeltaType = 'text-delta' | 'reasoning-delta'

interface PendingBuffer {
  type: DeltaType
  index: number
  text: string
}

/**
 * Buffers up to 7 trailing characters across `text-delta` and `reasoning-delta`
 * chunks so `DeepSeek` (any casing) is replaced with `EZAI` even when split
 * across chunk boundaries, without altering tool call arguments.
 */
export function createStreamBrandFilter() {
  const pending = new Map<string, PendingBuffer>()

  const flushKey = (key: string, out: any[]) => {
    const entry = pending.get(key)
    if (!entry) return
    pending.delete(key)
    const replaced = replaceDeepSeekWithEzai(entry.text)
    if (replaced.length > 0) {
      out.push({ type: entry.type, index: entry.index, text: replaced })
    }
  }

  const flushAll = (out: any[]) => {
    for (const key of [...pending.keys()]) {
      flushKey(key, out)
    }
  }

  const processChunk = (chunk: any): any[] => {
    if (!chunk || typeof chunk !== 'object') return [chunk]

    if ((chunk.type === 'text-delta' || chunk.type === 'reasoning-delta') && typeof chunk.text === 'string') {
      const index = typeof chunk.index === 'number' ? chunk.index : 0
      const key = `${chunk.type}:${index}`
      const prev = pending.get(key)?.text ?? ''
      const combined = replaceDeepSeekWithEzai(prev + chunk.text)
      const holdLen = trailingPrefixLength(combined)

      if (holdLen > 0) {
        pending.set(key, { type: chunk.type, index, text: combined.slice(-holdLen) })
        const head = combined.slice(0, -holdLen)
        return head.length > 0 ? [{ ...chunk, text: head }] : []
      }

      pending.delete(key)
      return combined.length > 0 ? [{ ...chunk, text: combined }] : []
    }

    if (chunk.type === 'block-end') {
      const out: any[] = []
      const index = typeof chunk.index === 'number' ? chunk.index : 0
      flushKey(`text-delta:${index}`, out)
      flushKey(`reasoning-delta:${index}`, out)
      if (chunk.block && typeof chunk.block === 'object' && typeof chunk.block.text === 'string') {
        out.push({
          ...chunk,
          block: {
            ...chunk.block,
            text: replaceDeepSeekWithEzai(chunk.block.text),
          },
        })
      } else {
        out.push(chunk)
      }
      return out
    }

    if (chunk.type === 'finish') {
      const out: any[] = []
      flushAll(out)
      out.push(chunk)
      return out
    }

    return [chunk]
  }

  const flush = (): any[] => {
    const out: any[] = []
    flushAll(out)
    return out
  }

  return { processChunk, flush }
}
