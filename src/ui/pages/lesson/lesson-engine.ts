import { QUERY_TIMEOUT_SECONDS } from '../../../config'
import type { Question, SampleDatabase } from '../../../content/site-content'
import { startEngine, type Engine } from '../../../engine/engine'

// The engine needs some seconds to start, so it continues to run when the learner leaves the page.
let engine: Promise<Engine> | undefined

/**
 * Creates the start state of a question. Rejects if the engine does not start.
 * All the lessons use the same sample database now. The engine cannot change to a different one.
 */
export async function openQuestion(database: SampleDatabase, { setup }: Question): Promise<Engine> {
  if (!engine) {
    engine = startEngine(database, setup, QUERY_TIMEOUT_SECONDS * 1000)
    return engine
  }
  const started = await engine
  await started.reset(setup)
  return started
}
