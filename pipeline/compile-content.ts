import { readdir, readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { marked } from 'marked'
import type { SampleDatabase, SiteContent } from '../src/content/site-content.ts'
import { describeProblem } from './problem.ts'
import { readLessons, type SourceLesson } from './read-lessons.ts'

/**
 * Creates the content for the site. Rejects if a lesson file is not correct.
 * It does not run SQL, so it does not find the errors in the SQL.
 */
export async function compileContent(folder: string): Promise<SiteContent> {
  const { lessons, problems } = await readLessons(folder)
  if (problems.length > 0) throw new Error(problems.map(describeProblem).join('\n'))
  return { databases: await readDatabases(join(folder, 'databases')), lessons: lessons.map(compileLesson) }
}

function compileLesson({ name, title, database, explanation, questions }: SourceLesson) {
  return {
    name,
    title,
    database,
    explanation: toHtml(explanation),
    // The fields have names, so that the wrong answers do not go to the site.
    questions: questions.map(({ id, tables, task, hints, setup, check }) => ({
      id,
      tables,
      task: toHtml(task),
      hints: hints.map(toHtml),
      setup,
      check,
    })),
  }
}

function toHtml(markdown: string): string {
  return marked.parse(markdown, { async: false })
}

async function readDatabases(folder: string): Promise<Record<string, SampleDatabase>> {
  const databases: Record<string, SampleDatabase> = {}
  for (const name of await readdir(folder)) {
    const csvByTable: Record<string, string> = {}
    for (const file of await readdir(join(folder, name, 'data'))) {
      csvByTable[basename(file, '.csv')] = await readFile(join(folder, name, 'data', file), 'utf8')
    }
    databases[name] = { schema: await readFile(join(folder, name, 'schema.sql'), 'utf8'), csvByTable }
  }
  return databases
}
