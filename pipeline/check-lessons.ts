import { join } from 'node:path'
import { messages, type PGlite } from '@electric-sql/pglite'
import { createCopy } from '../src/engine/copy-database.ts'
import { runSetup } from '../src/engine/load-database.ts'
import { runQuery } from '../src/engine/run-query.ts'
import { submit, type SubmitResult } from '../src/engine/submit.ts'
import { describeError, type Problem } from './problem.ts'
import type { SourceLesson, SourceQuestion } from './read-lessons.ts'

const OPEN_TRANSACTION = 'The SQL leaves a transaction open. Add COMMIT, or remove BEGIN.'

/**
 * Runs the SQL of a lesson. The snapshot contains its sample database.
 * The later questions depend on setup.sql and on the earlier solutions. An error there stops the check of the lesson.
 */
export async function checkLesson(lesson: SourceLesson, snapshot: Blob): Promise<Problem[]> {
  const problems: Problem[] = []
  /** Always has the start state of the current question. */
  const db = await createCopy(snapshot)
  try {
    const setupProblem = await runFirstSetup(db, lesson.questions[0].setup)
    if (setupProblem) return [{ file: join(lesson.folder, 'setup.sql'), message: setupProblem }]

    for (const question of lesson.questions) {
      const report = (message: string) =>
        problems.push({ file: join(lesson.folder, 'lesson.yaml'), question: question.id, message })

      const solutionProblem = (await runSolution(db, question)) ?? (await submitSolution(snapshot, question))
      if (solutionProblem) {
        report(`The solution is not correct. ${solutionProblem}`)
        return problems
      }
      for (const sql of question.wrongAnswers) {
        const answerProblem = findAnswerProblem(await submitToCopy(snapshot, question, sql))
        if (answerProblem) report(`${answerProblem}\n  ${sql}`)
      }
    }
  } finally {
    await db.close()
  }
  return problems
}

async function runFirstSetup(db: PGlite, setup: string[]): Promise<string | undefined> {
  try {
    await runSetup(db, setup)
  } catch (error) {
    if (!(error instanceof messages.DatabaseError)) throw error
    return describeError(error)
  }
  return db.isInTransaction() ? OPEN_TRANSACTION : undefined
}

async function runSolution(db: PGlite, { check }: SourceQuestion): Promise<string | undefined> {
  const result = await runQuery(db, check.solution)
  if (result.status === 'sql-error') return result.message
  if (result.status !== 'rows') return 'It returns no columns.'
  // Submit accepts an empty result, but almost any wrong filter then passes.
  if (result.rows.length === 0) return 'It returns no rows.'
  return db.isInTransaction() ? OPEN_TRANSACTION : undefined
}

async function submitSolution(snapshot: Blob, question: SourceQuestion): Promise<string | undefined> {
  let result: SubmitResult
  try {
    result = await submitToCopy(snapshot, question, question.check.solution)
  } catch (error) {
    // For example, a column in order_by is not in the result.
    return String(error)
  }
  if (result.status === 'correct') return undefined
  if (result.status === 'wrong' && result.difference.problem === 'changed-table') return 'It changes a table.'
  return 'It does not give the same result each time.'
}

function findAnswerProblem(result: SubmitResult): string | undefined {
  switch (result.status) {
    case 'wrong':
      return undefined
    case 'correct':
      return 'This wrong answer passes the check:'
    case 'no-sql':
      return 'This wrong answer contains no SQL:'
    case 'sql-error':
      return `This wrong answer never reaches the check, because it causes an SQL error (${result.message}):`
  }
}

/** Does the same as a Submit on the site. */
async function submitToCopy(snapshot: Blob, { setup, check }: SourceQuestion, sql: string): Promise<SubmitResult> {
  const copy = await createCopy(snapshot)
  try {
    await runSetup(copy, setup)
    // The pipeline does not show the rows of the difference.
    return await submit(copy, check, sql, 0)
  } finally {
    await copy.close()
  }
}
