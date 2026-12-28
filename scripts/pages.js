// GitHub Pages has no rewrite rule. It serves /line from line.html, so every page gets a copy of
// the app under its own name; any other path is answered with 404.html.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'

const routes = readFileSync('src/routes/index.tsx', 'utf8')
const pages = [...routes.matchAll(/path: '\/([\w-]+)'/g)].map(([, name]) => name)
if (!pages.length) throw new Error('No pages were found in src/routes/index.tsx')

for (const name of ['404', ...pages]) copyFileSync('dist/index.html', `dist/${name}.html`)
writeFileSync('dist/.nojekyll', '')
