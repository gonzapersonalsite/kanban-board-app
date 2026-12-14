import type { Linter } from 'eslint'

export interface FsdConfigOptions {
  /**
   * The URL of a file at the root of the project, the folder that holds src/ and the tsconfig: both are resolved
   * against it. By default the preset's own URL, since the preset sits at that root; where it is kept in another
   * folder, eslint.config.js passes its own import.meta.url.
   */
  baseUrl?: string | URL
  /**
   * The tsconfig file that declares the alias to "./src/*" in its own compilerOptions.paths, as a path relative
   * to baseUrl: 'tsconfig.app.json' by default. It is read as TypeScript reads it (a byte order mark, comments
   * and trailing commas are fine) and its extends is not followed, so a file that only inherits the alias is
   * not the one to name.
   */
  tsconfigPath?: string
  /** What the lint ignores besides dist and reports, as ESLint's global ignore patterns. */
  extraIgnores?: readonly string[]
  /** Where the projects the product adds to vite.config.ts look for tests, besides DEFAULT_VITEST_TESTS. */
  extraVitestTests?: readonly string[]
  /** The code that may reach the network besides src/shared/api, as glob patterns. */
  allowNetworkIn?: readonly string[]
  /** Blocks that go after the preset's own: the rules the product adds and the exceptions it decides. */
  extraConfigs?: readonly Linter.Config[]
}

export declare const LAYERS: readonly string[]
export declare const SLICED_LAYERS: readonly string[]
export declare const TEST_SUFFIXES: readonly string[]
export declare const DEFAULT_VITEST_TESTS: readonly string[]
export declare function createFsdConfig(options?: FsdConfigOptions): Linter.Config[]
