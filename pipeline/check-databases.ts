import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { messages, PGlite } from '@electric-sql/pglite'
import { saveSnapshot } from '../src/engine/copy-database.ts'
import { copyTable, createTables } from '../src/engine/load-database.ts'
import { describeError, unknownFile, type Problem } from './problem.ts'

/**
 * Loads each sample database in the folder.
 * Returns a snapshot of each correct database, and the problems of the others. The keys are the folder names.
 */
export async function checkDatabases(
  folder: string,
): Promise<{ snapshots: Map<string, Blob>; problems: Problem[] }> {
  const snapshots = new Map<string, Blob>()
  const problems: Problem[] = []
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name)
    const result = entry.isDirectory() ? await checkDatabase(path) : [unknownFile(path)]
    if (result instanceof Blob) snapshots.set(entry.name, result)
    else problems.push(...result)
  }
  return { snapshots, problems }
}

/** Returns a snapshot, or the problems. */
async function checkDatabase(folder: string): Promise<Blob | Problem[]> {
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
    return await saveSnapshot(db)
  } catch (error) {
    if (!(error instanceof messages.DatabaseError)) throw error
    return [{ file, message: describeError(error) }]
  } finally {
    await db.close()
  }
}
