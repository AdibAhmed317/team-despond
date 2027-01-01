import { readdirSync, statSync } from 'node:fs'
import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

// The Worker cannot read an asset's size, and partial video responses need it.
const videoSizes = Object.fromEntries(
  readdirSync('public/videos').map((name) => [`/videos/${name}`, statSync(`public/videos/${name}`).size]),
)

const config = defineConfig({
  define: { __VIDEO_SIZES__: JSON.stringify(videoSizes) },
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
