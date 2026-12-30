import { expect, test, type Page } from '@playwright/test'

// The engine needs about 2 seconds to start, and more on a slow computer.
const START = { timeout: 30_000 }

test.setTimeout(90_000)

async function run(page: Page, sql: string) {
  await page.getByRole('textbox').fill(sql)
  await expect(page.getByRole('button')).toBeEnabled(START)
  await page.getByRole('button').click()
}

/** Verifies that the database contains its tables. It does not depend on their names. */
async function expectTables(page: Page) {
  await run(page, "SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
  await expect(page.getByRole('cell').first()).toBeVisible()
}

test('runs a query on the loaded database', async ({ page }) => {
  await page.goto('/')
  await expectTables(page)
})

test('shows an error if the engine files do not download', async ({ page }) => {
  await page.route('**/*.wasm', (route) => route.abort())
  await page.goto('/')
  await expect(page.getByRole('alert')).toBeVisible()
})

test('stops an endless query, and loads the database again', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await run(page, 'WITH RECURSIVE t AS (SELECT 1 AS n UNION ALL SELECT 1 FROM t) SELECT count(*) FROM t')
  await page.clock.fastForward('01:00:00')
  await expect(page.getByRole('alert')).toBeVisible(START)
  await expectTables(page)
})
