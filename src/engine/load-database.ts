import type { PGliteInterface } from '@electric-sql/pglite'

/**
 * Creates the tables of a sample database in an empty database.
 * Returns the table names in creation order, which is a safe load order for foreign keys.
 */
export async function createTables(db: PGliteInterface, schema: string): Promise<string[]> {
  await db.exec(schema)
  const { rows } = await db.query<{ relname: string }>(
    "SELECT relname FROM pg_class WHERE relkind = 'r' AND relnamespace = 'public'::regnamespace ORDER BY oid",
  )
  return rows.map((row) => row.relname)
}

/** Loads a CSV file into a table. The first line must contain the column names in the order of the table. */
export async function copyTable(db: PGliteInterface, table: string, csv: Blob): Promise<void> {
  await db.transaction(async (tx) => {
    // The default setting reads 04/03/2007 as 3 April. This setting rejects it.
    await tx.exec("SET LOCAL datestyle = 'ISO, YMD'")
    await tx.query(`COPY "${table}" FROM '/dev/blob' WITH (FORMAT csv, HEADER match)`, [], { blob: csv })
  })
}

/** Loads a sample database into an empty database. The keys of `csvByTable` are the table names. */
export async function loadDatabase(
  db: PGliteInterface,
  schema: string,
  csvByTable: Record<string, string>,
): Promise<void> {
  for (const table of await createTables(db, schema)) {
    const csv = csvByTable[table]
    if (csv === undefined) throw new Error(`The table "${table}" has no CSV data.`)
    await copyTable(db, table, new Blob([csv]))
  }
}

/**
 * Changes a new sample database into the start state of a question. Rejects at the first item that fails.
 * The items are separate commands, because a solution can have no final semicolon.
 */
export async function runSetup(db: PGliteInterface, setup: string[]): Promise<void> {
  for (const sql of setup) await db.exec(sql)
}
