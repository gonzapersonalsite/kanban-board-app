import { absoluteUrl, VISITOR_ROUTES } from './site.ts'

// Crawling of the public entry routes stays allowed; the visitor addresses are asked to be skipped
// so crawlers neither fetch nor index a board that belongs to one visitor's browser.
const disallow = VISITOR_ROUTES.map((route) => `Disallow: ${route}/`).join('\n')

export const buildRobotsTxt = (): string =>
  `User-agent: *\nAllow: /\n${disallow}\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`
