import type { ReactNode } from 'react'
import { QUERY_TIMEOUT_SECONDS } from '../../../config'
import type { RunResult } from '../../../engine/engine'
import type { SubmitResult } from '../../../engine/submit'
import styles from './OutcomeMessage.module.css'
import { ResultTable } from './ResultTable'

export type Outcome =
  | { action: 'run'; result: RunResult }
  | { action: 'submit'; result: SubmitResult | Extract<RunResult, { status: 'restarted' }> }
  | { action: 'reset' }

/** Tells the learner what Run, Submit, or Reset did. The children appear after a correct answer. */
export function OutcomeMessage({ outcome, children }: { outcome: Outcome; children: ReactNode }) {
  if (outcome.action === 'reset') return <p role="status">The database is in its start state again.</p>

  const { result } = outcome
  switch (result.status) {
    case 'correct':
      return (
        <div role="status" data-testid="correct" className={styles.correct}>
          <strong>✓ Correct!</strong>
          {children}
        </div>
      )
    case 'wrong':
      return (
        <p role="status" data-testid="wrong" className={styles.wrong}>
          <strong>✗ Not correct yet.</strong> Select Run to see your result, and compare it with the task.
        </p>
      )
    case 'no-sql':
      return <p role="status">Write a query first.</p>
    case 'no-rows':
      return <p role="status">The SQL ran and returned no rows.</p>
    case 'sql-error':
      return (
        <div role="alert" className={styles.wrong}>
          <strong>The database reports an error:</strong> {result.message}
          {result.position !== undefined && ` (character ${result.position})`}
          {result.hint && <p>{result.hint}</p>}
        </div>
      )
    case 'restarted':
      return (
        <p role="alert" className={styles.wrong}>
          {result.reason === 'time-limit'
            ? `The query ran for longer than ${QUERY_TIMEOUT_SECONDS} seconds.`
            : 'The database had an unexpected error.'}{' '}
          The database restarted, and your changes are lost.
        </p>
      )
    case 'rows':
      return <ResultTable columns={result.columns} rows={result.rows} />
  }
}
