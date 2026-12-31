import { beforeEach, expect, test, vi } from 'vitest'
import { startEngine } from '../../src/engine/engine'
import type { WorkerRequest } from '../../src/engine/engine-worker'

const database = { schema: '', csvByTable: {} }
const TIME_LIMIT_MS = 50

/** The requests that the workers received, for example `reset b`. */
let requests: string[]

/** Replaces the browser worker. The setup `broken` fails, and the SQL `endless` never gets an answer. */
class FakeWorker {
  onmessage?: (event: { data: unknown }) => void

  postMessage(request: WorkerRequest) {
    const text = request.type === 'run' ? request.sql : request.setup.join()
    requests.push(`${request.type} ${text}`)
    if (text === 'endless') return
    const data = text === 'broken' ? { status: 'failed', message: text } : { status: 'ready' }
    setTimeout(() => this.onmessage?.({ data }))
  }

  terminate() {
    this.onmessage = undefined
  }
}

beforeEach(() => {
  requests = []
  vi.stubGlobal('Worker', FakeWorker)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

test('restarts with the setup of the last reset', async () => {
  const engine = await startEngine(database, ['a'], TIME_LIMIT_MS)
  await engine.reset(['b'])
  expect(await engine.run('endless')).toEqual({ status: 'restarted', reason: 'time-limit' })
  expect(requests).toEqual(['start a', 'reset b', 'run endless', 'start b'])
})

test('does the operations in the order of the calls, each with its own setup', async () => {
  const engine = await startEngine(database, ['a'], TIME_LIMIT_MS)
  await Promise.all([
    engine.run('endless'),
    engine.submit({ solution: '' }, '', 1),
    engine.reset(['b']),
    engine.submit({ solution: '' }, '', 1),
  ])
  expect(requests).toEqual(['start a', 'run endless', 'start a', 'submit a', 'reset b', 'submit b'])
})

test('starts a new worker for the next operation after a restart that fails', async () => {
  const engine = await startEngine(database, ['a'], TIME_LIMIT_MS)
  await expect(engine.reset(['broken'])).rejects.toThrow('broken')
  requests = []
  await engine.reset(['b'])
  expect(requests).toEqual(['start b', 'reset b'])
})
