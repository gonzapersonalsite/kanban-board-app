import { createServer as createHttpServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import {
  build,
  createServer,
  loadConfigFromFile,
  resolveConfig,
  type InlineConfig,
  type Plugin,
  type PluginOption,
} from 'vite'
import { describe, expect, it, onTestFinished } from 'vitest'
import { buildAgentFiles } from './generate.ts'
import { buildShell } from './shell.ts'
import { SITE_URL } from './site.ts'
import { agentFilesPlugin } from './vitePlugin.ts'

// The real configuration: removing the plugin from vite.config.ts turns these cases red.
const ROOT = join(import.meta.dirname, '..', '..')
const CONFIG_FILE = join(ROOT, 'vite.config.ts')
const PRODUCT_CONFIG: InlineConfig = { configFile: CONFIG_FILE }
// A cold build of the app or start of its dev server: far above what either takes, far below a hang.
const VITE_TIMEOUT_MS = 60_000
const REQUEST_TIMEOUT_MS = 5_000
const HTML = 'text/html; charset=utf-8'

const decode = (source: string | Uint8Array): string =>
  typeof source === 'string' ? source : new TextDecoder().decode(source)

async function buildAssetsInMemory(config: InlineConfig = PRODUCT_CONFIG): Promise<Map<string, string>> {
  const result = await build({ ...config, root: ROOT, logLevel: 'silent', build: { ...config.build, write: false } })
  const assets = new Map<string, string>()
  for (const output of Array.isArray(result) ? result : [result]) {
    if (!('output' in output)) throw new Error('vite build returned a watcher instead of its output')
    for (const chunk of output.output) {
      if (chunk.type === 'asset') assets.set(chunk.fileName, decode(chunk.source))
    }
  }
  return assets
}

async function flattenPlugins(option: PluginOption): Promise<{ name: string }[]> {
  const resolved = await option
  if (Array.isArray(resolved)) return (await Promise.all(resolved.map(flattenPlugins))).flat()
  return resolved ? [resolved] : []
}

// The product's configuration with this plugin configured for the case, in its place: an app that needs
// the rest of its vite.config.ts (an alias, the virtual module of another plugin) does not build without it.
async function productConfigWith(agentFiles: Plugin): Promise<InlineConfig> {
  const product = await loadConfigFromFile({ command: 'build', mode: 'production' }, CONFIG_FILE, ROOT, 'silent')
  if (product === null) throw new Error(`vite read no configuration from ${CONFIG_FILE}`)

  const plugins = await flattenPlugins(product.config.plugins)
  return {
    ...product.config,
    configFile: false,
    plugins: plugins.map((plugin) => (plugin.name === agentFiles.name ? agentFiles : plugin)),
  }
}

// What decides whether the app builds: the plugins that run and how an import resolves.
async function whatBuildsTheApp(config: InlineConfig): Promise<{ plugins: string[]; resolve: unknown }> {
  const resolved = await resolveConfig({ ...config, root: ROOT, logLevel: 'silent' }, 'build')
  return { plugins: resolved.plugins.map((plugin) => plugin.name), resolve: resolved.resolve }
}

async function startDevServer(): Promise<string> {
  const vite = await createServer({
    root: ROOT,
    configFile: CONFIG_FILE,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  })
  onTestFinished(() => vite.close())
  const http = createHttpServer(vite.middlewares)
  await new Promise<void>((resolve) => http.listen(0, '127.0.0.1', resolve))
  onTestFinished(() => new Promise<void>((resolve) => http.close(() => resolve())))
  return `http://127.0.0.1:${(http.address() as AddressInfo).port}`
}

describe('agentFilesPlugin in vite.config.ts', () => {
  it(
    'does_emit_the_agent_files_and_the_absolute_preview_when_the_app_is_built',
    async () => {
      const files = buildAgentFiles()

      const assets = await buildAssetsInMemory()

      for (const file of files) {
        expect(assets.get(file.path.slice(1)), file.path).toBe(file.source)
      }
      const index = assets.get('index.html') ?? ''
      for (const name of ['og:url', 'og:image', 'twitter:image']) {
        const address = new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(index)?.[1]
        expect(address?.startsWith(`${SITE_URL}/`), name).toBe(true)
      }
    },
    VITE_TIMEOUT_MS,
  )

  it(
    'does_serve_each_agent_file_with_its_content_type_when_the_dev_server_runs',
    async () => {
      const origin = await startDevServer()

      const responses = await Promise.all(
        buildAgentFiles().map(async (file) => {
          // A query string names the same file.
          const response = await fetch(`${origin}${file.path}?v=1`, {
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          })
          return {
            file,
            status: response.status,
            type: response.headers.get('content-type'),
            body: await response.text(),
          }
        }),
      )

      for (const { file, status, type, body } of responses) {
        expect({ status, type, body }, file.path).toEqual({ status: 200, type: file.contentType, body: file.source })
      }
    },
    VITE_TIMEOUT_MS,
  )

  it(
    'does_emit_extra_assets_and_apply_transform_shell_through_plugin_options',
    async () => {
      const config = await productConfigWith(
        agentFilesPlugin({
          transformShell: (html) => `${html}<!-- custom-shell -->`,
          extraAssets: ({ template, indexHtml }) => [
            { path: '/extra-asset.html', contentType: HTML, source: indexHtml },
            // Another shell of the same build: the shell refuses an HTML it has already written.
            {
              path: '/extra/shell.html',
              contentType: HTML,
              source: buildShell(template, { canonicalPath: '/extra/' }),
            },
          ],
        }),
      )

      const assets = await buildAssetsInMemory(config)

      const index = assets.get('index.html') ?? ''
      expect(index.endsWith('<!-- custom-shell -->')).toBe(true)
      expect(assets.get('extra-asset.html')).toBe(index)
      expect(assets.get('extra/shell.html')).toContain(`<link rel="canonical" href="${SITE_URL}/extra/" />`)
    },
    VITE_TIMEOUT_MS,
  )

  it(
    'does_build_with_the_rest_of_the_products_configuration_when_a_case_configures_the_plugin',
    async () => {
      const config = await productConfigWith(agentFilesPlugin({ transformShell: (html) => html }))

      expect(await whatBuildsTheApp(config)).toEqual(await whatBuildsTheApp(PRODUCT_CONFIG))
    },
    VITE_TIMEOUT_MS,
  )
})
