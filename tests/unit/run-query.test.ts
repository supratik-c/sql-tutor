import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { runQuery } from '../../src/engine/run-query'

// The start of PGlite needs about 2 seconds.
const TIMEOUT_MS = 30_000

let db: PGlite

beforeAll(async () => {
  db = await PGlite.create()
}, TIMEOUT_MS)

afterAll(() => db.close())

test('returns values as the text from PostgreSQL, and keeps columns with the same name', async () => {
  const result = await runQuery(db, "SELECT 1.50 AS a, date '2007-03-14' AS a, NULL AS b, '{2007-03-14}'::date[] AS c")
  expect(result).toEqual({
    status: 'rows',
    columns: ['a', 'a', 'b', 'c'],
    rows: [['1.50', '2007-03-14', null, '{2007-03-14}']],
  })
})

test('returns the columns of a result without rows', async () => {
  expect(await runQuery(db, 'SELECT 1 AS a WHERE false')).toEqual({ status: 'rows', columns: ['a'], rows: [] })
})

test('uses the last statement that returns rows', async () => {
  const result = await runQuery(db, 'SELECT 1 AS a; SELECT 2 AS b; CREATE TABLE last_statement (id int);')
  expect(result).toEqual({ status: 'rows', columns: ['b'], rows: [['2']] })
})

test('separates a command without rows from text without SQL', async () => {
  expect(await runQuery(db, 'CREATE TABLE no_rows (id int)')).toEqual({ status: 'no-rows' })
  expect(await runQuery(db, '')).toEqual({ status: 'no-sql' })
  expect(await runQuery(db, '-- only a comment')).toEqual({ status: 'no-sql' })
})

test('returns an SQL error with its code, hint, and position', async () => {
  await db.exec('CREATE TABLE item (name text)')
  expect(await runQuery(db, 'SELECT nme FROM item')).toEqual({
    status: 'sql-error',
    code: '42703',
    message: expect.stringContaining('nme'),
    hint: expect.stringContaining('item.name'),
    position: 8,
  })
})

test('repairs a failed transaction', async () => {
  await runQuery(db, 'BEGIN')
  expect(await runQuery(db, 'SELECT nme')).toMatchObject({ status: 'sql-error' })
  expect(await runQuery(db, 'SELECT 1 AS a')).toMatchObject({ status: 'rows' })
})

test('rejects if the database stops during a query', { timeout: TIMEOUT_MS }, async () => {
  // This recursion stops PGlite, so the test needs its own database.
  const broken = await PGlite.create()
  await broken.exec("CREATE FUNCTION endless(n int) RETURNS int LANGUAGE sql AS 'SELECT endless(n + 1)'")
  await expect(runQuery(broken, 'SELECT 1 AS a; SELECT endless(1)')).rejects.toThrow('stopped')
})
