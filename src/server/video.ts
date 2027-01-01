// Cloudflare's static assets answer every request with the whole file, but
// Safari (iPhone, iPad, Mac) only plays video from a server that honours Range
// requests. This cuts the requested part out of the asset.

/** Path to byte size, filled in by vite.config.ts: the asset response carries no length. */
declare const __VIDEO_SIZES__: Record<string, number>

export type Assets = { fetch: (request: Request) => Promise<Response> }

/** The byte span asked for; 'invalid' is a 416, undefined means send the whole file. */
export function parseRange(header: string | null, size: number): { start: number; end: number } | 'invalid' | undefined {
  const m = header?.trim().match(/^bytes=(\d*)-(\d*)$/)
  if (!m || (!m[1] && !m[2])) return undefined // none, several ranges, or malformed
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  if (m[1] && m[2] && Number(m[1]) > Number(m[2])) return undefined
  return start >= size ? 'invalid' : { start, end }
}

/** Passes on bytes start..end, then stops reading the source. */
function slice(body: ReadableStream<Uint8Array>, start: number, end: number) {
  const reader = body.getReader()
  let at = 0
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return controller.close()
        const from = Math.max(0, start - at)
        const to = Math.min(value.length, end + 1 - at)
        at += value.length
        if (to > from) controller.enqueue(value.subarray(from, to))
        if (at > end) {
          controller.close()
          return reader.cancel()
        }
        if (to > from) return
      }
    },
    cancel: (reason) => reader.cancel(reason),
  })
}

export async function serveVideo(request: Request, assets: Assets): Promise<Response> {
  const range = request.headers.get('range')
  const whole = await assets.fetch(request)
  const size = __VIDEO_SIZES__[new URL(request.url).pathname]
  const ifRange = request.headers.get('if-range')
  const stale = ifRange !== null && ifRange !== whole.headers.get('etag')
  const part = whole.status === 200 && size && !stale ? parseRange(range, size) : undefined

  const headers = new Headers(whole.headers)
  headers.set('accept-ranges', 'bytes')
  if (!part) return new Response(whole.body, { status: whole.status, headers })

  if (part === 'invalid') {
    await whole.body?.cancel()
    headers.delete('content-length')
    headers.set('content-range', `bytes */${size}`)
    return new Response(null, { status: 416, headers })
  }

  const length = part.end - part.start + 1
  headers.set('content-range', `bytes ${part.start}-${part.end}/${size}`)
  headers.set('content-length', String(length))
  if (!whole.body || request.method === 'HEAD') return new Response(null, { status: 206, headers })

  // Workers only send Content-Length for a stream of declared length.
  const { FixedLengthStream } = globalThis as unknown as {
    FixedLengthStream: new (length: number) => TransformStream<Uint8Array, Uint8Array>
  }
  const fixed = new FixedLengthStream(length)
  // A viewer who seeks or leaves drops the connection; that is not an error.
  slice(whole.body, part.start, part.end).pipeTo(fixed.writable).catch(() => {})
  return new Response(fixed.readable, { status: 206, headers })
}
