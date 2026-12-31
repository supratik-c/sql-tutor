import type { PGliteInterface } from '@electric-sql/pglite'
import { compareResults, type Difference } from '../checker/compare-results.ts'
import { runQuery, type QueryResult } from './run-query.ts'

/** A question with a `result` check. */
export interface ResultQuestion {
  /** The reference solution. */
  solution: string
  /** Columns of the solution. Without them, the row order is not important. */
  orderBy?: string[]
}

export type SubmitResult =
  | { status: 'correct' }
  | { status: 'wrong'; difference: Difference | { problem: 'changed-table' } }
  | Extract<QueryResult, { status: 'no-sql' | 'sql-error' }>

const READ_ONLY_ERROR = '25006'

/**
 * Checks an answer. The database must be in the start state of the question.
 * The answer can change the database, so do not use the database again.
 * `maxRows` limits the missing rows and the extra rows in the difference.
 */
export async function submit(
  db: PGliteInterface,
  { solution, orderBy }: ResultQuestion,
  sql: string,
  maxRows: number,
): Promise<SubmitResult> {
  // The solution runs first, because the answer can change settings such as search_path.
  const expected = await runQuery(db, solution)
  if (expected.status !== 'rows') {
    const reason = expected.status === 'sql-error' ? expected.message : 'It returns no columns.'
    throw new Error(`The solution is not correct. ${reason}`)
  }

  await db.exec('SET default_transaction_read_only = on')
  const actual = await runQuery(db, sql)
  if (actual.status === 'no-sql') return actual
  if (actual.status === 'sql-error') {
    return actual.code === READ_ONLY_ERROR ? { status: 'wrong', difference: { problem: 'changed-table' } } : actual
  }

  const table = actual.status === 'rows' ? actual : { columns: [], rows: [] }
  const difference = compareResults(expected, table, { maxRows, orderBy })
  return difference ? { status: 'wrong', difference } : { status: 'correct' }
}
