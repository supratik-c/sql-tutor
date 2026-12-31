import { PGlite } from '@electric-sql/pglite'
import pgliteData from '@electric-sql/pglite/pglite.data?url'
import initdbWasm from '@electric-sql/pglite/initdb.wasm?url'
import pgliteWasm from '@electric-sql/pglite/pglite.wasm?url'
import { createCopy, saveSnapshot, type EngineFiles } from './copy-database'
import { loadDatabase } from './load-database'
import { runQuery, type QueryResult } from './run-query'
import { submit, type ResultQuestion, type SubmitResult } from './submit'

export interface StartState {
  schema: string
  /** The keys are the table names. */
  csvByTable: Record<string, string>
}

export type WorkerRequest =
  | { type: 'start'; startState: StartState }
  | { type: 'run'; sql: string }
  | { type: 'submit'; question: ResultQuestion; sql: string; maxRows: number }

export type WorkerAnswer = QueryResult | SubmitResult | { status: 'ready' } | { status: 'failed'; message: string }

let files: EngineFiles
/** The database of the learner. Only Run uses it. */
let db: PGlite
/** The start state. No SQL can change it. */
let snapshot: Blob
/** The database for the next Submit. */
let nextCopy: Promise<PGlite>

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    self.postMessage(await handle(data))
    // The learner does not wait for this. If it fails, the next Submit gets the error.
    if (data.type !== 'run') nextCopy = createCopy(snapshot, files)
  } catch (error) {
    self.postMessage({ status: 'failed', message: String(error) } satisfies WorkerAnswer)
  }
}

async function handle(request: WorkerRequest): Promise<WorkerAnswer> {
  if (request.type === 'run') return runQuery(db, request.sql)
  if (request.type === 'submit') {
    const copy = await nextCopy
    try {
      return await submit(copy, request.question, request.sql, request.maxRows)
    } finally {
      await copy.close()
    }
  }

  // If PGlite downloads these files itself and a download fails, create() never settles.
  const [pgliteWasmModule, initdbWasmModule, fsBundle] = await Promise.all([
    compile(pgliteWasm),
    compile(initdbWasm),
    download(pgliteData),
  ])
  files = { pgliteWasmModule, initdbWasmModule, fsBundle }
  db = await PGlite.create(files)
  await loadDatabase(db, request.startState.schema, request.startState.csvByTable)
  snapshot = await saveSnapshot(db)
  return { status: 'ready' }
}

async function download(url: string): Promise<Blob> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} did not download (status ${response.status}).`)
  return response.blob()
}

function compile(url: string): Promise<WebAssembly.Module> {
  return WebAssembly.compileStreaming(fetch(url))
}
