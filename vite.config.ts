import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Política de seguretat de contingut. Es defineix a l’HTML perquè GitHub Pages no permet capçaleres pròpies. */
function security(portable: boolean, supabase: string): Plugin {
  const remote = supabase ? ` ${new URL(supabase).origin}` : ''
  const policy = [
    "default-src 'none'",
    portable ? "script-src 'unsafe-inline' blob:" : "script-src 'self' blob:",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    `connect-src 'self' data: blob:${remote}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
  return {
    name: 'integratest-html',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => {
        const out = html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
        return portable ? out.replace(/\s*<link rel="(?:icon|apple-touch-icon)"[^>]*>/g, '') : out
      },
    },
    closeBundle() {
      const file = path.resolve('dist-portable/index.html')
      if (!portable || !fs.existsSync(file)) return
      fs.renameSync(file, path.resolve('dist-portable/IntegraTest.html'))
      fs.copyFileSync('public/llicencies.txt', path.resolve('dist-portable/llicencies.txt'))
    },
  }
}

export default defineConfig(({ mode }) => {
  const portable = mode === 'portable'
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: './',
    publicDir: portable ? false : 'public',
    define: {
      __PORTABLE__: JSON.stringify(portable),
      __VERSION__: JSON.stringify(JSON.parse(fs.readFileSync('package.json', 'utf8')).version),
    },
    resolve: {
      alias: [
        // INCLUDE_RECULL=0 exclou les 130 fitxes del recull, pendents de permís de redistribució.
        ...(env.INCLUDE_RECULL === '0' ? [{ find: /^.*\/content\/recull\.json$/, replacement: path.resolve('src/content/recull.empty.json') }] : []),
        ...(portable ? [{ find: 'virtual:pwa-register', replacement: path.resolve('src/app/pwa-stub.ts') }] : []),
        { find: '@', replacement: path.resolve('src') },
      ],
    },
    build: {
      outDir: portable ? 'dist-portable' : 'dist',
      target: 'es2022',
      chunkSizeWarningLimit: 1500,
      ...(portable ? { assetsInlineLimit: 1e8 } : {}),
    },
    plugins: [
      react(),
      tailwindcss(),
      security(portable, env.VITE_GRUP_EN_LINIA === '1' ? env.VITE_SUPABASE_URL || '' : ''),
      portable
        ? viteSingleFile()
        : VitePWA({
            registerType: 'prompt',
            injectRegister: false,
            includeAssets: ['icon-192.png'],
            workbox: {
              globPatterns: ['**/*.{js,mjs,css,html,png,woff2,zip,txt,webmanifest}'],
              maximumFileSizeToCacheInBytes: 6e6,
              cleanupOutdatedCaches: true,
              cacheId: 'integratest3',
            },
            manifest: {
              name: 'IntegraTest · Integració Social',
              short_name: 'IntegraTest',
              description: 'Temari, tests, casos pràctics i recursos socials per estudiar sense connexió.',
              lang: 'ca',
              id: './',
              start_url: './',
              scope: './',
              display: 'standalone',
              theme_color: '#103f38',
              background_color: '#f8f4ea',
              icons: [
                { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
              ],
            },
          }),
    ],
  }
})
