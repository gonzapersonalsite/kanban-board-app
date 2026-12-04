import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(import.meta.dirname, '..')
const config = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as {
  headers: {
    source: string
    headers: { key: string; value: string }[]
  }[]
}

const cacheControlFor = (source: string): string | undefined =>
  config.headers
    .find((rule) => rule.source === source)
    ?.headers.find((header) => header.key.toLowerCase() === 'cache-control')?.value

describe('Vercel cache headers', () => {
  it.each(['/robots.txt', '/sitemap.xml', '/llms.txt'])('sets_a_longer_browser_cache_for_%s', (source) => {
    expect(cacheControlFor(source)).toBe('public, max-age=86400, stale-while-revalidate=86400')
  })

  it('sets_a_longer_browser_cache_for_images_and_icons', () => {
    expect(cacheControlFor('/(.*\\.(ico|svg|png|jpg|jpeg|webp))')).toBe(
      'public, max-age=86400, stale-while-revalidate=86400',
    )
  })

  it.each(['/index.html', '/(en|de)/index.html'])('keeps_html_shells_revalidating_for_%s', (source) => {
    expect(cacheControlFor(source)).toBe('public, max-age=0, must-revalidate')
  })

  it('keeps_hashed_assets_immutable_for_one_year', () => {
    expect(cacheControlFor('/assets/(.*)')).toBe('public, max-age=31536000, s-maxage=31536000, immutable')
  })
})
