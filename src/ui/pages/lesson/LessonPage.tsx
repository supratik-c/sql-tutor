import { useState } from 'react'
import type { Lesson, SampleDatabase } from '../../../content/site-content'
import { lessonAddress } from '../../routes'
import styles from './LessonPage.module.css'
import { QuestionPanel } from './QuestionPanel'

interface Props {
  lesson: Lesson
  nextLesson: Lesson | undefined
  database: SampleDatabase
}

export function LessonPage({ lesson, nextLesson, database }: Props) {
  const [index, setIndex] = useState(0)
  const { questions } = lesson
  const question = questions[index]

  return (
    <main>
      <a href="#/">All lessons</a>
      <h1>{lesson.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: lesson.explanation }} />

      <nav className={styles.questions} aria-label="Questions">
        {questions.map(({ id }, position) => (
          <button
            key={id}
            data-testid={`question-${position + 1}`}
            aria-label={`Question ${position + 1}`}
            aria-current={position === index ? 'true' : undefined}
            onClick={() => setIndex(position)}
          >
            {position + 1}
          </button>
        ))}
      </nav>
      <h2>
        Question {index + 1} of {questions.length}
      </h2>
      {/* The key gives each question an empty text box, no result, and closed hints. */}
      <QuestionPanel key={question.id} question={question} database={database}>
        {index + 1 < questions.length ? (
          <button data-testid="next-question" onClick={() => setIndex(index + 1)}>
            Next question
          </button>
        ) : (
          <>
            {nextLesson && (
              <a data-testid="next-lesson" href={lessonAddress(nextLesson.name)}>
                Next lesson: {nextLesson.title}
              </a>
            )}
            <a href="#/">All lessons</a>
          </>
        )}
      </QuestionPanel>
    </main>
  )
}
