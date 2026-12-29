import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { APP_ROUTE_PATHS } from '../src/app/router/model/routePaths.ts'
import { SHELL_LOCALES } from './agent-files/site.ts'
import { routeSourceProblem } from './vercelRouteSource.ts'

const ROOT = join(import.meta.dirname, '..')
const config = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as {
  headers: {
    source: string
    headers: { key: string; value: string }[]
  }[]
  rewrites: { source: string; destination: string }[]
  trailingSlash?: boolean
}

const cacheControlFor = (source: string): string | undefined =>
  config.headers
    .find((rule) => rule.source === source)
    ?.headers.find((header) => header.key.toLowerCase() === 'cache-control')?.value

describe('Vercel routes', () => {
  // A source Vercel cannot read fails the deployment, and production keeps serving the one before.
  it.each([...config.headers, ...config.rewrites].map((rule) => rule.source))(
    'writes_the_source_%s_as_vercel_reads_it',
    (source) => {
      expect(routeSourceProblem(source)).toBeNull()
    },
  )

  // Vercel answers with 404.html and HTTP 404 only what is neither a file nor a rewrite: a rewrite that covers more
  // than the app gives an unknown address a 200, and an address of the app without its own is a 404 on a reload.
  it('rewrites_each_address_of_the_app_to_the_shell_of_its_language_and_no_other_address', () => {
    const addressesOfTheApp = SHELL_LOCALES.flatMap((shell) =>
      APP_ROUTE_PATHS.map((path) => ({
        source: `${shell.path === '/' ? '' : shell.path}/${path}`,
        destination: `/${shell.fileName}`,
      })),
    )

    expect(config.rewrites).toEqual(addressesOfTheApp)
  })

  // A source does not match the same address with a slash at the end, which the app does open.
  it('sends_an_address_with_a_slash_at_the_end_to_the_one_without_it', () => {
    expect(config.trailingSlash).toBe(false)
  })
})

describe('Vercel cache headers', () => {
  it.each(['/robots.txt', '/sitemap.xml', '/llms.txt'])('sets_a_longer_browser_cache_for_%s', (source) => {
    expect(cacheControlFor(source)).toBe('public, max-age=86400, stale-while-revalidate=86400')
  })

  it('sets_a_longer_browser_cache_for_images_and_icons', () => {
    expect(cacheControlFor('/(.*)\\.(ico|svg|png|jpg|jpeg|webp)')).toBe(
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
