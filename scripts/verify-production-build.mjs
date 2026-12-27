import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { extname, join, relative, resolve, sep } from 'node:path'
import sharp from 'sharp'
import { CONTACTS, products, sourceInventory } from '../src/data/products.ts'
import { SEO } from '../src/data/seo.ts'

const dist = resolve('dist')
const origin = CONTACTS.origin
const canonical = `${origin}/`
const ogImage = `${origin}/catalog/og-cover.jpg`
const previewBase = 'https://example.github.io/sitedomera/'

async function requireFile(path) {
  const target = resolve(dist, path)
  assert(target.startsWith(`${dist}${sep}`), `Path escapes dist: ${path}`)
  assert((await stat(target)).isFile(), `Missing dist file: ${path}`)
  return target
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((match) => match[0])
}

function attribute(tag, name) {
  return tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`, 'i'))?.[1]
}

function one(items, description) {
  assert.equal(items.length, 1, `Expected one ${description}, found ${items.length}`)
  return items[0]
}

function localPath(ref, base, siteBase = base) {
  const resolved = new URL(ref, base)
  const root = new URL(siteBase)
  assert.equal(resolved.origin, root.origin, `Unexpected asset origin: ${ref}`)
  assert(resolved.pathname.startsWith(root.pathname), `Asset escapes site base: ${ref}`)
  const path = decodeURIComponent(resolved.pathname.slice(root.pathname.length))
  assert(path && !path.split('/').includes('..'), `Invalid local asset path: ${ref}`)
  return path
}

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(path) : [path]
  }))).flat()
}

async function verify() {
  const html = await readFile(await requireFile('index.html'), 'utf8')
  assert(!/__SITE_[A-Z_]+__/.test(html), 'Unresolved site metadata marker')
  assert.equal(attribute(one(tags(html, 'html'), 'html element'), 'lang'), 'ru', 'HTML language mismatch')
  const title = one([...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)], 'title')[1]
  assert.equal(title, SEO.home.title, 'Static title mismatch')

  const links = tags(html, 'link')
  const metas = tags(html, 'meta')
  const namedMeta = (name) => attribute(one(metas.filter((tag) => attribute(tag, 'name') === name), name), 'content')
  assert.equal(namedMeta('description'), SEO.home.description, 'Static description mismatch')
  assert.equal(namedMeta('robots'), 'index, follow', 'Robots meta mismatch')
  const canonicalLink = one(links.filter((tag) => attribute(tag, 'rel') === 'canonical'), 'canonical link')
  assert.equal(attribute(canonicalLink, 'href'), canonical, 'Canonical URL mismatch')
  const meta = (property) => attribute(one(metas.filter((tag) => attribute(tag, 'property') === property), property), 'content')
  assert.equal(meta('og:type'), 'website', 'Open Graph type mismatch')
  assert.equal(meta('og:locale'), 'ru_RU', 'Open Graph locale mismatch')
  assert.equal(meta('og:site_name'), CONTACTS.brand, 'Open Graph site name mismatch')
  assert.equal(meta('og:title'), SEO.home.title, 'Open Graph title mismatch')
  assert.equal(meta('og:description'), SEO.home.description, 'Open Graph description mismatch')
  assert.equal(meta('og:url'), canonical, 'Open Graph URL mismatch')
  assert.equal(meta('og:image'), ogImage, 'Open Graph image URL mismatch')
  const image = await sharp(await requireFile('catalog/og-cover.jpg')).metadata()
  assert.equal(Number(meta('og:image:width')), image.width, 'Open Graph image width mismatch')
  assert.equal(Number(meta('og:image:height')), image.height, 'Open Graph image height mismatch')
  assert.equal(namedMeta('twitter:card'), 'summary_large_image', 'Social card mismatch')
  assert.equal(namedMeta('twitter:title'), SEO.home.title, 'Social title mismatch')
  assert.equal(namedMeta('twitter:description'), SEO.home.description, 'Social description mismatch')
  assert.equal(namedMeta('twitter:image'), ogImage, 'Social image mismatch')

  const jsonLd = one([...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)], 'JSON-LD script')
  const business = JSON.parse(jsonLd[1])
  assert.equal(business.url, canonical, 'JSON-LD URL mismatch')
  assert.equal(business.image, ogImage, 'JSON-LD image URL mismatch')

  const robots = await readFile(await requireFile('robots.txt'), 'utf8')
  const sitemap = await readFile(await requireFile('sitemap.xml'), 'utf8')
  assert(/^User-agent:\s*\*$/mi.test(robots) && /^Allow:\s*\/$/mi.test(robots) &&
    !/^Disallow:/mi.test(robots), 'robots.txt must allow the document and assets')
  assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt sitemap URL mismatch')
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  assert.deepEqual(locations, [canonical], 'Sitemap must list only the served canonical document')

  const assetLinks = links.filter((tag) => ['icon', 'preload', 'modulepreload', 'stylesheet'].includes(attribute(tag, 'rel')))
    .map((tag) => attribute(tag, 'href'))
  const scriptSources = tags(html, 'script').map((tag) => attribute(tag, 'src')).filter(Boolean)
  const localRefs = [...assetLinks, ...scriptSources]
  assert(localRefs.length > 0 && localRefs.every((ref) => ref.startsWith('./')), 'HTML assets must use Vite relative base paths')
  for (const base of [canonical, previewBase]) {
    for (const ref of localRefs) await requireFile(localPath(ref, base))
    await requireFile(localPath('generated/avito-reviews.json', base))
  }

  const fontLink = one(assetLinks.filter((ref) => ref.endsWith('/fonts/fonts.css')), 'font stylesheet')
  const fontCss = await readFile(await requireFile(localPath(fontLink, canonical)), 'utf8')
  const fontUrls = [...fontCss.matchAll(/url\(['"]?([^)'"\s]+\.woff2)['"]?\)/g)].map((match) => match[1])
  assert(fontUrls.length > 0, 'No local font URLs found')
  for (const fontUrl of fontUrls) {
    for (const base of [canonical, previewBase]) {
      const cssUrl = new URL(fontLink, base)
      await requireFile(localPath(fontUrl, cssUrl, base))
    }
  }

  assert.equal(sourceInventory.length, 46, 'Source inventory count mismatch')
  assert(products.length > 0 && new Set(products.map(p => p.id)).size === products.length, 'Missing/duplicate published product IDs')
  for (const p of products) {
    const source = sourceInventory.find(item => item.id === p.id)
    assert(source?.status === 'verified' && source.image === p.image, 'Product lacks verified source/image mapping: ' + p.id)
    assert(Number.isFinite(p.priceRub) && p.priceRub > 0 && p.priceRub === source.priceRub, 'Invalid product price: ' + p.id)
  }
  for (const base of [canonical, previewBase]) {
    await requireFile(localPath('catalog/hero/hero.webp', base))
    await requireFile(localPath('catalog/hero/hero-catalog.webp', base))
    for (const p of products) await requireFile(localPath(p.image, base))
  }

  const avito = JSON.parse(await readFile(await requireFile('generated/avito-reviews.json'), 'utf8'))
  assert(avito?.source === 'avito' && Array.isArray(avito.reviews), 'Invalid Avito snapshot/fallback')

  const blockedParts = new Set(['.git', '.github', 'node_modules', 'src', 'scripts', 'docs', 'fixtures', 'public'])
  const allowedExtensions = new Set(['.html', '.css', '.js', '.json', '.svg', '.jpg', '.jpeg', '.png', '.webp', '.avif', '.woff2', '.txt', '.xml', '.ico', '.webmanifest'])
  const blockedText = /__SITE_[A-Z_]+__|AVITO_CLIENT_SECRET|AVITO_CLIENT_ID|client_secret|access_token|Authorization:\s*Bearer|api\.telegram\.org\/bot|TELEGRAM_BOT_TOKEN|FTP_PASSWORD|SFTP_PASSWORD|-----BEGIN [^-]*PRIVATE KEY-----|sourceMappingURL|\bdomera\.ru\b|\blocalhost\b|\b127\.0\.0\.1\b|(?:[a-z]:[\\/]Users[\\/]|\/home\/[^/\s]+\/|file:\/\/)/i
  const textExtensions = new Set(['.html', '.css', '.js', '.json', '.txt', '.xml', '.svg'])
  const reviewedVideos = new Map([
    ['concept/catalog/materials.mp4', 'ffbae91c0f446b1ff8095b35e5526f257ddc82232cf5a6a80f207161f72ecd6c'],
    ['concept/interiors.mp4', '00dbc487c88be74669c810e2115a5140a5f27ebdb9f6728e76b21e5fedf20366'],
    ['concept/living-reveal.mp4', '11c09a36bbf9b3dc061efcb4d71258d588e0ffb18ea133c0ffa6fecb18dc9e4e'],
    ['concept/montazh/media/video-lighting.mp4', '759afc6efc33a7497ca4684c225f4f77939b3257590dd0a26e066c86224e61c6'],
    ['concept/montazh/media/video-wood.mp4', 'fbbbf9ff38b31cbf03a2d6510f1e025c67138323ac11abf87b6f2f5a30b8b79c'],
    ['concept/showroom/room.mp4', 'a8053f741c78e305c7157dc5c281ef3973ae00d094b87cfd8b4cacf30950ebd6'],
    ['concept/showroom/warehouse-delivery.mp4', '7e111608b341a6aae6facb1eca66bdb74100aa1ec713c794c064ce2ff4799666'],
  ])
  const files = await filesUnder(dist)
  for (const file of files) {
    const path = relative(dist, file).replaceAll('\\', '/')
    const parts = path.toLowerCase().split('/')
    assert(!parts.some((part) => blockedParts.has(part)), `Source/private directory in dist: ${path}`)
    assert(!parts.some((part) => /^\.env(?:\.|$)/.test(part)), `Environment file in dist: ${path}`)
    if (reviewedVideos.has(path)) {
      const digest = createHash('sha256').update(await readFile(file)).digest('hex')
      assert.equal(digest, reviewedVideos.get(path), 'Unreviewed video: ' + path)
    } else {
      assert(allowedExtensions.has(extname(path).toLowerCase()), `Unreviewed file type in dist: ${path}`)
    }
    assert(!/\.map$|\.(?:pem|key|p12|pfx)$/i.test(path), `Source map or key file in dist: ${path}`)
    assert(!/(?:secret|credential|password)/i.test(path), `Private-looking file in dist: ${path}`)
    if (textExtensions.has(extname(path).toLowerCase())) {
      assert(!blockedText.test(await readFile(file, 'utf8')), `Private/config marker in dist: ${path}`)
    }
  }
  assert(!files.some((file) => file.toLowerCase().endsWith(`${sep}cname`)), 'GitHub Pages CNAME must not target production')

  console.log(`Production build verified: ${files.length} files, ${products.length} mapped product images, ${new Set(fontUrls).size} fonts; root and Pages subpath assets resolve.`)
}

verify().catch((error) => {
  console.error(`Production build verification failed: ${error.message}`)
  process.exitCode = 1
})
