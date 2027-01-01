import { relative } from 'node:path'
import { expect, test } from 'vitest'
import { readLessons } from '../../pipeline/read-lessons'
import { createFolder } from './create-folder'

const database = { 'databases/shop/schema.sql': '', 'databases/shop/data/item.csv': '' }

const question = (id: string, changes = {}) => ({
  id,
  tables: ['item'],
  task: 'Show the items.',
  solution: `SELECT '${id}'`,
  check: { type: 'result' },
  hints: [],
  wrong_answers: [],
  ...changes,
})

/** The files of one lesson. JSON is also correct YAML. */
const lesson = (folder: string, questions: object[], changes = {}) => ({
  [`lessons/${folder}/lesson.md`]: 'Text',
  [`lessons/${folder}/lesson.yaml`]: JSON.stringify({ title: 'Title', database: 'shop', questions, ...changes }),
})

/** Returns the location of each problem, such as `lessons/01-a/lesson.yaml` or `lessons/01-a/lesson.yaml: question-id`. */
async function findProblems(files: Record<string, string>) {
  const folder = await createFolder(files)
  const { problems } = await readLessons(folder)
  return problems.map(({ file, question }) => relative(folder, file) + (question ? `: ${question}` : '')).sort()
}

test('returns the lessons in the order of their numbers', async () => {
  const folder = await createFolder({
    ...database,
    ...lesson('10-later', [question('c')]),
    ...lesson('2-early', [question('a')]),
  })
  const { lessons, problems } = await readLessons(folder)
  expect(problems).toEqual([])
  expect(lessons.map(({ name }) => name)).toEqual(['early', 'later'])
})

test('the setup of a question contains setup.sql and the earlier solutions', async () => {
  const folder = await createFolder({
    ...database,
    ...lesson('01-first', [question('a'), question('b'), question('c')]),
    'lessons/01-first/setup.sql': 'SELECT 0',
  })
  const { lessons } = await readLessons(folder)
  expect(lessons[0].questions.map(({ setup }) => setup)).toEqual([
    ['SELECT 0'],
    ['SELECT 0', "SELECT 'a'"],
    ['SELECT 0', "SELECT 'a'", "SELECT 'b'"],
  ])
})

test('accepts content without lessons', async () => {
  expect(await findProblems(database)).toEqual([])
})

test('reports unknown files and folders', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', [question('a')]),
    'notes.txt': '',
    'lesson/file.txt': '',
    'lessons/notes.txt': '',
    'lessons/01-first/set-up.sql': '',
    'lessons/01-first/questions/01.yaml': '',
  })
  expect(problems).toEqual([
    'lesson',
    'lessons/01-first/questions',
    'lessons/01-first/set-up.sql',
    'lessons/notes.txt',
    'notes.txt',
  ])
})

test('reports an empty explanation', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', [question('a')]),
    'lessons/01-first/lesson.md': '\n',
  })
  expect(problems).toEqual(['lessons/01-first/lesson.md'])
})

test('reports a missing file and an incorrect folder name', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('first', [question('a')]),
    'lessons/02-second/setup.sql': '',
  })
  expect(problems).toEqual(['lessons/02-second/lesson.md', 'lessons/02-second/lesson.yaml', 'lessons/first'])
})

test('reports two lessons with the same number or the same name', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', [question('a')]),
    ...lesson('1-second', [question('b')]),
    ...lesson('03-first', [question('c')]),
  })
  expect(problems).toEqual(['lessons/03-first', 'lessons/1-second'])
})

test('reports incorrect YAML, and continues with the other lessons', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', []),
    'lessons/01-first/lesson.yaml': 'title: [',
    ...lesson('02-second', [question('a')], { titel: 'Title' }),
  })
  expect(problems).toEqual(['lessons/01-first/lesson.yaml', 'lessons/02-second/lesson.yaml'])
})

test('reports a YAML alias that does not exist', async () => {
  // Markdown for italic text, but YAML reads it as an alias. The package then throws a different type of error.
  const yaml = 'title: Title\ndatabase: shop\nquestions:\n  - *text*\n'
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', []),
    'lessons/01-first/lesson.yaml': yaml,
  })
  expect(problems).toEqual(['lessons/01-first/lesson.yaml'])
})

test('names the question that has an unknown field', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', [question('a'), question('b', { hint: 'Text' })]),
  })
  expect(problems).toEqual(['lessons/01-first/lesson.yaml: b'])
})

test('reports an unknown database, and an unknown table', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', [question('a')], { database: 'shops' }),
    ...lesson('02-second', [question('b'), question('c', { tables: ['item', 'items'] })]),
  })
  expect(problems).toEqual(['lessons/01-first/lesson.yaml', 'lessons/02-second/lesson.yaml: c'])
})

test('reports a lesson that uses a second sample database', async () => {
  const problems = await findProblems({
    ...database,
    'databases/clinic/data/item.csv': '',
    ...lesson('01-first', [question('a')]),
    ...lesson('02-second', [question('b')], { database: 'clinic' }),
  })
  expect(problems).toEqual(['lessons/02-second/lesson.yaml'])
})

test('reports an id that a different lesson also uses', async () => {
  const problems = await findProblems({
    ...database,
    ...lesson('01-first', [question('a')]),
    ...lesson('02-second', [question('b'), question('a')]),
  })
  expect(problems).toEqual(['lessons/02-second/lesson.yaml: a'])
})
