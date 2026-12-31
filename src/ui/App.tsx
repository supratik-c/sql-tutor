import { useEffect, useSyncExternalStore } from 'react'
import content from 'virtual:content'
import { HomePage } from './pages/home/HomePage'
import { LessonPage } from './pages/lesson/LessonPage'
import { NotFoundPage } from './pages/not-found/NotFoundPage'
import { parseRoute } from './routes'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  // The browser does not do this, because it does not know that the page changed.
  useEffect(() => {
    // Do not return the result. In some browsers it is a promise, and React expects a function.
    window.scrollTo(0, 0)
  }, [hash])

  const route = parseRoute(hash)
  if (route.page === 'home') return <HomePage lessons={content.lessons} />

  const index = route.page === 'lesson' ? content.lessons.findIndex(({ name }) => name === route.name) : -1
  if (index === -1) return <NotFoundPage />

  const lesson = content.lessons[index]
  return (
    <LessonPage
      // A different lesson starts at its first question.
      key={lesson.name}
      lesson={lesson}
      nextLesson={content.lessons[index + 1]}
      database={content.databases[lesson.database]}
    />
  )
}
