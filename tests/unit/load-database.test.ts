import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
import { loadDatabase, runSetup } from '../../src/engine/load-database'

// The start of PGlite needs about 2 seconds.
const TIMEOUT_MS = 30_000

let db: PGlite

beforeAll(async () => {
  db = await PGlite.create()
}, TIMEOUT_MS)

beforeEach(() => db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;'))

afterAll(() => db.close())

test('loads the rows of each table', async () => {
  await loadDatabase(
    db,
    'CREATE TABLE shop (id int PRIMARY KEY); CREATE TABLE item (name text, shop_id int REFERENCES shop);',
    { item: 'name,shop_id\nCup,1\n', shop: 'id\n1\n' },
  )
  const { rows } = await db.query('SELECT name, shop.id FROM item JOIN shop ON shop.id = shop_id')
  expect(rows).toEqual([{ name: 'Cup', id: 1 }])
})

test('rejects a table without CSV data', async () => {
  await expect(loadDatabase(db, 'CREATE TABLE customer (id int);', {})).rejects.toThrow('customer')
})

test('runs the items of a setup in order, and stops at an item that fails', async () => {
  // The items have no semicolon, as in a question file.
  await runSetup(db, ['CREATE TABLE club (name text)', "INSERT INTO club VALUES ('Chess')"])
  expect((await db.query('SELECT name FROM club')).rows).toEqual([{ name: 'Chess' }])

  await expect(runSetup(db, ['SELECT nme', 'DROP TABLE club'])).rejects.toThrow('nme')
  expect((await db.query('SELECT name FROM club')).rows).toHaveLength(1)
})
