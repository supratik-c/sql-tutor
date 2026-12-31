type Row = (string | null)[]

/** The values are the text from PostgreSQL, and `null` for `NULL`. */
export interface ResultTable {
  columns: string[]
  rows: Row[]
}

/** `count` includes all the rows, but `rows` contains only the first ones. */
export interface RowList {
  count: number
  rows: Row[]
}

export type Difference =
  | { problem: 'column-count'; actual: number; expected: number }
  /** `position` is the number of the column, and the first column is 1. */
  | { problem: 'wrong-column'; position: number; actual: string; expected: string }
  /** A repeated row is extra if it occurs more times than in the expected result. */
  | { problem: 'wrong-rows'; missing: RowList; extra: RowList }
  | { problem: 'wrong-order'; reversed: boolean }

export interface CompareOptions {
  /** The maximum number of missing rows, and of extra rows, in the difference. */
  maxRows: number
  /** Columns of the expected result. Without them, the row order is not important. */
  orderBy?: string[]
}

/** Returns the first problem in the order of ADR 0010, or `undefined` if the actual result is correct. */
export function compareResults(
  expected: ResultTable,
  actual: ResultTable,
  { maxRows, orderBy = [] }: CompareOptions,
): Difference | undefined {
  if (actual.columns.length !== expected.columns.length) {
    return { problem: 'column-count', actual: actual.columns.length, expected: expected.columns.length }
  }

  const missing = subtractRows(expected.rows, actual.rows)
  const extra = subtractRows(actual.rows, expected.rows)
  if (missing.length > 0 || extra.length > 0) {
    // With the same name, different values come from the wrong rows, for example from a wrong WHERE.
    const wrong = expected.columns.findIndex(
      (name, index) => name !== actual.columns[index] && !hasSameValues(expected.rows, actual.rows, index),
    )
    if (wrong !== -1) {
      return {
        problem: 'wrong-column',
        position: wrong + 1,
        actual: actual.columns[wrong],
        expected: expected.columns[wrong],
      }
    }
    const list = (rows: Row[]): RowList => ({ count: rows.length, rows: rows.slice(0, maxRows) })
    return { problem: 'wrong-rows', missing: list(missing), extra: list(extra) }
  }

  const positions = orderBy.map((name) => {
    const position = expected.columns.indexOf(name)
    if (position === -1) throw new Error(`The solution has no column "${name}" for the order.`)
    return position
  })
  const sortKeys = (rows: Row[]) => rows.map((row) => JSON.stringify(positions.map((position) => row[position])))
  const expectedKeys = sortKeys(expected.rows)
  const actualKeys = sortKeys(actual.rows)
  if (isSameList(expectedKeys, actualKeys)) return undefined
  return { problem: 'wrong-order', reversed: isSameList(expectedKeys, actualKeys.reverse()) }
}

/** Removes each row of `others` one time from `rows`, and returns the remaining rows. */
function subtractRows(rows: Row[], others: Row[]): Row[] {
  const counts = new Map<string, number>()
  for (const row of others) {
    const key = JSON.stringify(row)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return rows.filter((row) => {
    const key = JSON.stringify(row)
    const count = counts.get(key) ?? 0
    if (count > 0) counts.set(key, count - 1)
    return count === 0
  })
}

function hasSameValues(expected: Row[], actual: Row[], column: number): boolean {
  if (expected.length !== actual.length) return false
  const values = (rows: Row[]) => rows.map((row) => [row[column]])
  return subtractRows(values(expected), values(actual)).length === 0
}

function isSameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index])
}
