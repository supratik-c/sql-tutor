import { join } from 'node:path'
import { checkDatabases } from './check-databases.ts'
import { checkLesson } from './check-lessons.ts'
import type { Problem } from './problem.ts'
import { readLessons } from './read-lessons.ts'

/** Checks all the content in the folder. Returns the problems, or an empty list. */
export async function checkContent(folder: string): Promise<Problem[]> {
  const databases = await checkDatabases(join(folder, 'databases'))
  const { lessons, problems } = await readLessons(folder)

  const fileProblems = [...databases.problems, ...problems]
  if (fileProblems.length > 0) return fileProblems

  const lessonProblems: Problem[] = []
  for (const lesson of lessons) {
    const snapshot = databases.snapshots.get(lesson.database)
    if (!snapshot) throw new Error(`The sample database "${lesson.database}" has no snapshot.`)
    lessonProblems.push(...(await checkLesson(lesson, snapshot)))
  }
  return lessonProblems
}
