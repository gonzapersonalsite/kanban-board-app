import { describe, expect, it } from 'vitest'
import { routeSourceProblem } from './vercelRouteSource.ts'

describe('routeSourceProblem', () => {
  it.each([
    ['/(.*\\.(ico|svg))', 'the group at 1 holds a capturing group at 6'],
    ['/feedback/(?!general)', 'the group at 10 opens with "?"'],
    ['/assets/(.*', 'the group at 8 never closes'],
    ['/assets/(.*\\)', 'the group at 8 never closes'],
    ['/assets/()', 'the group at 8 is empty'],
    ['/assets/(*)', 'the group at 8 holds no regular expression'],
    ['/assets/.*', 'the "*" at 9 is out of place'],
    ['/assets/:', 'the ":" at 8 names no parameter'],
    ['/assets/:-file', 'the ":" at 8 names no parameter'],
    ['/assets/{-:file', 'the "{" at 8 is out of place'],
    ['/assets/{:file:other}', 'the "{" at 8 is out of place'],
    ['/assets/:file}', 'the "}" at 13 is out of place'],
    ['/:file+*', 'the "*" at 7 is out of place'],
  ])('refuses_%s', (source, problem) => {
    expect(routeSourceProblem(source)).toBe(problem)
  })

  it.each([
    '',
    '/index.html',
    '/assets/(.*)',
    '/(en|de)/index.html',
    '/(.*)\\.(ico|svg)',
    '/feedback/((?!general).*)',
    '/en/:path*',
    '/:locale(en|de)?/board',
    '/:first_1:second(\\d+)+',
    '/files{/:name}?',
    '/files{-:name(\\w+)-end}*',
    '/files{/static}',
    '/literal\\(parenthesis',
    '/trailing\\',
    '/escaped\\*',
  ])('reads_%s', (source) => {
    expect(routeSourceProblem(source)).toBeNull()
  })
})
