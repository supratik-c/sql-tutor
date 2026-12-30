import { PGlite } from '@electric-sql/pglite'
import initdbWasm from '@electric-sql/pglite/initdb.wasm?url'
import pgliteWasm from '@electric-sql/pglite/pglite.wasm?url'
import { loadDatabase } from './load-database'
import { runQuery, type QueryResult } from './run-query'

export interface StartState {
  schema: string
  /** The keys are the table names. */
  csvByTable: Record<string, string>
}

export type WorkerRequest = { type: 'start'; startState: StartState } | { type: 'run'; sql: string }

export type WorkerAnswer = QueryResult | { status: 'ready' } | { status: 'failed'; message: string }

let db: PGlite

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    self.postMessage(await handle(data))
  } catch (error) {
    self.postMessage({ status: 'failed', message: String(error) } satisfies WorkerAnswer)
  }
}

async function handle(request: WorkerRequest): Promise<WorkerAnswer> {
  if (request.type === 'run') return runQuery(db, request.sql)

  // If PGlite downloads these files itself and a download fails, create() never settles.
  const [pgliteWasmModule, initdbWasmModule] = await Promise.all([compile(pgliteWasm), compile(initdbWasm)])
  db = await PGlite.create({ pgliteWasmModule, initdbWasmModule })
  await loadDatabase(db, request.startState.schema, request.startState.csvByTable)
  return { status: 'ready' }
}

function compile(url: string): Promise<WebAssembly.Module> {
  return WebAssembly.compileStreaming(fetch(url))
}
