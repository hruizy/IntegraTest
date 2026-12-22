// Serveix dist/ sota /IntegraTest/, com fa GitHub Pages. Només per a proves locals.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const root = path.resolve(process.env.ROOT || 'dist')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.zip': 'application/zip', '.webmanifest': 'application/manifest+json' }
const port = Number(process.env.PORT || 4173)
http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (!url.startsWith('/IntegraTest/')) { res.writeHead(404).end(); return }
  const file = path.join(root, url.slice(13) || 'index.html')
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/IntegraTest/`))
