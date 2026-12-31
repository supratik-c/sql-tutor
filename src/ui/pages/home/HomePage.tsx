import type { Lesson } from '../../../content/site-content'
import { lessonAddress } from '../../routes'

export function HomePage({ lessons }: { lessons: Lesson[] }) {
  return (
    <main>
      <h1>SQL Tutor</h1>
      <p>Learn SQL through practice.</p>
      <h2>Lessons</h2>
      <ol>
        {lessons.map(({ name, title }) => (
          <li key={name}>
            <a href={lessonAddress(name)}>{title}</a>
          </li>
        ))}
      </ol>
    </main>
  )
}
