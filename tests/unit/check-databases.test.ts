import { relative } from 'node:path'
import { expect, test } from 'vitest'
import { checkDatabases } from '../../pipeline/check-databases'
import { createFolder } from './create-folder'

// Each start of PGlite needs about 2 seconds.
const TIMEOUT_MS = 30_000

/** Writes the files of one database, and returns the problems with paths relative to that database. */
async function check(files: Record<string, string | Uint8Array>) {
  const folder = await createFolder(
    Object.fromEntries(Object.entries(files).map(([path, content]) => [`shop/${path}`, content])),
  )
  const { problems } = await checkDatabases(folder)
  return problems.map(({ file, message }) => ({ file: relative(`${folder}/shop`, file), message }))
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
