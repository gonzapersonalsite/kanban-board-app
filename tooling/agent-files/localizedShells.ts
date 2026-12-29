import { buildNotFoundPage } from '../notFoundPage.ts'
import { buildShell, escapeHtml, updateMeta, type BuildShellOptions, type HtmlEdit } from './shell.ts'
import { absoluteUrl, SHELL_LOCALES, type LocalizedShellConfig, type ShellLocale } from './site.ts'
import type { AgentFilesPluginOptions } from './vitePlugin.ts'

const getShellConfig = (locale: ShellLocale): LocalizedShellConfig => {
  const config = SHELL_LOCALES.find((candidate) => candidate.locale === locale)
  if (!config) {
    throw new Error(`agent-files: unknown shell locale "${locale}"`)
  }
  return config
}

const replaceHtmlLang =
  (locale: string): HtmlEdit =>
  (html) => {
    const matches = html.match(/<html\s+lang="[^"]*">/g) ?? []
    if (matches.length !== 1) {
      throw new Error(`agent-files: expected exactly one <html lang>, found ${matches.length}`)
    }

    return html.replace(matches[0], () => `<html lang="${escapeHtml(locale)}">`)
  }

const replaceProgressLabel =
  (label: string): HtmlEdit =>
  (html) => {
    const matches = [...html.matchAll(/<progress\s+aria-label="([^"]*)"\s*><\/progress>/g)]
    if (matches.length !== 1) {
      throw new Error(`agent-files: expected exactly one startup <progress>, found ${matches.length}`)
    }

    return html.replace(matches[0][0], () => `<progress aria-label="${escapeHtml(label)}"></progress>`)
  }

// The shell writes the canonical link of its own address; every shell then names all the locales.
const insertAlternateLinks: HtmlEdit = (html) => {
  const matches = html.match(/<\/head>/g) ?? []
  if (matches.length !== 1) {
    throw new Error(`agent-files: expected exactly one </head>, found ${matches.length}`)
  }

  const links = [
    ...SHELL_LOCALES.map(
      (alternate) =>
        `<link rel="alternate" hreflang="${escapeHtml(alternate.locale)}" href="${escapeHtml(absoluteUrl(alternate.path))}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(absoluteUrl('/'))}" />`,
  ].join('\n    ')

  return html.replace('</head>', () => `  ${links}\n  </head>`)
}

// The title, description and addresses of each locale come from site.ts; the values in
// index.html only serve the dev server.
const shellOptions = (shell: LocalizedShellConfig): BuildShellOptions => ({
  siteName: shell.title,
  siteDescription: shell.description,
  canonicalPath: shell.path,
  extraShellEdits: [
    replaceHtmlLang(shell.locale),
    replaceProgressLabel(shell.loadingLabel),
    updateMeta('property', 'og:locale', () => shell.ogLocale),
    insertAlternateLinks,
  ],
})

export const buildLocalizedShell = (template: string, locale: ShellLocale): string =>
  buildShell(template, shellOptions(getShellConfig(locale)))

// What agentFilesPlugin takes in vite.config.ts: index.html is the Spanish shell, and each other
// locale and the page of an unknown address are more files of the same build.
export const localizedShells: AgentFilesPluginOptions = {
  shell: shellOptions(getShellConfig('es')),
  extraAssets: ({ template, indexHtml }) => [
    ...SHELL_LOCALES.filter((shell) => shell.fileName !== 'index.html').map((shell) => ({
      path: `/${shell.fileName}`,
      contentType: 'text/html; charset=utf-8',
      source: buildLocalizedShell(template, shell.locale),
    })),
    buildNotFoundPage(indexHtml),
  ],
}
