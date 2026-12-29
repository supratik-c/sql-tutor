import { useSyncExternalStore } from 'react'
import { HomePage } from './pages/home/HomePage'
import { NotFoundPage } from './pages/not-found/NotFoundPage'
import { parseRoute } from './routes'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  switch (parseRoute(hash).page) {
    case 'home':
      return <HomePage />
    case 'not-found':
      return <NotFoundPage />
  }
}
