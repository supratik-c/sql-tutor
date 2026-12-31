import type { messages } from '@electric-sql/pglite'

export interface Problem {
  file: string
  /** The `id` of the question, if the problem belongs to one. */
  question?: string
  message: string
}

export function unknownFile(file: string): Problem {
  return { file, message: 'The file or folder is not permitted here.' }
}

/** PostgreSQL gives the line of a CSV file in "where", and the key of a foreign key error in "detail". */
export function describeError({ message, detail, where }: messages.DatabaseError): string {
  return [message, detail, where].filter(Boolean).join('\n  ')
}

export function describeProblem({ file, question, message }: Problem): string {
  return `${file}${question ? ` (question ${question})` : ''}\n  ${message}\n`
}
