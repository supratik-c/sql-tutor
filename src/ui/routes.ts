export type Route = { page: 'home' } | { page: 'lesson'; name: string } | { page: 'not-found' }

/** Finds the page for the part of the address that starts with #. The lesson does not always exist. */
export function parseRoute(hash: string): Route {
  if (hash === '' || hash === '#' || hash === '#/') return { page: 'home' }
  const name = /^#\/lessons\/([^/]+)$/.exec(hash)?.[1]
  return name ? { page: 'lesson', name } : { page: 'not-found' }
}

export function lessonAddress(name: string): string {
  return `#/lessons/${name}`
}
