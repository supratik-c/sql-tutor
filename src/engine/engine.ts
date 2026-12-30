import type { StartState, WorkerAnswer, WorkerRequest } from './engine-worker'
import type { QueryResult } from './run-query'

/** `restarted` means that the database is in the start state again, and that all changes are lost. */
export type RunResult = QueryResult | { status: 'restarted'; reason: 'time-limit' | 'engine-error' }

export interface Engine {
  /**
   * Runs SQL. Wait for the result before the next call.
   * Rejects if the engine must restart and the new start fails.
   */
  run(sql: string): Promise<RunResult>
}

/** Starts the database in a Web Worker. Rejects if the engine does not start. */
export async function startEngine(startState: StartState, timeLimitMs: number): Promise<Engine> {
  let worker = await startWorker(startState)

  return {
    async run(sql) {
      const result = await runWithLimit(worker, sql, timeLimitMs)
      if (result.status === 'restarted') {
        // PGlite ignores statement_timeout. Only a stop of the worker ends a query.
        worker.terminate()
        worker = await startWorker(startState)
      }
      return result
    },
  }
}

async function startWorker(startState: StartState): Promise<Worker> {
  const worker = new Worker(new URL('./engine-worker.ts', import.meta.url), { type: 'module' })
  try {
    await ask(worker, { type: 'start', startState })
    return worker
  } catch (error) {
    worker.terminate()
    throw error
  }
}

async function runWithLimit(worker: Worker, sql: string, timeLimitMs: number): Promise<RunResult> {
  let timer: number | undefined
  const timeLimit = new Promise<RunResult>((resolve) => {
    timer = window.setTimeout(() => resolve({ status: 'restarted', reason: 'time-limit' }), timeLimitMs)
  })
  try {
    return await Promise.race([ask<QueryResult>(worker, { type: 'run', sql }), timeLimit])
  } catch (error) {
    console.error(error)
    return { status: 'restarted', reason: 'engine-error' }
  } finally {
    window.clearTimeout(timer)
  }
}

/** Sends one request and waits for its answer. Rejects if the worker has an unexpected error. */
function ask<Answer extends WorkerAnswer>(worker: Worker, request: WorkerRequest): Promise<Answer> {
  return new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<WorkerAnswer>) => {
      if (data.status === 'failed') reject(new Error(data.message))
      else resolve(data as Answer)
    }
    // The event has no message if the file of the worker does not download.
    worker.onerror = (event) => reject(new Error(event.message || 'The worker did not load.'))
    worker.postMessage(request)
  })
}
