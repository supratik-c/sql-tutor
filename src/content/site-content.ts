// The content in the form that the site and the engine use. The build creates it from the content files.

export interface SampleDatabase {
  schema: string
  /** The keys are the table names. */
  csvByTable: Record<string, string>
}

/** The input of a `result` check. */
export interface ResultQuestion {
  /** The reference solution. */
  solution: string
  /** Columns of the solution. Without them, the row order is not important. */
  orderBy?: string[]
}

export interface Question {
  id: string
  tables: string[]
  /** HTML. */
  task: string
  /** HTML. */
  hints: string[]
  /** The SQL that creates the start state: `setup.sql`, and then the solutions of the earlier questions. */
  setup: string[]
  check: ResultQuestion
}

export interface Lesson {
  /** The address of the lesson uses this name. */
  name: string
  title: string
  database: string
  /** HTML. */
  explanation: string
  questions: Question[]
}

export interface SiteContent {
  /** The keys are the folder names. */
  databases: Record<string, SampleDatabase>
  /** In the order of their numbers. */
  lessons: Lesson[]
}
