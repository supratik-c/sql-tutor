import { expect, test } from 'vitest'
import { compileContent } from '../../pipeline/compile-content'
import { createFolder } from './create-folder'

const files = {
  'databases/shop/schema.sql': 'CREATE TABLE item (name text);',
  'databases/shop/data/item.csv': 'name\nCup\n',
  'lessons/01-items/lesson.md': '**Text**',
  'lessons/01-items/lesson.yaml': `
title: Items
database: shop
questions:
  - id: all-items
    tables: [item]
    task: Show \`item\`.
    solution: SELECT * FROM item
    check: { type: result, order_by: [name] }
    hints: [Use \`FROM\`.]
    wrong_answers: [SELECT 1]
`,
}

test('returns the databases and the lessons, with HTML and without the wrong answers', async () => {
  const content = await compileContent(await createFolder(files))
  expect(content).toEqual({
    databases: { shop: { schema: 'CREATE TABLE item (name text);', csvByTable: { item: 'name\nCup\n' } } },
    lessons: [
      {
        name: 'items',
        title: 'Items',
        database: 'shop',
        explanation: expect.stringContaining('<strong>Text</strong>'),
        questions: [
          {
            id: 'all-items',
            tables: ['item'],
            task: expect.stringContaining('<code>item</code>'),
            hints: [expect.stringContaining('<code>FROM</code>')],
            setup: [],
            check: { solution: 'SELECT * FROM item', orderBy: ['name'] },
          },
        ],
      },
    ],
  })
})

test('rejects incorrect content, and names the file', async () => {
  const folder = await createFolder({ ...files, 'lessons/01-items/lesson.yaml': 'title: Items' })
  await expect(compileContent(folder)).rejects.toThrow('lesson.yaml')
})
