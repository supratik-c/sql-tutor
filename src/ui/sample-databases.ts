import type { SampleDatabase } from '../content/site-content'

const files = import.meta.glob<string>(['/content/databases/*/schema.sql', '/content/databases/*/data/*.csv'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** Finds the files of a sample database. The name is its folder in content/databases/. */
export function getSampleDatabase(name: string): SampleDatabase {
  const folder = `/content/databases/${name}/`
  const schema = files[`${folder}schema.sql`]
  if (schema === undefined) throw new Error(`The sample database "${name}" does not exist.`)

  const csvByTable: Record<string, string> = {}
  for (const [path, csv] of Object.entries(files)) {
    if (path.startsWith(`${folder}data/`)) csvByTable[path.slice(`${folder}data/`.length, -'.csv'.length)] = csv
  }
  return { schema, csvByTable }
}
