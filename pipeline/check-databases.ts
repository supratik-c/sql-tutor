import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { messages, PGlite } from '@electric-sql/pglite'
import { copyTable, createTables } from '../src/engine/load-database.ts'

export interface Problem {
  file: string
  message: string
}

/** Loads each sample database in the folder. Returns the problems, or an empty list. */
export async function checkDatabases(folder: string): Promise<Problem[]> {
  const problems: Problem[] = []
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name)
    problems.push(...(entry.isDirectory() ? await checkDatabase(path) : [unknownFile(path)]))
  }
  return problems
}

async function checkDatabase(folder: string): Promise<Problem[]> {
  const schemaFile = join(folder, 'schema.sql')
  const csvFile = (table: string) => join(folder, 'data', `${table}.csv`)

  const entries = await readdir(folder, { recursive: true, withFileTypes: true })
  const files = entries.filter((entry) => !entry.isDirectory()).map((entry) => join(entry.parentPath, entry.name))
  const csvFiles = files.filter((file) => /^data[\\/][^\\/]+\.csv$/.test(relative(folder, file)))

  const problems = files.filter((file) => file !== schemaFile && !csvFiles.includes(file)).map(unknownFile)
  if (!files.includes(schemaFile)) return [...problems, { file: schemaFile, message: 'The file is missing.' }]

  const db = await PGlite.create()
  let file = schemaFile
  try {
    const tables = await createTables(db, await readFile(schemaFile, 'utf8'))
    const expectedFiles = tables.map(csvFile)
    for (const missing of expectedFiles.filter((expected) => !csvFiles.includes(expected))) {
      problems.push({ file: missing, message: 'The file is missing. Each table needs a CSV file.' })
    }
    for (const extra of csvFiles.filter((csv) => !expectedFiles.includes(csv))) {
      problems.push({ file: extra, message: 'schema.sql has no table with this name.' })
    }
    if (problems.length > 0) return problems

    for (const table of tables) {
      file = csvFile(table)
      // Read bytes, not text. Node.js replaces incorrect UTF-8 text without an error.
      await copyTable(db, table, new Blob([await readFile(file)]))
    }
  } catch (error) {
    if (!(error instanceof messages.DatabaseError)) throw error
    // PostgreSQL gives the line in "where", and the key of a foreign key error in "detail".
    problems.push({ file, message: [error.message, error.detail, error.where].filter(Boolean).join('\n  ') })
  } finally {
    await db.close()
  }
  return problems
}

function unknownFile(file: string): Problem {
  return { file, message: 'The file is not permitted here.' }
}
