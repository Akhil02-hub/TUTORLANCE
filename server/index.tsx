import { renderToString } from 'react-dom/server'
import express, { type Request, type Response, type NextFunction } from 'express'
import compression from 'compression'
import helmet from 'helmet'
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import { api } from './api'
import { getConfig, imageDir } from './store'
import { Website } from '../src/Website'
import { policyPaths, policyTitles, fill, type PolicyId, type Brand, type Page } from '../src/types'

const app = express()
const root = resolve('dist/client')
const template = readFileSync(join(root, 'index.html'), 'utf8')
const pages = ['/', '/support', ...Object.values(policyPaths)] as string[]
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 1))
app.disable('x-powered-by')
app.use((_req, res, next) => {
  res.locals.nonce = randomBytes(18).toString('base64')
  next()
})
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", (_req, res) => `'nonce-${(res as Response).locals.nonce}'`],
        imgSrc: ["'self'", 'data:', 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'none'"],
        frameAncestors: process.env.SELF_FRAME_ONLY === '1' ? ["'self'"] : null,
        upgradeInsecureRequests: null,
      },
    },
    frameguard: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }),
)
app.use(compression())
app.use('/api', api)
app.use('/assets', express.static(join(root, 'assets'), { index: false, immutable: true, maxAge: '1y' }))
app.use('/brand', express.static(imageDir, { index: false, immutable: true, maxAge: '1y' }))
app.use('/fonts', express.static(join(root, 'fonts'), { index: false, maxAge: '7d' }))
app.use('/images', express.static(join(root, 'images'), { index: false, maxAge: '1d' }))
app.get(['/mark.svg', '/favicon.ico'], (_req, res) => res.sendFile(join(root, 'mark.svg'), { maxAge: '24h' }))
app.get('/index.html', (_req, res) => res.redirect(301, '/'))
const esc = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
const serialize = (obj: unknown) =>
  JSON.stringify(obj).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026')
function siteURL(req: Request, b: Brand) {
  const configured = b.domain || process.env.SITE_URL
  if (configured) return new URL(configured).origin
  const host = req.get('host') || ''
  if (!/^[a-z0-9.-]+(:[0-9]{1,5})?$/i.test(host)) return ''
  return `${host.endsWith('.e2b.app') ? 'https' : req.protocol}://${host}`
}
app.get('/robots.txt', (req, res) => {
  const base = siteURL(req, getConfig().settings.brand)
  res
    .type('text/plain')
    .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`)
})
app.get('/sitemap.xml', (req, res) => {
  const { settings } = getConfig()
  const base = siteURL(req, settings.brand)
  const publicPaths = [
    '/',
    '/support',
    ...Object.entries(policyPaths)
      .filter(([k]) => settings.policies[k as PolicyId].reviewed)
      .map(([, path]) => path),
  ]
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${publicPaths.map((p) => `\n  <url><loc>${esc(base + p)}</loc></url>`).join('')}\n</urlset>`,
    )
})
let cover: { key: string; image: Buffer } | undefined
app.get('/social.png', async (_req, res) => {
  const { brand } = getConfig().settings
  const key = brand.logo + brand.name
  if (!cover || cover.key !== key) {
    const logo = await sharp(brand.logo ? join(imageDir, brand.logo.slice(7)) : join(root, 'mark.svg'))
      .resize(70, 70)
      .png()
      .toBuffer()
    const art =
      Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs>
    <radialGradient id="halo" cx="83%" cy="75%" r="72%"><stop stop-color="#263382"/><stop offset="1" stop-color="#080d1b"/></radialGradient>
    <linearGradient id="glow"><stop stop-color="#50aeff"/><stop offset="1" stop-color="#9773ff"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#halo)"/>
    <g font-family="DejaVu Sans" font-weight="bold" fill="#f8fbff"><text x="162" y="123" font-size="${brand.name.length > 27 ? 31 : 46}" letter-spacing="-2">${esc(brand.name)}</text>
    <text x="80" y="294" font-size="66" letter-spacing="-3">Tutor &amp; institute</text><text x="80" y="374" font-size="66" letter-spacing="-3">management software.</text></g>
    <path d="M-10 628 C235 564 380 712 590 544 S851 670 1016 481 S1179 512 1278 261" fill="none" stroke="url(#glow)" stroke-width="7"/><circle cx="1016" cy="481" r="14" fill="#5572ff" stroke="white" stroke-width="5"/>
    </svg>`)
    cover = {
      key,
      image: await sharp(art)
        .composite([{ input: logo, left: 76, top: 70 }])
        .png()
        .toBuffer(),
    }
  }
  res.type('image/png').set('Cache-Control', 'public, max-age=600').send(cover.image)
})
app.use((req, res) => {
  const path = req.path.replace(/\/+$/, '') || '/'
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end()
  const owner = path === '/admin'
  const missing = !owner && !pages.includes(path)
  const { settings, version } = getConfig()
  const b = settings.brand
  const policyId = Object.keys(policyPaths).find((k) => policyPaths[k as PolicyId] === path) as
    | PolicyId
    | undefined
  const page: Page = { path: missing ? '/404' : path, year: new Date().getFullYear(), settings }
  const name = owner
    ? 'Owner sign-in'
    : missing
      ? 'Page not found'
      : policyId
        ? policyTitles[policyId]
        : path === '/support'
          ? 'Help and Support'
          : ''
  const title = name ? `${name} — ${b.name}` : fill(b.seoTitle, b)
  const description = policyId
    ? `${name} for ${b.name}. ${fill(settings.policies[policyId].text, b).slice(0, 126)}`
    : path === '/support'
      ? `Get assistance with ${b.name}, find answers or send the team a support request.`
      : fill(b.seoDescription, b)
  const base = siteURL(req, b)
  const canonical = base + (missing ? '/' : path)
  const noIndex = missing || owner || (policyId && !settings.policies[policyId].reviewed)
  const nonce = res.locals.nonce
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': base + '/#company',
        name: b.name,
        url: base + '/',
        logo: base + (b.logo || '/mark.svg'),
        sameAs: Object.values(b.socials).filter(Boolean),
        email: b.email || undefined,
        telephone: b.whatsapp || undefined,
      },
      { '@type': 'WebSite', name: b.name, url: base + '/', publisher: { '@id': base + '/#company' } },
      {
        '@type': 'SoftwareApplication',
        name: b.name,
        description: fill(b.seoDescription, b),
        applicationCategory: 'EducationalApplication',
        url: base + '/#software',
        publisher: { '@id': base + '/#company' },
      },
    ],
  }
  const meta = `<title>${esc(title)}</title>
  <link rel="icon" href="${esc(b.logo || '/mark.svg')}" />
  <meta name="description" content="${esc(description)}" />
  ${noIndex ? '<meta name="robots" content="noindex,nofollow" />' : `<link rel="canonical" href="${esc(canonical)}" />`}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${esc(b.name)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(base)}/social.png?v=${version}" />
  <meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  ${path === '/' ? `<script nonce="${nonce}" type="application/ld+json">${serialize(schema)}</script>` : ''}`
  const content = owner ? '' : renderToString(<Website {...page} />)
  // Replace only the original markers; customer text cannot be treated as markup.
  const chunks: Record<string, string> = {
    META: meta,
    APP: content,
    STATE: `<script nonce="${nonce}" type="application/json" id="page-info">${serialize(page)}</script>`,
  }
  const doc = template.replace(/<!--(META|APP|STATE)-->/g, (_s, k) => chunks[k])
  res
    .status(missing ? 404 : 200)
    .type('html')
    .set('Cache-Control', 'private, no-store')
    .send(doc)
})
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  const status = err.status === 413 ? 413 : err.status === 400 ? 400 : 500
  if (status === 500) console.error('Server problem:', err?.code || err?.name)
  const message =
    status === 400
      ? 'Please check the request and try again.'
      : status === 413
        ? 'That upload is too large.'
        : 'Unable to complete your request. Please try again later.'
  if (req.path.startsWith('/api')) return res.status(status).json({ message })
  res.status(status).type('text').send(message)
})
const port = Number(process.env.PORT || 3000)
app.listen(port, '0.0.0.0', () => console.log(`Public website and owner console ready on port ${port}`))
