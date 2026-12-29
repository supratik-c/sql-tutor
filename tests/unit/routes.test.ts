import { expect, test } from 'vitest'
import { parseRoute } from '../../src/ui/routes'

test('separates the home address from an unknown address', () => {
  expect(parseRoute('').page).toBe('not-found') // Fails on purpose.
  expect(parseRoute('#/').page).toBe('home')
  expect(parseRoute('#/unknown').page).toBe('not-found')
})
