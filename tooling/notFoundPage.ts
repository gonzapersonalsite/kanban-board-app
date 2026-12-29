import type { AgentFile } from './agent-files/generate.ts'

// What the shell says its address is, which an unknown address does not have.
const ADDRESS_TAGS = /\s*<(?:link\s+rel="(?:canonical|alternate)"|meta\s+property="og:url")[^>]*>/g

// The host answers with this file and HTTP 404 an address that is neither a file nor a route of the app: it is the
// shell, so the app starts and draws its not-found view. #unknown-addresses-answer-a-real-404
export const buildNotFoundPage = (indexHtml: string): AgentFile => ({
  path: '/404.html',
  contentType: 'text/html; charset=utf-8',
  source: indexHtml
    .replace(ADDRESS_TAGS, () => '')
    .replace('</head>', () => '  <meta name="robots" content="noindex" />\n  </head>'),
})
