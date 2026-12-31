import { z } from 'zod'

const text = z.string().trim().min(1)

const questionSchema = z.strictObject({
  id: text,
  tables: z.array(text),
  task: text,
  solution: text,
  check: z.strictObject({ type: z.literal('result'), order_by: z.array(text).min(1).optional() }),
  hints: z.array(text),
  wrong_answers: z.array(text),
})

/** The format of `lesson.yaml`. ADR 0007 describes the fields. */
export const lessonFileSchema = z.strictObject({
  title: text,
  database: text,
  questions: z.array(questionSchema).min(1),
})
