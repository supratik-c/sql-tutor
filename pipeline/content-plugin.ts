import { resolve, sep } from 'node:path'
import type { Plugin } from 'vite'
import { compileContent } from './compile-content.ts'

const NAME = 'virtual:content'
// Vite uses the first character to show that this is not a file.
const ID = `\0${NAME}`

/** Supplies the content in the folder to the site as the module `virtual:content`. */
export function contentPlugin(contentFolder: string): Plugin {
  const folder = resolve(contentFolder)
  return {
    name: 'content',
    resolveId: (id) => (id === NAME ? ID : undefined),
    async load(id) {
      if (id !== ID) return undefined
      return `export default ${JSON.stringify(await compileContent(folder))}`
    },
    configureServer({ watcher, environments }) {
      watcher.add(folder)
      watcher.on('all', (_event, file) => {
        if (!file.startsWith(folder + sep)) return
        const { moduleGraph, hot } = environments.client
        const module = moduleGraph.getModuleById(ID)
        if (module) moduleGraph.invalidateModule(module)
        hot.send({ type: 'full-reload' })
      })
    },
  }
}
