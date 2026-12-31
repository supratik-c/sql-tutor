import { messages, type ParserOptions, type PGliteInterface } from '@electric-sql/pglite'

export type QueryResult =
  | { status: 'rows'; columns: string[]; rows: (string | null)[][] }
  /** The SQL ran, but no statement returned columns. */
  | { status: 'no-rows' }
  /** The text is empty or contains only comments. */
  | { status: 'no-sql' }
  /** `position` is the number of the character in the SQL, and the first character is 1. */
  | { status: 'sql-error'; code?: string; message: string; hint?: string; position?: number }

// The default parsers change a date into a JavaScript date with a time.
// The proxy supplies a parser for each type. The `types` export of PGlite does not include array types.
const textParsers: ParserOptions = new Proxy({}, { get: () => (value: string) => value })

/** Runs one or more statements. The last statement that returns columns supplies the rows. */
export async function runQuery(db: PGliteInterface, sql: string): Promise<QueryResult> {
  try {
    // Rows are lists, because two columns can have the same name.
    const results = await db.exec(sql, { rowMode: 'array', parsers: textParsers })
    const last = results.findLast((result) => result.fields.length > 0)
    if (last) {
      return {
        status: 'rows',
        columns: last.fields.map((field) => field.name),
        rows: last.rows as unknown as (string | null)[][],
      }
    }
    return { status: results.some((result) => result.command) ? 'no-rows' : 'no-sql' }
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
