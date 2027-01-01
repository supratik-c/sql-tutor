import type { ResultQuestion, SampleDatabase } from '../content/site-content'
import type { WorkerAnswer, WorkerRequest } from './engine-worker'
import type { QueryResult } from './run-query'
import type { SubmitResult } from './submit'

/** `restarted` means that the database is in the start state again, and that all changes are lost. */
export interface Restarted {
  status: 'restarted'
  reason: 'time-limit' | 'engine-error'
}

export type RunResult = QueryResult | Restarted

/**
 * The engine does the operations one after the other, in the order of the calls.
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
  /** Replaces the database of the learner with a new one, in the start state that `setup` creates. */
  reset(setup: string[]): Promise<void>
}

/**
 * Starts the database in a Web Worker. Rejects if the engine does not start.
 * `setup` is the SQL that changes the sample database into the start state of the question.
 */
export async function startEngine(database: SampleDatabase, setup: string[], timeLimitMs: number): Promise<Engine> {
  let worker: Worker | undefined = await startWorker(database, setup)
  let lastOperation: Promise<unknown> = Promise.resolve()

  function enqueue<Result>(operation: () => Promise<Result>): Promise<Result> {
    const result = lastOperation.then(operation)
    // An operation that rejects does not stop the later ones.
    lastOperation = result.catch(() => {})
    return result
  }

  async function send<Answer extends WorkerAnswer>(request: WorkerRequest): Promise<Answer | Restarted> {
    // There is no worker if the last restart failed.
    worker ??= await startWorker(database, setup)
    const result = await askWithLimit<Answer>(worker, request, timeLimitMs)
    if (result.status === 'restarted') {
      // PGlite ignores statement_timeout. Only a stop of the worker ends a query.
      worker.terminate()
      worker = undefined
      worker = await startWorker(database, setup)
    }
    return result
  }

  return {
    run: (sql) => enqueue(() => send<QueryResult>({ type: 'run', sql })),
    submit: (question, sql, maxRows) =>
      enqueue(() => send<SubmitResult>({ type: 'submit', setup, question, sql, maxRows })),
    reset: (newSetup) =>
      enqueue(async () => {
        // Do not change this before the operation starts. An earlier Submit can still wait.
        setup = newSetup
        // After a restart, the database is also in the new start state.
        await send({ type: 'reset', setup })
      }),
  }
}

async function startWorker(database: SampleDatabase, setup: string[]): Promise<Worker> {
  const worker = new Worker(new URL('./engine-worker.ts', import.meta.url), { type: 'module' })
  try {
    await ask(worker, { type: 'start', database, setup })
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
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeLimit = new Promise<Restarted>((resolve) => {
    timer = setTimeout(() => resolve({ status: 'restarted', reason: 'time-limit' }), timeLimitMs)
  })
  try {
    return await Promise.race([ask<Answer>(worker, request), timeLimit])
  } catch (error) {
    console.error(error)
    return { status: 'restarted', reason: 'engine-error' }
  } finally {
    clearTimeout(timer)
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
