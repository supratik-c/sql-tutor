import { relative } from 'node:path'
import { expect, test } from 'vitest'
import { checkContent } from '../../pipeline/check-content'
import { createFolder } from './create-folder'

// Each start of PGlite needs about 2 seconds, and each answer needs a copy of the database.
const TIMEOUT = { timeout: 60_000 }

const database = {
  'databases/shop/schema.sql': 'CREATE TABLE item (name text, price int);',
  'databases/shop/data/item.csv': 'name,price\nCup,5\nPen,2\n',
}

interface TestQuestion {
  id: string
  solution: string
  check?: object
  wrong_answers?: string[]
}

/** The files of one lesson. JSON is also correct YAML. */
function lesson(folder: string, questions: TestQuestion[], setup?: string): Record<string, string> {
  const complete = questions.map((question) => ({
    tables: ['item'],
    task: 'Show the items.',
    check: { type: 'result' },
    hints: [],
    wrong_answers: [],
    ...question,
  }))
  return {
    [`lessons/${folder}/lesson.md`]: 'Text',
    [`lessons/${folder}/lesson.yaml`]: JSON.stringify({ title: 'Title', database: 'shop', questions: complete }),
    ...(setup !== undefined && { [`lessons/${folder}/setup.sql`]: setup }),
  }
}

/** Returns the file, the question, and the message of each problem. */
async function check(files: Record<string, string>) {
  const folder = await createFolder(files)
  const problems = await checkContent(folder)
  return problems.map(({ file, question, message }) => ({ file: relative(folder, file), question, message }))
}

const withoutMessage = (problems: Awaited<ReturnType<typeof check>>) =>
  problems.map(({ file, question }) => (question ? `${file}: ${question}` : file))

test('accepts a question that needs setup.sql and an earlier solution', TIMEOUT, async () => {
  const questions = [
    { id: 'a', solution: "SET search_path = 'other', 'public'; SELECT name FROM club", wrong_answers: ['SELECT name FROM item'] },
    { id: 'b', solution: "SELECT current_setting('search_path')", wrong_answers: ["SELECT 'public'", 'DELETE FROM club'] },
  ]
  const setup = "CREATE TABLE club (name text); INSERT INTO club VALUES ('Chess');"
  expect(await check({ ...database, ...lesson('01-first', questions, setup) })).toEqual([])
})

test('reports a setup.sql that is not correct', TIMEOUT, async () => {
  const questions = (id: string) => [{ id, solution: 'SELECT name FROM item' }]
  const problems = await check({
    ...database,
    ...lesson('01-error', questions('a'), 'CREATE TABLE item (name text);'),
    ...lesson('02-open', questions('b'), 'BEGIN; CREATE TABLE club (name text);'),
  })
  expect(withoutMessage(problems)).toEqual(['lessons/01-error/setup.sql', 'lessons/02-open/setup.sql'])
  expect(problems[0].message).toContain('"item" already exists')
})

test('reports a solution that is not correct, and skips the rest of the lesson', TIMEOUT, async () => {
  // Without the skip, the second question also causes a problem.
  const later = (id: string) => ({ id, solution: 'SELECT nme FROM item' })
  const problems = await check({
    ...database,
    ...lesson('01-error', [{ id: 'error', solution: 'SELECT nam FROM item' }, later('a')]),
    ...lesson('02-no-columns', [{ id: 'no-columns', solution: 'CREATE TABLE club (name text)' }, later('b')]),
    ...lesson('03-no-rows', [{ id: 'no-rows', solution: 'SELECT name FROM item WHERE price = 9' }, later('c')]),
    ...lesson('04-open', [{ id: 'open', solution: 'BEGIN; SELECT name FROM item' }, later('d')]),
    ...lesson('05-change', [{ id: 'change', solution: 'DELETE FROM item RETURNING name' }, later('e')]),
    ...lesson('06-order', [
      { id: 'order', solution: 'SELECT name FROM item', check: { type: 'result', order_by: ['price'] } },
      later('f'),
    ]),
    ...lesson('07-random', [{ id: 'random', solution: 'SELECT random()' }, later('g')]),
  })
  expect(withoutMessage(problems)).toEqual([
    'lessons/01-error/lesson.yaml: error',
    'lessons/02-no-columns/lesson.yaml: no-columns',
    'lessons/03-no-rows/lesson.yaml: no-rows',
    'lessons/04-open/lesson.yaml: open',
    'lessons/05-change/lesson.yaml: change',
    'lessons/06-order/lesson.yaml: order',
    'lessons/07-random/lesson.yaml: random',
  ])
  expect(problems[0].message).toContain('"nam"')
})

test('reports each wrong answer that passes or never reaches the check', TIMEOUT, async () => {
  const wrong_answers = ['SELECT name FROM item ORDER BY 1', 'SELECT price FROM item', 'SELECT nme FROM item', '-- nothing']
  const problems = await check({
    ...database,
    ...lesson('01-first', [{ id: 'a', solution: 'SELECT name FROM item', wrong_answers }]),
  })
  expect(withoutMessage(problems)).toEqual(Array(3).fill('lessons/01-first/lesson.yaml: a'))
  const reported = wrong_answers.filter((sql) => problems.some(({ message }) => message.includes(sql)))
  expect(reported).toEqual([wrong_answers[0], wrong_answers[2], wrong_answers[3]])
})

test('reports the errors of the databases and of the lesson files together', TIMEOUT, async () => {
  const problems = await check({
    ...database,
    'databases/shop/data/item.csv': 'name,price\nCup,five\n',
    ...lesson('01-first', []),
  })
  expect(withoutMessage(problems)).toEqual(['databases/shop/data/item.csv', 'lessons/01-first/lesson.yaml'])
})
