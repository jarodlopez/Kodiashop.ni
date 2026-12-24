// Después de compilar: deja en dist/ el manifiesto y los íconos, y enlaza el manifiesto en el HTML.
import {cpSync, readFileSync, writeFileSync} from 'node:fs'

cpSync('static', 'dist/static', {recursive: true})

const file = 'dist/index.html'
let html = readFileSync(file, 'utf8')
html = html.replace(/<link[^>]*rel="manifest"[^>]*>/g, '')
html = html.replace('</head>', '<link rel="manifest" href="/static/manifest.webmanifest"><meta name="theme-color" content="#04153F"></head>')
writeFileSync(file, html)
