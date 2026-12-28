import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const siteUrl = process.env.SITE_URL?.replace(/\/+$/, '')

const sitemap = () => {
  // the sitemap needs absolute addresses, so there is none until the site has one
  if (!siteUrl) return

  const __dirname = dirname(fileURLToPath(import.meta.url))
  const app = readFileSync(join(__dirname, '/src/routes/index.tsx'), 'utf8')

  const routes = app.match(/'\/[a-z_-]*'/g)
  const urls = routes.map((route) => route.slice(1, -1))

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls
    .map(
      (url) => `
            <url>
            <loc>${siteUrl}${url}</loc>
            <changefreq>weekly</changefreq>
            <priority>0.8</priority>
            <lastmod>${new Date().toISOString()}</lastmod>
            </url> 
            `,
    )
    .join('\n')}
          </urlset>`
  writeFileSync(join(__dirname, '/public/sitemap.xml'), sitemap)
}

sitemap()

// credit https://blog.redsols.us/blog/how-to-create-a-dynamic-sitemap-in-react/
