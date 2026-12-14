/**
 * Vercel reads the `source` of a route of vercel.json with path-to-regexp 6.1.0, not as a RegExp, and a deployment
 * whose vercel.json has a source that library refuses fails before it builds anything. This follows the library's
 * lexer and parser and compiles what each group holds; what Vercel asks of a route beyond its source is not here.
 */

// The kinds of token of the library's lexer, one letter each so that its parser's grammar is a regular expression.
const TEXT = 't'
const NAME = 'n'
const GROUP = 'g'
const MODIFIER = 'm'
const OPEN = 'o'
const CLOSE = 'c'

// What the parser reads: text, a parameter (a name, a group or both) with its modifier, or braces that hold text
// around one parameter, with theirs.
const READABLE = /^(?:t|(?:ng?|g)m?|ot*(?:(?:ng?|g)t*)?cm?)*/

interface Token {
  kind: string
  index: number
}

/** Where the token that opens at `start` ends, or why the library refuses it. */
type End = (source: string, start: number) => number | string

/** Whether the library can compile what a group holds, which it wraps in a group of its own. */
const compiles = (pattern: string): boolean => {
  try {
    RegExp(`(?:${pattern})`)
    return true
  } catch {
    return false
  }
}

const groupEnd: End = (source, start) => {
  if (source[start + 1] === '?') return `the group at ${String(start)} opens with "?"`
  let depth = 1
  let index = start + 1
  while (index < source.length && depth > 0) {
    if (source[index] === '\\') {
      index += 2
    } else {
      if (source[index] === ')') depth -= 1
      if (source[index] === '(') {
        if (source[index + 1] !== '?')
          return `the group at ${String(start)} holds a capturing group at ${String(index)}`
        depth += 1
      }
      index += 1
    }
  }
  if (depth > 0) return `the group at ${String(start)} never closes`
  if (index === start + 2) return `the group at ${String(start)} is empty`
  return compiles(source.slice(start + 1, index - 1))
    ? index
    : `the group at ${String(start)} holds no regular expression`
}

const nameEnd: End = (source, start) => {
  const length = source.slice(start + 1).search(/\W|$/)
  return length === 0 ? `the ":" at ${String(start)} names no parameter` : start + 1 + length
}

const oneCharacter: End = (_source, start) => start + 1

const PLAIN = { kind: TEXT, end: oneCharacter }

const LEXEMES: Partial<Record<string, { kind: string; end: End }>> = {
  '(': { kind: GROUP, end: groupEnd },
  ':': { kind: NAME, end: nameEnd },
  '\\': { kind: TEXT, end: (_source, start) => start + 2 },
  '*': { kind: MODIFIER, end: oneCharacter },
  '+': { kind: MODIFIER, end: oneCharacter },
  '?': { kind: MODIFIER, end: oneCharacter },
  '{': { kind: OPEN, end: oneCharacter },
  '}': { kind: CLOSE, end: oneCharacter },
}

const tokensOf = (source: string): Token[] | string => {
  const tokens: Token[] = []
  let index = 0
  while (index < source.length) {
    const lexeme = LEXEMES[source.charAt(index)] ?? PLAIN
    const end = lexeme.end(source, index)
    if (typeof end === 'string') return end
    tokens.push({ kind: lexeme.kind, index })
    index = end
  }
  return tokens
}

/** Why Vercel refuses a `source`, or null when it reads it. */
export const routeSourceProblem = (source: string): string | null => {
  const tokens = tokensOf(source)
  if (typeof tokens === 'string') return tokens
  const kinds = tokens.map((token) => token.kind).join('')
  const stray = tokens.at(kinds.length - kinds.replace(READABLE, '').length)
  return stray === undefined ? null : `the "${source.charAt(stray.index)}" at ${String(stray.index)} is out of place`
}
