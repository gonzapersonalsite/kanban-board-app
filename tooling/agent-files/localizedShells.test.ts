import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'
import { buildNotFoundPage } from '../notFoundPage.ts'
import { buildLocalizedShell } from './localizedShells.ts'
import { SHELL_LOCALES, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from './site.ts'

// The real template and the real configuration: taking the locales out of vite.config.ts turns the
// build case red.
const ROOT = join(import.meta.dirname, '..', '..')
const INDEX_HTML = readFileSync(join(ROOT, 'index.html'), 'utf8')
// A cold build of the app: far above what it takes, far below a hang.
const VITE_TIMEOUT_MS = 60_000

const metaContent = (html: string, attribute: 'name' | 'property', name: string): string[] =>
  [...html.matchAll(new RegExp(`<meta\\s+${attribute}="${name}"\\s+content="([^"]*)"`, 'g'))].map((match) => match[1])

const linkHref = (html: string, rel: string, hreflang?: string): string[] => {
  const pattern = hreflang
    ? new RegExp(`<link\\s+rel="${rel}"\\s+hreflang="${hreflang}"\\s+href="([^"]*)"`, 'g')
    : new RegExp(`<link\\s+rel="${rel}"\\s+href="([^"]*)"`, 'g')
  return [...html.matchAll(pattern)].map((match) => match[1])
}

const decode = (source: string | Uint8Array): string =>
  typeof source === 'string' ? source : new TextDecoder().decode(source)

async function buildAssetsInMemory(): Promise<Map<string, string>> {
  const result = await build({
    root: ROOT,
    configFile: join(ROOT, 'vite.config.ts'),
    logLevel: 'silent',
    build: { write: false },
  })
  const assets = new Map<string, string>()
  for (const output of Array.isArray(result) ? result : [result]) {
    if (!('output' in output)) throw new Error('vite build returned a watcher instead of its output')
    for (const chunk of output.output) {
      if (chunk.type === 'asset') assets.set(chunk.fileName, decode(chunk.source))
    }
  }
  return assets
}

describe('buildLocalizedShell', () => {
  it('does_write_the_spanish_default_shell_and_prefixed_english_and_german_shells_from_site_ts', () => {
    const template = INDEX_HTML.replace(/<title>[^<]*<\/title>/, '<title>dev title</title>')
      .replace(/<p class="app-startup-brand">[^<]*<\/p>/, '<p class="app-startup-brand">dev brand</p>')
      .replace(
        /(<meta\s+(?:name="description"|property="og:title"|property="og:description")\s+content=")[^"]*"/g,
        '$1dev value"',
      )

    const esShell = buildLocalizedShell(template, 'es')
    const enShell = buildLocalizedShell(template, 'en')
    const deShell = buildLocalizedShell(template, 'de')
    const esConfig = SHELL_LOCALES.find((shell) => shell.locale === 'es')!
    const enConfig = SHELL_LOCALES.find((shell) => shell.locale === 'en')!
    const deConfig = SHELL_LOCALES.find((shell) => shell.locale === 'de')!

    expect(esShell).toContain('<html lang="es">')
    expect(esShell.match(/<title>[^<]*<\/title>/g)).toEqual([`<title>${esConfig.title}</title>`])
    expect(esShell).toContain(`<p class="app-startup-brand">${esConfig.title}</p>`)
    expect(esShell).toContain(`<progress aria-label="${esConfig.loadingLabel}"></progress>`)
    expect(metaContent(esShell, 'property', 'og:locale')).toEqual(['es_ES'])
    expect(metaContent(esShell, 'property', 'og:title')).toEqual([esConfig.title])
    expect(metaContent(esShell, 'name', 'description')).toEqual([esConfig.description])
    expect(metaContent(esShell, 'property', 'og:description')).toEqual([esConfig.description])
    expect(linkHref(esShell, 'canonical')).toEqual([`${SITE_URL}/`])

    expect(enShell).toContain('<html lang="en">')
    expect(enShell.match(/<title>[^<]*<\/title>/g)).toEqual([`<title>${SITE_NAME}</title>`])
    expect(enShell).toContain(`<p class="app-startup-brand">${SITE_NAME}</p>`)
    expect(enShell).toContain(`<progress aria-label="${enConfig.loadingLabel}"></progress>`)
    expect(metaContent(enShell, 'property', 'og:locale')).toEqual(['en_US'])
    expect(metaContent(enShell, 'property', 'og:title')).toEqual([SITE_NAME])
    expect(metaContent(enShell, 'name', 'description')).toEqual([SITE_DESCRIPTION])
    expect(metaContent(enShell, 'property', 'og:description')).toEqual([SITE_DESCRIPTION])
    expect(metaContent(enShell, 'property', 'og:url')).toEqual([`${SITE_URL}/en`])
    expect(linkHref(enShell, 'canonical')).toEqual([`${SITE_URL}/en`])

    expect(deShell).toContain('<html lang="de">')
    expect(deShell.match(/<title>[^<]*<\/title>/g)).toEqual([`<title>${deConfig.title}</title>`])
    expect(deShell).toContain(`<p class="app-startup-brand">${deConfig.title}</p>`)
    expect(deShell).toContain(`<progress aria-label="${deConfig.loadingLabel}"></progress>`)
    expect(metaContent(deShell, 'property', 'og:locale')).toEqual(['de_DE'])
    expect(metaContent(deShell, 'property', 'og:url')).toEqual([`${SITE_URL}/de`])
    expect(linkHref(deShell, 'canonical')).toEqual([`${SITE_URL}/de`])

    for (const shell of [esShell, enShell, deShell]) {
      expect(linkHref(shell, 'alternate', 'es')).toEqual([`${SITE_URL}/`])
      expect(linkHref(shell, 'alternate', 'en')).toEqual([`${SITE_URL}/en`])
      expect(linkHref(shell, 'alternate', 'de')).toEqual([`${SITE_URL}/de`])
      expect(linkHref(shell, 'alternate', 'x-default')).toEqual([`${SITE_URL}/`])
    }
  })

  it('does_keep_the_tag_that_proves_to_search_console_who_owns_the_site_in_the_shell_of_the_root', () => {
    const shell = buildLocalizedShell(INDEX_HTML, 'es')

    expect(metaContent(shell, 'name', 'google-site-verification')).toEqual([
      'FZCNMW3NoqWjWTIpKodOET-ZUl_Eo0czDqsafB9YJ-I',
    ])
  })

  it('does_refuse_the_template_when_the_language_or_the_startup_label_it_writes_is_missing', () => {
    const withoutLang = INDEX_HTML.replace(/<html\s+lang="[^"]*">/, '<html>')
    const withoutLocale = INDEX_HTML.replace(/<meta property="og:locale"[^>]*>/, '')

    const buildWithoutLang = () => buildLocalizedShell(withoutLang, 'en')
    const buildWithoutLocale = () => buildLocalizedShell(withoutLocale, 'en')

    expect(buildWithoutLang).toThrow(/expected exactly one <html lang>, found 0/)
    expect(buildWithoutLocale).toThrow(/expected exactly one meta og:locale, found 0/)
  })

  it(
    'does_emit_the_shell_of_each_language_and_the_page_of_an_unknown_address_when_the_app_is_built',
    async () => {
      const assets = await buildAssetsInMemory()

      const index = assets.get('index.html') ?? ''
      const enIndex = assets.get('en/index.html') ?? ''
      const deIndex = assets.get('de/index.html') ?? ''
      expect(index).toContain('<html lang="es">')
      expect(enIndex).toContain('<html lang="en">')
      expect(deIndex).toContain('<html lang="de">')
      expect(linkHref(index, 'canonical')).toEqual([`${SITE_URL}/`])
      expect(linkHref(enIndex, 'canonical')).toEqual([`${SITE_URL}/en`])
      expect(linkHref(deIndex, 'canonical')).toEqual([`${SITE_URL}/de`])
      expect(assets.get('404.html')).toBe(buildNotFoundPage(index).source)
    },
    VITE_TIMEOUT_MS,
  )
})
