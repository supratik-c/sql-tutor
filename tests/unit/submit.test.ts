import { PGlite } from '@electric-sql/pglite'
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from 'vitest'
import type { ResultQuestion } from '../../src/content/site-content'
import { createCopy, saveSnapshot } from '../../src/engine/copy-database'
import { submit } from '../../src/engine/submit'

// The start of PGlite needs about 2 seconds.
const TIMEOUT_MS = 30_000

const question: ResultQuestion = { solution: 'SELECT name FROM student WHERE age = 20' }

let source: PGlite
let snapshot: Blob
let copy: PGlite

beforeAll(async () => {
  source = await PGlite.create()
  await source.exec("CREATE TABLE student (name text, age int); INSERT INTO student VALUES ('Ana', 20), ('Cem', 19);")
  snapshot = await saveSnapshot(source)
}, TIMEOUT_MS)

beforeEach(async () => {
  copy = await createCopy(snapshot)
}, TIMEOUT_MS)

afterEach(() => copy.close())

afterAll(() => source.close())

const submitAnswer = (sql: string) => submit(copy, question, sql, 10)

test('accepts an answer with the same result as the solution', async () => {
  expect(await submitAnswer("SELECT name FROM student WHERE name = 'Ana'")).toEqual({ status: 'correct' })
})

test('returns the difference of a wrong answer', async () => {
  expect(await submitAnswer('SELECT name FROM student')).toEqual({
    status: 'wrong',
    difference: { problem: 'wrong-rows', missing: { count: 0, rows: [] }, extra: { count: 1, rows: [['Cem']] } },
  })
})

test('uses the order of the question', async () => {
  const ordered = { solution: 'SELECT age FROM student ORDER BY age', orderBy: ['age'] }
  expect(await submit(copy, ordered, 'SELECT age FROM student ORDER BY age DESC', 10)).toEqual({
    status: 'wrong',
    difference: { problem: 'wrong-order', reversed: true },
  })
})

test('returns an SQL error, and text without SQL', async () => {
  expect(await submitAnswer('SELECT nme FROM student')).toMatchObject({ status: 'sql-error' })
  expect(await submitAnswer('-- only a comment')).toEqual({ status: 'no-sql' })
})

test('reports an answer that returns no columns', async () => {
  expect(await submitAnswer("SET search_path = 'public'")).toEqual({
    status: 'wrong',
    difference: { problem: 'column-count', actual: 0, expected: 1 },
  })
})

test('reports an answer that changes a table', async () => {
  expect(await submitAnswer('DELETE FROM student WHERE age = 19; SELECT name FROM student')).toEqual({
    status: 'wrong',
    difference: { problem: 'changed-table' },
  })
})

test('calculates the expected result before the answer changes a setting', async () => {
  const sql = "SET search_path = 'other'; SELECT name FROM public.student WHERE age = 20"
  expect(await submitAnswer(sql)).toEqual({ status: 'correct' })
})

test('rejects a question with an incorrect solution', async () => {
  await expect(submit(copy, { solution: 'SELECT nme FROM student' }, 'SELECT 1', 10)).rejects.toThrow('nme')
})

test('a copy and its source do not change each other', async () => {
  const names = async (db: PGlite) => (await db.query('SELECT name FROM student ORDER BY name')).rows
  const start = await names(source)
  await copy.exec('DELETE FROM student')
  expect(await names(source)).toEqual(start)

  await source.exec("INSERT INTO student VALUES ('Dee', 21)")
  const later = await createCopy(snapshot)
  expect(await names(later)).toEqual(start)
  await later.close()
})
