import { expect, test } from 'vitest'
import { compareResults, type ResultTable } from '../../src/checker/compare-results'

const MAX_ROWS = 10

function table(columns: string[], ...rows: ResultTable['rows']): ResultTable {
  return { columns, rows }
}

const students = table(['name', 'age'], ['Cem', '19'], ['Ana', '20'], ['Ben', '20'])

test('accepts a different row order and different column names', () => {
  const actual = table(['n', 'a'], ['Ben', '20'], ['Cem', '19'], ['Ana', '20'])
  expect(compareResults(students, actual, { maxRows: MAX_ROWS })).toBeUndefined()
})

test('reports a wrong number of columns', () => {
  const actual = table(['name'], ['Cem'], ['Ana'], ['Ben'])
  expect(compareResults(students, actual, { maxRows: MAX_ROWS })).toEqual({
    problem: 'column-count',
    actual: 1,
    expected: 2,
  })
})

test('reports the first column with a different name and different values', () => {
  const actual = table(['name', 'city'], ['Cem', 'Rome'], ['Ana', 'Oslo'], ['Ben', 'Oslo'])
  expect(compareResults(students, actual, { maxRows: MAX_ROWS })).toEqual({
    problem: 'wrong-column',
    position: 2,
    actual: 'city',
    expected: 'age',
  })
})

test('reports the rows, not a column, if a filter is wrong', () => {
  const actual = table(['name', 'age'], ['Dee', '30'])
  expect(compareResults(students, actual, { maxRows: MAX_ROWS })).toEqual({
    problem: 'wrong-rows',
    missing: { count: 3, rows: students.rows },
    extra: { count: 1, rows: [['Dee', '30']] },
  })
})

test('counts repeated rows', () => {
  const actual = table(['name', 'age'], ...students.rows, ['Ana', '20'])
  expect(compareResults(students, actual, { maxRows: MAX_ROWS })).toMatchObject({
    missing: { count: 0 },
    extra: { count: 1, rows: [['Ana', '20']] },
  })
})

test('separates NULL from text', () => {
  const actual = table(['name'], ['NULL'], [''])
  expect(compareResults(table(['name'], [null], ['']), actual, { maxRows: MAX_ROWS })).toMatchObject({
    missing: { rows: [[null]] },
    extra: { rows: [['NULL']] },
  })
})

test('returns the count of all the different rows, but only the first rows', () => {
  const actual = table(['name', 'age'])
  expect(compareResults(students, actual, { maxRows: 2 })).toMatchObject({
    missing: { count: 3, rows: students.rows.slice(0, 2) },
  })
})

test('accepts rows with equal sort values in any order', () => {
  const actual = table(['name', 'age'], ['Cem', '19'], ['Ben', '20'], ['Ana', '20'])
  expect(compareResults(students, actual, { maxRows: MAX_ROWS, orderBy: ['age'] })).toBeUndefined()
})

test('reports a wrong order, and if it is reversed', () => {
  const reversed = table(['name', 'age'], ['Ana', '20'], ['Ben', '20'], ['Cem', '19'])
  expect(compareResults(students, reversed, { maxRows: MAX_ROWS, orderBy: ['age'] })).toEqual({
    problem: 'wrong-order',
    reversed: true,
  })
  const mixed = table(['name', 'age'], ['Ana', '20'], ['Cem', '19'], ['Ben', '20'])
  expect(compareResults(students, mixed, { maxRows: MAX_ROWS, orderBy: ['age'] })).toEqual({
    problem: 'wrong-order',
    reversed: false,
  })
})

test('rejects an order column that is not in the solution', () => {
  expect(() => compareResults(students, students, { maxRows: MAX_ROWS, orderBy: ['year'] })).toThrow('year')
})
