import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildLocalizedShell } from './agent-files/localizedShells.ts'
import { buildNotFoundPage } from './notFoundPage.ts'

// The real template, through the shell the build makes of it.
const SHELL = buildLocalizedShell(readFileSync(join(import.meta.dirname, '..', 'index.html'), 'utf8'), 'es')

const linesOf = (html: string): string[] => html.split('\n').map((line) => line.trim())

describe('buildNotFoundPage', () => {
  it('does_name_no_address_and_ask_not_to_be_indexed_when_the_host_answers_with_it', () => {
    const page = buildNotFoundPage(SHELL)

    expect(page.path).toBe('/404.html')
    expect(page.source).not.toMatch(/rel="canonical"|hreflang=|og:url/)
    expect(page.source.match(/<meta name="robots"[^>]*>/g)).toEqual(['<meta name="robots" content="noindex" />'])
  })

  it('does_keep_the_rest_of_the_shell_so_the_app_starts_and_draws_its_not_found_view', () => {
    const page = buildNotFoundPage(SHELL)

    const removed = linesOf(SHELL).filter((line) => !linesOf(page.source).includes(line))
    const added = linesOf(page.source).filter((line) => !linesOf(SHELL).includes(line))
    expect(removed).toHaveLength(6)
    expect(removed.every((line) => /rel="(canonical|alternate)"|og:url/.test(line))).toBe(true)
    expect(added).toEqual(['<meta name="robots" content="noindex" />'])
  })
})
