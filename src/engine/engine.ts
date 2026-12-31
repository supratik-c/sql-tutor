import type { StartState, WorkerAnswer, WorkerRequest } from './engine-worker'
import type { QueryResult } from './run-query'
import type { ResultQuestion, SubmitResult } from './submit'

/** `restarted` means that the database is in the start state again, and that all changes are lost. */
export interface Restarted {
  status: 'restarted'
  reason: 'time-limit' | 'engine-error'
}

export type RunResult = QueryResult | Restarted

/**
 * Wait for the result of an operation before the next call.
 * Each operation rejects if the engine must restart and the new start fails.
 */
export interface Engine {
  /** Runs SQL on the database of the learner. */
  run(sql: string): Promise<RunResult>
  /**
   * Checks an answer on a new copy of the start state. Changes in the database of the learner have no effect.
   * `maxRows` limits the missing rows and the extra rows in the difference.
   */
  submit(question: ResultQuestion, sql: string, maxRows: number): Promise<SubmitResult | Restarted>
}

/** Starts the database in a Web Worker. Rejects if the engine does not start. */
export async function startEngine(startState: StartState, timeLimitMs: number): Promise<Engine> {
  let worker = await startWorker(startState)

  async function send<Answer extends WorkerAnswer>(request: WorkerRequest): Promise<Answer | Restarted> {
    const result = await askWithLimit<Answer>(worker, request, timeLimitMs)
    if (result.status === 'restarted') {
      // PGlite ignores statement_timeout. Only a stop of the worker ends a query.
      worker.terminate()
      worker = await startWorker(startState)
    }
    return result
  }

  return {
    run: (sql) => send<QueryResult>({ type: 'run', sql }),
    submit: (question, sql, maxRows) => send<SubmitResult>({ type: 'submit', question, sql, maxRows }),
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

async function askWithLimit<Answer extends WorkerAnswer>(
  worker: Worker,
  request: WorkerRequest,
  timeLimitMs: number,
): Promise<Answer | Restarted> {
  let timer: number | undefined
  const timeLimit = new Promise<Restarted>((resolve) => {
    timer = window.setTimeout(() => resolve({ status: 'restarted', reason: 'time-limit' }), timeLimitMs)
  })
  try {
    return await Promise.race([ask<Answer>(worker, request), timeLimit])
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
