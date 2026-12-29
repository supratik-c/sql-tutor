export type Route = { page: 'home' } | { page: 'not-found' }

/** Finds the page for the part of the address that starts with #. */
export function parseRoute(hash: string): Route {
  return hash === '' || hash === '#' || hash === '#/' ? { page: 'home' } : { page: 'not-found' }
}
