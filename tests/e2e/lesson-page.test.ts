import { expect, test, type Page } from '@playwright/test'

// These tests use the content in tests/fixtures/content/.

// The engine needs about 2 seconds to start, and more on a slow computer.
const START = { timeout: 30_000 }

test.setTimeout(90_000)

const FIRST_LESSON = '/#/lessons/items'

async function write(page: Page, sql: string) {
  await page.getByRole('textbox').fill(sql)
  await expect(page.getByTestId('run')).toBeEnabled(START)
}

async function run(page: Page, sql: string) {
  await write(page, sql)
  await page.getByTestId('run').click()
}

async function submit(page: Page, sql: string) {
  await write(page, sql)
  await page.getByTestId('submit').click()
}

test('opens a lesson from the home page, and continues to the next question and lesson', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Items' }).click()
  await expect(page.getByRole('heading', { name: 'Items' })).toBeVisible()

  await submit(page, 'SELECT name FROM item')
  await expect(page.getByTestId('wrong')).toBeVisible()
  await expect(page.getByTestId('next-question')).toBeHidden()

  await submit(page, 'SELECT * FROM item')
  await expect(page.getByTestId('correct')).toBeVisible()
  await page.getByTestId('next-question').click()
  await expect(page.getByText('Show the names.')).toBeVisible()
  await expect(page.getByRole('textbox')).toHaveValue('')

  await submit(page, 'SELECT name FROM item')
  await page.getByTestId('next-lesson').click()
  await expect(page.getByRole('heading', { name: 'Prices' })).toBeVisible()
  await submit(page, 'SELECT price FROM item')
  await expect(page.getByTestId('correct')).toBeVisible()
})

test('opens a later question without an answer, and returns', async ({ page }) => {
  await page.goto(FIRST_LESSON)
  await page.getByTestId('question-2').click()
  await expect(page.getByText('Show the names.')).toBeVisible()
  await submit(page, 'SELECT name FROM item')
  await expect(page.getByTestId('correct')).toBeVisible()

  await page.getByTestId('question-1').click()
  await expect(page.getByTestId('correct')).toBeHidden()
  await submit(page, 'SELECT name FROM item')
  await expect(page.getByTestId('wrong')).toBeVisible()
})

test('Reset and a different question remove the changes, but Reset keeps the SQL', async ({ page }) => {
  const count = 'SELECT count(*) FROM item'
  await page.goto(FIRST_LESSON)
  await run(page, `DELETE FROM item; ${count}`)
  await expect(page.getByRole('cell', { name: '0', exact: true })).toBeVisible()

  await write(page, count)
  await page.getByTestId('reset').click()
  await expect(page.getByRole('textbox')).toHaveValue(count)
  await run(page, count)
  await expect(page.getByRole('cell', { name: '12', exact: true })).toBeVisible()

  await run(page, `DELETE FROM item; ${count}`)
  await expect(page.getByRole('cell', { name: '0', exact: true })).toBeVisible()
  await page.getByTestId('question-2').click()
  await run(page, count)
  await expect(page.getByRole('cell', { name: '12', exact: true })).toBeVisible()
})

test('shows all the rows of a long result on separate pages', async ({ page }) => {
  await page.goto(FIRST_LESSON)
  await run(page, 'SELECT n FROM generate_series(1, 25) AS n')
  await expect(page.getByRole('cell', { name: '1', exact: true })).toBeVisible()
  await expect(page.getByRole('cell', { name: '25', exact: true })).toBeHidden()

  const next = page.getByTestId('next-rows')
  while (await next.isEnabled()) await next.click()
  await expect(page.getByRole('cell', { name: '25', exact: true })).toBeVisible()
})

test('opens one hint at a time, and then the solution', async ({ page }) => {
  await page.goto(FIRST_LESSON)
  const open = page.getByTestId('open-hint')
  await open.click()
  await expect(page.getByText('First hint')).toBeVisible()
  await expect(page.getByText('Second hint')).toBeHidden()
  await open.click()
  await expect(page.getByText('Second hint')).toBeVisible()
  await expect(page.getByText('SELECT * FROM item')).toBeHidden()
  await open.click()
  await expect(page.getByText('SELECT * FROM item')).toBeVisible()
})

test('shows the not found page for an unknown lesson', async ({ page }) => {
  await page.goto('/#/lessons/unknown')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('textbox')).toBeHidden()
})

test('shows an SQL error', async ({ page }) => {
  await page.goto(FIRST_LESSON)
  await run(page, 'SELECT nme FROM item')
  await expect(page.getByRole('alert')).toContainText('nme')
})

test('shows an error if the engine files do not download', async ({ page }) => {
  await page.route('**/*.wasm', (route) => route.abort())
  await page.goto(FIRST_LESSON)
  await expect(page.getByRole('alert')).toBeVisible()
})

test('stops an endless query, and loads the database again', async ({ page }) => {
  await page.clock.install()
  await page.goto(FIRST_LESSON)
  await run(page, 'WITH RECURSIVE t AS (SELECT 1 AS n UNION ALL SELECT 1 FROM t) SELECT count(*) FROM t')
  await page.clock.fastForward('01:00:00')
  await expect(page.getByRole('alert')).toBeVisible(START)
  await run(page, 'SELECT count(*) FROM item')
  await expect(page.getByRole('cell', { name: '12', exact: true })).toBeVisible()
})
