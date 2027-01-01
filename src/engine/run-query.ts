import { messages, protocol, type PGliteInterface } from '@electric-sql/pglite'

export type QueryResult =
  | { status: 'rows'; columns: string[]; rows: (string | null)[][] }
  /** The SQL ran, but no statement returned columns. */
  | { status: 'no-rows' }
  /** The text is empty or contains only comments. */
  | { status: 'no-sql' }
  /** `position` is the number of the character in the SQL, and the first character is 1. */
  | { status: 'sql-error'; code?: string; message: string; hint?: string; position?: number }

/**
 * Runs one or more statements. The last statement that returns columns supplies the rows.
 * Rejects if the database stops, for example because a function calls itself without an end.
 */
export async function runQuery(db: PGliteInterface, sql: string): Promise<QueryResult> {
  try {
    // Do not use exec(). It gives no error if the database stops, and it changes a date into a JavaScript date.
    const answer = await db.execProtocolStream(protocol.serialize.query(sql))
    // PostgreSQL always sends this message last. Without it, the results are not complete.
    if (answer.at(-1)?.name !== 'readyForQuery') throw new Error('The database stopped during the query.')
    return readAnswer(answer)
  } catch (error) {
    if (!(error instanceof messages.DatabaseError)) throw error
    // An error inside a transaction blocks all later queries. Without a transaction, this has no effect.
    await db.exec('ROLLBACK')
    return {
      status: 'sql-error',
      code: error.code,
      message: error.message,
      hint: error.hint,
      position: error.position === undefined ? undefined : Number(error.position),
    }
  }
}

function readAnswer(answer: { name: string }[]): QueryResult {
  let table: Extract<QueryResult, { status: 'rows' }> | undefined
  for (const message of answer) {
    // PostgreSQL permits a SELECT without columns. It does not replace an earlier result.
    if (message instanceof messages.RowDescriptionMessage && message.fieldCount > 0) {
      table = { status: 'rows', columns: message.fields.map((field) => field.name), rows: [] }
    } else if (message instanceof messages.DataRowMessage && message.fieldCount > 0) {
      table?.rows.push(message.fields)
    }
  }
  return table ?? { status: answer.some(({ name }) => name === 'commandComplete') ? 'no-rows' : 'no-sql' }
}
