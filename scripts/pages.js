// GitHub Pages has no rewrite rule: it answers an unknown path with 404.html, so a copy of the
// app there is what lets a shared link to an inner page open.
import { copyFileSync, writeFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
writeFileSync('dist/.nojekyll', '')
