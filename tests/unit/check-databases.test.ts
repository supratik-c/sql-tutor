import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { checkDatabases } from '../../pipeline/check-databases'

// Each start of PGlite needs about 2 seconds.
const TIMEOUT_MS = 30_000

let folder: string

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'databases-'))
})

afterEach(() => rm(folder, { recursive: true }))

/** Writes the files of one database, and returns the problems with paths relative to that database. */
async function check(files: Record<string, string | Uint8Array>) {
  const database = join(folder, 'shop')
  for (const [name, content] of Object.entries(files)) {
    await mkdir(dirname(join(database, name)), { recursive: true })
    await writeFile(join(database, name), content)
  }
  const problems = await checkDatabases(folder)
  return problems.map(({ file, message }) => ({ file: file.replace(`${database}/`, ''), message }))
}

test('loads a table after the table that it refers to', { timeout: TIMEOUT_MS }, async () => {
  const problems = await check({
    'schema.sql': 'CREATE TABLE shop (id int PRIMARY KEY); CREATE TABLE item (shop_id int REFERENCES shop);',
    'data/item.csv': 'shop_id\n1\n',
    'data/shop.csv': 'id\n1\n',
  })
  expect(problems).toEqual([])
})

test('reports unknown files and a missing schema', async () => {
  const problems = await check({ 'set-up.sql': '', 'data/notes.txt': '' })
  expect(problems.map(({ file }) => file).sort()).toEqual(['data/notes.txt', 'schema.sql', 'set-up.sql'])
})

test('reports a table without a CSV file, and a CSV file without a table', { timeout: TIMEOUT_MS }, async () => {
  const problems = await check({ 'schema.sql': 'CREATE TABLE item (id int);', 'data/items.csv': 'id\n1\n' })
  expect(problems.map(({ file }) => file).sort()).toEqual(['data/item.csv', 'data/items.csv'])
})

test('reports the line of a date that is not in the order year, month, day', { timeout: TIMEOUT_MS }, async () => {
  const problems = await check({
    'schema.sql': 'CREATE TABLE item (sold date);',
    'data/item.csv': 'sold\n2007-03-14\n04/03/2007\n',
  })
  expect(problems).toEqual([{ file: 'data/item.csv', message: expect.stringContaining('line 3') }])
})

test('reports a CSV file that is not UTF-8', { timeout: TIMEOUT_MS }, async () => {
  const problems = await check({
    'schema.sql': 'CREATE TABLE item (name text);',
    'data/item.csv': Buffer.from('name\nZoë\n', 'latin1'),
  })
  expect(problems.map(({ file }) => file)).toEqual(['data/item.csv'])
})
