import { readFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'dsh-survey-cabling'

export const inject = ['webServer']

const ASSETS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets')

function isLoopbackHostname(hostname: string): boolean {
  return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1' || hostname === '[::1]'
}

function parseHost(raw: string): { hostname: string } | null {
  const input = raw.trim()
  if (input === '') return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `http://${input}`)
    return { hostname: url.hostname }
  } catch {
    return null
  }
}

function networkGuard(req: IncomingMessage): string | null {
  const rawHost = String(req.headers.host ?? '')
  const parsedHost = parseHost(rawHost)
  if (parsedHost === null) return 'forbidden: malformed host'
  if (!isLoopbackHostname(parsedHost.hostname)) return 'forbidden: non-loopback host'
  const origin = req.headers.origin
  if (origin !== undefined) {
    const parsedOrigin = parseHost(origin)
    if (parsedOrigin === null || parsedOrigin.hostname !== parsedHost.hostname) {
      return 'forbidden: cross-origin'
    }
  }
  const secFetchSite = req.headers['sec-fetch-site']
  if (secFetchSite !== undefined && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return 'forbidden: cross-site'
  }
  return null
}

function finishText(res: ServerResponse, statusCode: number, contentType: string, body: string | Buffer): void {
  res.statusCode = statusCode
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-type', contentType)
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(body)
}

export function apply(ctx: {
  effect: (fn: () => () => void) => void
  webServer: {
    register: (route: {
      kind: 'prefix'
      path: string
      handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>
    }) => () => void
  }
}): void {
  ctx.effect(() =>
    ctx.webServer.register({
      kind: 'prefix',
      path: '/api/dsh-survey-cabling',
      handler: async (req: IncomingMessage, res: ServerResponse) => {
        const guard = networkGuard(req)
        if (guard !== null) {
          finishText(res, 403, 'text/plain; charset=utf-8', guard)
          return
        }
        if (req.method !== 'GET') {
          finishText(res, 405, 'text/plain; charset=utf-8', 'method not allowed')
          return
        }

        const rawPath = (req.url ?? '').split('?')[0] ?? ''
        const prefix = '/api/dsh-survey-cabling/'
        const relative = rawPath.startsWith(prefix) ? rawPath.slice(prefix.length) : ''
        const target =
          relative === 'manual.html'
            ? 'manual.html'
            : relative === 'index.html' || relative === ''
              ? 'index.html'
              : null

        if (!target) {
          finishText(res, 404, 'text/plain; charset=utf-8', 'not found')
          return
        }

        try {
          const content = await readFile(path.join(ASSETS_DIR, target))
          finishText(res, 200, 'text/html; charset=utf-8', content)
        } catch {
          finishText(res, 404, 'text/plain; charset=utf-8', 'asset not found')
        }
      },
    }),
  )
}
