import { onTestFinished } from 'vitest'

const SITE = 'https://kanban.example'
const ADDRESS_TAGS = 'link[rel="canonical"], link[rel="alternate"][hreflang], meta[property="og:url"]'

/** The address tags the build writes in the shell of the language whose entry is `entryPath`. */
export const shellAddressTags = (entryPath: string): string[] => [
  `<link rel="canonical" href="${SITE}${entryPath}">`,
  `<link rel="alternate" hreflang="es" href="${SITE}/">`,
  `<link rel="alternate" hreflang="en" href="${SITE}/en">`,
  `<link rel="alternate" hreflang="de" href="${SITE}/de">`,
  `<link rel="alternate" hreflang="x-default" href="${SITE}/">`,
  `<meta property="og:url" content="${SITE}${entryPath}">`,
]

/** Puts them in the document, where a test finds none otherwise, until the test finishes. */
export function addShellAddressTags(entryPath: string): void {
  document.head.insertAdjacentHTML('beforeend', shellAddressTags(entryPath).join(''))
  onTestFinished(() => {
    document.querySelectorAll(ADDRESS_TAGS).forEach((tag) => tag.remove())
  })
}

export const readAddressTags = (): string[] => [...document.querySelectorAll(ADDRESS_TAGS)].map((tag) => tag.outerHTML)
