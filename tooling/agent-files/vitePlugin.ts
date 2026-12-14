import type { Plugin } from 'vite'
import { buildAgentFiles, type AgentFile } from './generate.ts'
import { buildShell, type BuildShellOptions, type HtmlEdit } from './shell.ts'

// template is the HTML the build hands over, before any edit, so a product builds more shells from it
// (buildShell); indexHtml is the shell the build writes as index.html.
export type ExtraAssetsFactory = (context: {
  template: string
  indexHtml: string
  agentFiles: readonly AgentFile[]
}) => readonly AgentFile[]

export interface AgentFilesPluginOptions {
  shell?: BuildShellOptions
  transformShell?: HtmlEdit
  extraAssets?: readonly AgentFile[] | ExtraAssetsFactory
}

// Crawlers and agents read the HTML without running the app: the build writes the social preview
// into index.html and emits the agent files; the dev server serves the same files.
export function agentFilesPlugin(options: AgentFilesPluginOptions = {}): Plugin {
  const { shell, transformShell, extraAssets } = options
  const baseTransform = shell?.transformShell
  const combinedTransform: HtmlEdit | undefined =
    transformShell && baseTransform ? (html) => transformShell(baseTransform(html)) : (transformShell ?? baseTransform)
  const shellOptions: BuildShellOptions = combinedTransform
    ? { ...shell, transformShell: combinedTransform }
    : (shell ?? {})

  return {
    name: 'agent-files',
    enforce: 'post',
    configureServer(server) {
      const staticExtras = Array.isArray(extraAssets) ? extraAssets : []
      const files = new Map([...buildAgentFiles(), ...staticExtras].map((file) => [file.path, file]))

      server.middlewares.use((request, response, next) => {
        const file = files.get((request.url ?? '').split('?')[0])
        if (file === undefined) {
          next()
          return
        }

        response.setHeader('Content-Type', file.contentType)
        response.end(file.source)
      })
    },
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (index === undefined || index.type !== 'asset') {
        throw new Error('agent-files: index.html asset not found in the bundle')
      }

      const template = typeof index.source === 'string' ? index.source : new TextDecoder().decode(index.source)
      const builtIndex = buildShell(template, shellOptions)
      index.source = builtIndex

      const agentFiles = buildAgentFiles()
      const resolvedExtras =
        typeof extraAssets === 'function'
          ? extraAssets({ template, indexHtml: builtIndex, agentFiles })
          : (extraAssets ?? [])

      for (const file of [...agentFiles, ...resolvedExtras]) {
        this.emitFile({ type: 'asset', fileName: file.path.replace(/^\/+/, ''), source: file.source })
      }
    },
  }
}
