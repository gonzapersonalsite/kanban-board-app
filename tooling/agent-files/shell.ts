import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from './site.ts'

export type HtmlEdit = (html: string) => string

export interface BuildShellOptions {
  siteName?: string
  siteDescription?: string
  canonicalPath?: string
  checkBrand?: boolean
  checkProgress?: boolean
  extraShellEdits?: readonly HtmlEdit[]
  transformShell?: HtmlEdit
}

// Exported, as updateMeta is, for the edits a product adds (extraShellEdits).
export const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// index.html is the only HTML source; the shell is wrong the moment a tag it expects
// disappears or repeats, so every edit refuses anything but one match.
const replaceTitle =
  (title: string): HtmlEdit =>
  (html) => {
    const matches = html.match(/<title>[\s\S]*?<\/title>/g) ?? []
    if (matches.length !== 1) {
      throw new Error(`agent-files: expected exactly one <title>, found ${matches.length}`)
    }

    return html.replace(matches[0], () => `<title>${escapeHtml(title)}</title>`)
  }

const replaceBrand =
  (brand: string): HtmlEdit =>
  (html) => {
    const matches = html.match(/<p class="app-startup-brand">[\s\S]*?<\/p>/g) ?? []
    if (matches.length !== 1) {
      throw new Error(`agent-files: expected exactly one .app-startup-brand, found ${matches.length}`)
    }

    return html.replace(matches[0], () => `<p class="app-startup-brand">${escapeHtml(brand)}</p>`)
  }

const checkStartupProgress: HtmlEdit = (html) => {
  const matches = [...html.matchAll(/<progress\s+aria-label="([^"]*)"\s*><\/progress>/g)]
  if (matches.length !== 1) {
    throw new Error(`agent-files: expected exactly one startup <progress>, found ${matches.length}`)
  }
  if (matches[0][1].trim() === '') {
    throw new Error('agent-files: startup <progress> must have a non-empty aria-label')
  }

  return html
}

export const updateMeta =
  (attribute: 'name' | 'property', name: string, update: (content: string) => string): HtmlEdit =>
  (html) => {
    // Prettier may wrap a long tag over several lines, so the spaces between its parts are any
    // whitespace, and the closing slash is optional.
    const matches = [...html.matchAll(new RegExp(`<meta\\s+${attribute}="${name}"\\s+content="([^"]*)"\\s*/?>`, 'g'))]
    if (matches.length !== 1) {
      throw new Error(`agent-files: expected exactly one meta ${name}, found ${matches.length}`)
    }

    const [tag, content] = matches[0]
    return html.replace(tag, () => `<meta ${attribute}="${name}" content="${escapeHtml(update(content))}" />`)
  }

// index.html names the social image by its path, so the site address has one source (SITE_URL).
const absoluteImagePath =
  (name: string) =>
  (path: string): string => {
    if (!path.startsWith('/')) {
      throw new Error(`agent-files: ${name} must be a root-relative path, found "${path}"`)
    }
    return absoluteUrl(path)
  }

const insertCanonicalLink =
  (canonicalUrl: string): HtmlEdit =>
  (html) => {
    const matches = html.match(/<\/head>/g) ?? []
    if (matches.length !== 1) {
      throw new Error(`agent-files: expected exactly one </head>, found ${matches.length}`)
    }

    return html.replace('</head>', () => `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n  </head>`)
  }

// The title, description and addresses of the preview come from site.ts by default;
// products can override metadata, skip fixed startup checks or append edits via options.
export const buildShell = (template: string, options: BuildShellOptions = {}): string => {
  const {
    siteName = SITE_NAME,
    siteDescription = SITE_DESCRIPTION,
    canonicalPath = '/',
    checkBrand = true,
    checkProgress = true,
    extraShellEdits = [],
    transformShell,
  } = options
  const canonicalUrl = absoluteUrl(canonicalPath)
  const edits: HtmlEdit[] = [
    replaceTitle(siteName),
    ...(checkBrand ? [replaceBrand(siteName)] : []),
    ...(checkProgress ? [checkStartupProgress] : []),
    updateMeta('name', 'description', () => siteDescription),
    updateMeta('property', 'og:title', () => siteName),
    updateMeta('property', 'og:description', () => siteDescription),
    updateMeta('property', 'og:url', () => canonicalUrl),
    updateMeta('property', 'og:image', absoluteImagePath('og:image')),
    updateMeta('name', 'twitter:image', absoluteImagePath('twitter:image')),
    insertCanonicalLink(canonicalUrl),
    ...extraShellEdits,
    ...(transformShell ? [transformShell] : []),
  ]
  return edits.reduce((html, edit) => edit(html), template)
}
