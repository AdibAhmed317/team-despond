import handler from '@tanstack/react-start/server-entry'
import { serveVideo } from '#/server/video'
import type { Assets } from '#/server/video'

// The Worker's entry. wrangler.jsonc sends /videos/* here ahead of the static
// assets; every other asset is served without running the Worker.
export default {
  fetch(request: Request, env: { ASSETS: Assets }) {
    if (new URL(request.url).pathname.startsWith('/videos/')) return serveVideo(request, env.ASSETS)
    return handler.fetch(request)
  },
}
