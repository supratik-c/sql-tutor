import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { parse } from 'yaml'
import { lessonFileSchema } from '../src/content/lesson-file.ts'
import type { Lesson, Question } from '../src/content/site-content.ts'
import { unknownFile, type Problem } from './problem.ts'

/** The texts contain Markdown, not HTML. */
export interface SourceQuestion extends Question {
  wrongAnswers: string[]
}

/** The texts contain Markdown, not HTML. */
export interface SourceLesson extends Lesson {
  folder: string
  questions: SourceQuestion[]
}

/**
 * Reads and validates the lesson files, but does not run their SQL. Returns the lessons in order.
 * If there are problems, the list of lessons is not complete.
 */
export async function readLessons(contentFolder: string): Promise<{ lessons: SourceLesson[]; problems: Problem[] }> {
  const problems = await findUnknownEntries(contentFolder, { folders: ['databases', 'lessons'] })
  const tablesByDatabase = await readTableNames(join(contentFolder, 'databases'))

  const lessons: SourceLesson[] = []
  for (const { folder, name } of await findLessonFolders(join(contentFolder, 'lessons'), problems)) {
    const lesson = await readLesson(folder, name, tablesByDatabase, problems)
    if (lesson) lessons.push(lesson)
  }

  // The engine of the site starts with one sample database, and cannot change to a different one.
  const [first, ...others] = lessons.filter(({ database }) => tablesByDatabase.has(database))
  for (const { folder, database } of others) {
    if (database !== first.database) {
      const message = `The lesson uses "${database}", but the site supports only one sample database now ("${first.database}").`
      problems.push({ file: join(folder, 'lesson.yaml'), message })
    }
  }

  const lessonById = new Map<string, SourceLesson>()
  for (const lesson of lessons) {
    for (const { id } of lesson.questions) {
      const other = lessonById.get(id)
      if (other) {
        const message = `The id "${id}" already exists in ${other.folder}.`
        problems.push({ file: join(lesson.folder, 'lesson.yaml'), question: id, message })
      } else {
        lessonById.set(id, lesson)
      }
    }
  }
  return { lessons, problems }
}

/** Returns the folders with a correct name, in the order of their numbers. */
async function findLessonFolders(lessonsFolder: string, problems: Problem[]) {
  // Git does not keep an empty folder.
  if (!existsSync(lessonsFolder)) return []

  const found: { folder: string; number: number; name: string }[] = []
  for (const entry of await readdir(lessonsFolder, { withFileTypes: true })) {
    const folder = join(lessonsFolder, entry.name)
    const match = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(entry.name)
    if (!entry.isDirectory()) {
      problems.push(unknownFile(folder))
    } else if (!match) {
      const message = 'The folder name must be a number and a name, such as 01-select. Use only a-z, 0-9, and hyphens.'
      problems.push({ file: folder, message })
    } else {
      found.push({ folder, number: Number(match[1]), name: match[2] })
    }
  }

  found.sort((a, b) => a.number - b.number || a.folder.localeCompare(b.folder))
  found.forEach((lesson, index) => {
    const other = found.slice(0, index).find(({ number, name }) => number === lesson.number || name === lesson.name)
    if (other) {
      const message = `The lesson ${basename(other.folder)} has the same number or the same name.`
      problems.push({ file: lesson.folder, message })
    }
  })
  return found
}

async function readLesson(
  folder: string,
  name: string,
  tablesByDatabase: Map<string, string[]>,
  problems: Problem[],
): Promise<SourceLesson | undefined> {
  problems.push(...(await findUnknownEntries(folder, { files: ['lesson.yaml', 'lesson.md', 'setup.sql'] })))
  const file = join(folder, 'lesson.yaml')
  const explanationFile = join(folder, 'lesson.md')
  const setupFile = join(folder, 'setup.sql')

  const missing = [file, explanationFile].filter((path) => !existsSync(path))
  problems.push(...missing.map((path) => ({ file: path, message: 'The file is missing.' })))
  if (missing.length > 0) return undefined

  const explanation = await readFile(explanationFile, 'utf8')
  if (explanation.trim() === '') problems.push({ file: explanationFile, message: 'The file is empty.' })

  const content = await readYaml(file, problems)
  if (content === undefined) return undefined

  const result = lessonFileSchema.safeParse(content)
  if (!result.success) {
    problems.push(...result.error.issues.map(({ path, message }) => locateIssue(file, content, path, message)))
    return undefined
  }

  const { title, database, questions } = result.data
  const tables = tablesByDatabase.get(database)
  if (!tables) problems.push({ file, message: `The sample database "${database}" does not exist.` })

  const setup = existsSync(setupFile) ? [await readFile(setupFile, 'utf8')] : []
  return {
    folder,
    name,
    title,
    database,
    explanation,
    questions: questions.map((question, index) => {
      for (const table of question.tables) {
        if (tables && !tables.includes(table)) {
          const message = `The sample database "${database}" has no table "${table}".`
          problems.push({ file, question: question.id, message })
        }
      }
      return {
        id: question.id,
        tables: question.tables,
        task: question.task,
        hints: question.hints,
        setup: [...setup, ...questions.slice(0, index).map(({ solution }) => solution)],
        check: { solution: question.solution, orderBy: question.check.order_by },
        wrongAnswers: question.wrong_answers,
      }
    }),
  }
}

/** Returns `undefined` if the YAML is not correct. An empty file returns `null`. */
async function readYaml(file: string, problems: Problem[]): Promise<unknown> {
  const text = await readFile(file, 'utf8')
  try {
    return parse(text)
  } catch (error) {
    // The package has no common type for its errors. An unknown alias, such as *text*, gives a ReferenceError.
    problems.push({ file, message: String(error) })
    return undefined
  }
}

/** Changes a path such as `questions, 1, task` into the id of the question and the field. */
function locateIssue(file: string, content: unknown, path: PropertyKey[], message: string): Problem {
  const [list, index, ...fields] = path
  const describe = (field: PropertyKey[]) => (field.length > 0 ? `${field.join('.')}: ${message}` : message)
  if (list !== 'questions' || typeof index !== 'number') return { file, message: describe(path) }

  const { id } = Object((content as { questions: unknown[] }).questions[index]) as { id?: unknown }
  return { file, question: typeof id === 'string' ? id : `number ${index + 1}`, message: describe(fields) }
}

/** Each table has a CSV file with its name. The check of the sample databases verifies this. */
async function readTableNames(databasesFolder: string): Promise<Map<string, string[]>> {
  const tablesByDatabase = new Map<string, string[]>()
  for (const database of await readdir(databasesFolder, { withFileTypes: true })) {
    const dataFolder = join(databasesFolder, database.name, 'data')
    const files = existsSync(dataFolder) ? await readdir(dataFolder) : []
    if (database.isDirectory()) tablesByDatabase.set(database.name, files.map((file) => basename(file, '.csv')))
  }
  return tablesByDatabase
}

async function findUnknownEntries(
  folder: string,
  { files = [], folders = [] }: { files?: string[]; folders?: string[] },
): Promise<Problem[]> {
  const entries = await readdir(folder, { withFileTypes: true })
  return entries
    .filter((entry) => !(entry.isDirectory() ? folders : files).includes(entry.name))
    .map((entry) => unknownFile(join(folder, entry.name)))
}
