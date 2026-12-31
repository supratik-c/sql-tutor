import { useEffect, useState, type ReactNode } from 'react'
import type { Question, SampleDatabase } from '../../../content/site-content'
import type { Engine } from '../../../engine/engine'
import { HintList } from './HintList'
import { openQuestion } from './lesson-engine'
import { OutcomeMessage, type Outcome } from './OutcomeMessage'
import styles from './QuestionPanel.module.css'

/** Shows at most this number of rows of the difference. The page does not show the difference yet. */
const MAX_DIFFERENCE_ROWS = 0

interface Props {
  question: Question
  database: SampleDatabase
  /** The page shows this after a correct answer. */
  children: ReactNode
}

export function QuestionPanel({ question, database, children }: Props) {
  /** `undefined` until the database is in the start state of the question. */
  const [engine, setEngine] = useState<Engine>()
  const [failed, setFailed] = useState(false)
  const [running, setRunning] = useState(false)
  const [sql, setSql] = useState('')
  const [outcome, setOutcome] = useState<Outcome>()

  function showFailure(error: unknown) {
    console.error(error)
    setFailed(true)
  }

  useEffect(() => {
    openQuestion(database, question).then(setEngine, showFailure)
  }, [database, question])

  async function perform(operation: (engine: Engine) => Promise<Outcome>) {
    if (!engine) return
    setRunning(true)
    setOutcome(undefined)
    try {
      setOutcome(await operation(engine))
    } catch (error) {
      showFailure(error)
    } finally {
      setRunning(false)
    }
  }

  const run = () => perform(async (engine) => ({ action: 'run', result: await engine.run(sql) }))
  const submit = () =>
    perform(async (engine) => ({
      action: 'submit',
      result: await engine.submit(question.check, sql, MAX_DIFFERENCE_ROWS),
    }))
  const reset = () =>
    perform(async (engine) => {
      await engine.reset(question.setup)
      return { action: 'reset' }
    })

  const disabled = !engine || running || failed
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: question.task }} />
      <label htmlFor="sql">Your SQL</label>
      <textarea
        id="sql"
        className={styles.editor}
        rows={5}
        spellCheck={false}
        autoCapitalize="off"
        value={sql}
        onChange={(event) => setSql(event.target.value)}
      />
      <div className={styles.buttons}>
        <button data-testid="run" disabled={disabled} onClick={run}>
          Run
        </button>
        <button data-testid="submit" disabled={disabled} onClick={submit}>
          Submit
        </button>
        <button data-testid="reset" disabled={disabled} onClick={reset}>
          Reset
        </button>
      </div>

      {failed ? (
        <p role="alert">The database did not start. Reload the page to try again.</p>
      ) : !engine ? (
        <p role="status">
          The database is not ready yet. You can read the lesson and write your SQL now. If this takes longer than one
          minute, reload the page.
        </p>
      ) : running ? (
        <p role="status">The database works…</p>
      ) : (
        outcome && <OutcomeMessage outcome={outcome}>{children}</OutcomeMessage>
      )}

      <HintList hints={question.hints} solution={question.check.solution} />
    </>
  )
}
